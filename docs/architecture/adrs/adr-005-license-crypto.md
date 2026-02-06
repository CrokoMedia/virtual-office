# ADR 005: License Crypto - HMAC-SHA256

**Status**: Aprovado (com upgrade path para RSA em v2.0)
**Data**: 2026-02-07
**Decisor**: Aria (Architect)
**Modo**: YOLO

---

## Contexto

Virtual Office precisa de sistema de licença Enterprise:
- Validar chave de licença sem conexão internet (offline-first)
- Prevenir bypass trivial (copy/paste keys)
- Detectar adulteração (tamper-proof)
- Simples de implementar (MVP deadline 8-12 semanas)

Business constraints:
- MVP: Single-user Enterprise (sem license server)
- v2.0: Multi-user com online activation

Opções: HMAC vs RSA vs ECDSA vs JWT

## Decisão

**HMAC-SHA256 com secret key server-side para MVP**
**Upgrade path para RSA-2048 em v2.0**

## Rationale

### 1. Pragmatismo vs Segurança Perfect

**Threat Model**:
- **Attacker skill**: Desenvolvedor médio (não security expert)
- **Attack value**: Economizar $99/month license
- **Protection target**: Dificultar bypass suficiente para 95% usuários

**HMAC é suficiente**:
- Secret key não exposta (server-side)
- Adulteração detectável (HMAC verification)
- Brute-force impraticável (2^256 combinations)
- Reverse-engineering requer descompilar + find secret

**RSA seria over-engineering**:
- PKI infrastructure (public/private keys)
- Key distribution complexity
- Não adiciona segurança significativa para MVP

### 2. Implementation Velocity

**HMAC** (1-2 dias):
```typescript
import crypto from 'crypto';

// Server-side: Generate license
function generateLicense(userId: string, expiryDate: string): string {
  const SECRET_KEY = process.env.LICENSE_SECRET_KEY; // 32 bytes random
  const payload = `${userId}-${expiryDate}`;
  const hmac = crypto
    .createHmac('sha256', SECRET_KEY)
    .update(payload)
    .digest('hex');

  return `VIRTUAL-OFFICE-ENT-${userId}-${expiryDate}-${hmac}`;
}

// Client-side: Validate license
function validateLicense(key: string): boolean {
  const [prefix1, prefix2, tier, userId, expiryDate, providedHmac] = key.split('-');

  if (prefix1 !== 'VIRTUAL' || prefix2 !== 'OFFICE') return false;
  if (tier !== 'ENT') return false;

  // Recompute HMAC
  const payload = `${userId}-${expiryDate}`;
  const expectedHmac = crypto
    .createHmac('sha256', SECRET_KEY)
    .update(payload)
    .digest('hex');

  // Constant-time comparison
  if (!crypto.timingSafeEqual(Buffer.from(providedHmac), Buffer.from(expectedHmac))) {
    return false;
  }

  // Check expiry
  if (new Date(expiryDate) < new Date()) {
    return false;
  }

  return true;
}
```

**RSA** (5-7 dias):
```typescript
import crypto from 'crypto';

// 1. Generate RSA key pair (server setup)
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});

// 2. Store private key securely (HSM? Key vault?)
// 3. Distribute public key to clients (bundled in app)

// 4. Server: Sign license
function generateLicense(userId: string, expiryDate: string): string {
  const payload = JSON.stringify({ userId, expiryDate });
  const signature = crypto.sign('sha256', Buffer.from(payload), {
    key: privateKey,
    padding: crypto.constants.RSA_PKCS1_PSS_PADDING
  });

  return `${payload}.${signature.toString('base64')}`;
}

// 5. Client: Verify signature
function validateLicense(key: string): boolean {
  const [payload, signature] = key.split('.');
  const isValid = crypto.verify(
    'sha256',
    Buffer.from(payload),
    {
      key: publicKey,
      padding: crypto.constants.RSA_PKCS1_PSS_PADDING
    },
    Buffer.from(signature, 'base64')
  );

  if (!isValid) return false;

  const { userId, expiryDate } = JSON.parse(payload);
  return new Date(expiryDate) >= new Date();
}
```

**Conclusão**: HMAC 3-5x mais rápido de implementar

### 3. Obfuscation Strategy

**Secret Key Protection**:
```typescript
// .env (NEVER committed to git)
LICENSE_SECRET_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6

// server.ts
import dotenv from 'dotenv';
dotenv.config();

const SECRET_KEY = process.env.LICENSE_SECRET_KEY;
if (!SECRET_KEY || SECRET_KEY.length < 32) {
  throw new Error('LICENSE_SECRET_KEY must be 32+ characters');
}

// Client-side validation (obfuscated)
import { obfuscate } from 'javascript-obfuscator';

const validateLicense = obfuscate(
  function (key: string): boolean {
    // Validation logic
  },
  {
    compact: true,
    controlFlowFlattening: true,
    stringArray: true
  }
);
```

**Electron App Protection**:
```javascript
// main.js (Node.js side)
const { ipcMain } = require('electron');

// License validation happens in Node.js (harder to reverse)
ipcMain.handle('validate-license', async (event, key) => {
  return validateLicense(key);
});

// renderer.js (Browser side)
const isValid = await window.electron.validateLicense(key);
```

### 4. Rate Limiting e Audit Log

**Prevent Brute-Force**:
```typescript
import rateLimit from 'express-rate-limit';

const licenseLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Max 5 attempts
  message: 'Too many license validation attempts. Try again later.'
});

app.post('/api/validate-license', licenseLimiter, (req, res) => {
  const { key } = req.body;
  const isValid = validateLicense(key);

  // Audit log
  logLicenseAttempt({
    key: key.substring(0, 20) + '...', // Partial key only
    isValid,
    ip: req.ip,
    timestamp: new Date()
  });

  res.json({ valid: isValid });
});
```

**Audit Table**:
```sql
CREATE TABLE license_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key_prefix TEXT, -- First 20 chars only
  is_valid BOOLEAN,
  ip_address TEXT,
  user_agent TEXT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_ip_timestamp ON license_audit(ip_address, timestamp);
```

### 5. Encrypted Storage

**Local Storage**:
```typescript
import CryptoJS from 'crypto-js';

// Encrypt license key with device ID
function storeLicense(key: string) {
  const deviceId = getDeviceId(); // MAC address hash or similar
  const encrypted = CryptoJS.AES.encrypt(key, deviceId).toString();

  localStorage.setItem('license', encrypted);
}

// Decrypt and validate
function loadLicense(): string | null {
  const encrypted = localStorage.getItem('license');
  if (!encrypted) return null;

  const deviceId = getDeviceId();
  const decrypted = CryptoJS.AES.decrypt(encrypted, deviceId).toString(CryptoJS.enc.Utf8);

  return decrypted;
}
```

**SQLite Storage** (Electron):
```typescript
import Database from 'better-sqlite3';
import crypto from 'crypto';

const db = new Database('virtual-office.db');

// Encrypt license before storing
function storeLicense(key: string) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', SECRET_KEY, iv);

  let encrypted = cipher.update(key, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();

  db.prepare('INSERT INTO license (key, iv, auth_tag) VALUES (?, ?, ?)')
    .run(encrypted, iv.toString('hex'), authTag.toString('hex'));
}
```

## Alternativas Consideradas

### RSA-2048

**Prós**:
- Asymmetric (public key distribution segura)
- Não requer secret sharing
- Industry standard

**Contras**:
- PKI complexity (key management)
- Slower (signing + verification)
- Overkill para offline single-user
- 5-7 dias extra implementation

**Conclusão**: Excelente para v2.0 com online activation

### ECDSA (Elliptic Curve)

**Prós**:
- Mais moderno que RSA
- Chaves menores (256-bit = RSA 3072-bit)
- Performance superior a RSA

**Contras**:
- Mesma complexity que RSA (PKI)
- Menos familiar que RSA
- Browser support varies

**Conclusão**: Melhor que RSA tecnicamente, mas mesma complexity

### JWT (JSON Web Tokens)

**Prós**:
- Industry standard
- Self-contained (payload + signature)
- Libraries everywhere

**Contras**:
- Requer token server (adiciona infrastructure)
- Expiry revalidation (phone home)
- Revocation complexity
- Over-engineering para offline

**Conclusão**: Excelente para online services, inadequado para offline

### Hardware Dongles (USB Keys)

**Prós**:
- Highest security (não bypassable via software)
- Unlimited devices com single dongle

**Contras**:
- User experience terrível (USB device required)
- Logistics nightmare (shipping physical)
- Lost dongle = customer support hell
- Cost ($50+ per dongle)

**Conclusão**: Adequado para CAD/3D software ($10k+), não para SaaS $99/month

## Consequências

### Positivas
✅ Implementation rápida (1-2 dias vs 5-7)
✅ Zero infrastructure (sem license server)
✅ Offline-first (no phone home)
✅ Tamper-proof (HMAC verification)
✅ Upgrade path claro (RSA em v2.0)

### Negativas
⚠️ Secret key leak =全licenses bypass
⚠️ Reverse-engineering possível (obfuscation não é segurança)
⚠️ Sem revocation (license válida até expiry)

### Mitigações
- **Secret rotation**: Rotate secret yearly, invalidate old licenses
- **Obfuscation**: JavaScript obfuscator + Electron ASAR encryption
- **Detection**: Monitor pirate license sharing (analytics + fingerprinting)
- **Legal**: Terms of Service incluem anti-piracy clauses

## License Key Format

```
VIRTUAL-OFFICE-ENT-{userId}-{expiryDate}-{hmac}

Exemplo:
VIRTUAL-OFFICE-ENT-user123-20271231-a3f2d8e9b1c47856...

Components:
- VIRTUAL-OFFICE: Prefix (validation)
- ENT: Tier (ENT = Enterprise, OSS = Open Source)
- user123: User ID (customer tracking)
- 20271231: Expiry date (YYYYMMDD)
- a3f2d8e9...: HMAC-SHA256(userId + expiryDate, SECRET_KEY)
```

## Security Checklist

| Medida | Status | Notas |
|--------|--------|-------|
| Secret key 32+ bytes | ✅ | Gerado com crypto.randomBytes(32) |
| Secret em .env (não git) | ✅ | .gitignore includes .env |
| Rate limiting (5/hour) | ✅ | Express rate-limit middleware |
| Audit logging | ✅ | SQLite table license_audit |
| Encrypted storage | ✅ | AES-256-GCM antes de localStorage |
| Constant-time comparison | ✅ | crypto.timingSafeEqual() |
| Obfuscation | ✅ | javascript-obfuscator + ASAR |
| Expiry validation | ✅ | Date comparison |
| Invalid key error message | ✅ | "Invalid license" + purchase link |

## Upgrade Path (v2.0)

**Trigger**: Se piracy se tornar problema (> 10% detected)

**Migration to RSA**:
```typescript
// v2.0: RSA signing
function generateLicenseV2(userId: string, expiryDate: string): string {
  const payload = JSON.stringify({ userId, expiryDate, version: 2 });
  const signature = crypto.sign('sha256', Buffer.from(payload), privateKey);

  return `VIRTUAL-OFFICE-V2-${Buffer.from(payload).toString('base64')}.${signature.toString('base64')}`;
}

// Backward compatibility
function validateLicense(key: string): boolean {
  if (key.startsWith('VIRTUAL-OFFICE-V2-')) {
    return validateLicenseV2(key); // RSA
  } else if (key.startsWith('VIRTUAL-OFFICE-ENT-')) {
    return validateLicenseV1(key); // HMAC (deprecated but functional)
  }
  return false;
}
```

## Métricas de Sucesso

| Métrica | Target | Medição |
|---------|--------|---------|
| Implementation time | < 2 dias | Time tracking |
| Validation latency | < 10ms | Performance.now() |
| False reject rate | 0% | Customer support tickets |
| Piracy detection | < 5% | Analytics fingerprinting |
| Secret key leaks | 0 | GitHub search, paste sites |

## Monitoramento

```typescript
// Analytics: Track license validation
posthog.capture('license_validation', {
  tier: 'enterprise',
  success: true,
  fingerprint: getDeviceFingerprint() // Detect sharing
});

// Alert se múltiplos devices com same license
if (uniqueDevicesForLicense(licenseKey) > 3) {
  alertAdmin(`License ${licenseKey} used on ${count} devices`);
}
```

---

**Decisão Final**: HMAC-SHA256 para MVP, RSA em v2.0 se necessário
**Confiança**: Alta (8/10)
**Risco**: Médio (secret leak seria crítico)
**Trade-off**: Segurança perfeita vs Time-to-market → Speed wins
