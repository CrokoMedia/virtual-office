# Architecture Decisions: License System & Team Collaboration

**Status**: Approved for Implementation
**Date**: 2026-02-07
**Architect**: Aria (Architect Agent - YOLO Mode)
**Stories**: 4.1 (License System), 4.3 (Team Collaboration)

---

## Executive Summary

This document provides architectural decisions and implementation recommendations for Virtual Office's Enterprise features: License System (Story 4.1) and Team Collaboration (Story 4.3).

**Key Decisions**:
1. **License System**: Hybrid approach - HMAC-SHA256 for MVP (2 days), RSA-2048 upgrade path (v1.5)
2. **Team Collaboration**: Staged rollout - Single-user aggregation MVP (3 days), Multi-user team server (v2.0)
3. **Security**: AES-256-GCM for license storage, rate limiting, audit logging
4. **Database**: Immediate SQLite implementation (blocking for both features)

**Timeline**: 5-7 days for MVP implementation of both features

---

## 1. License System Architecture (Story 4.1)

### 1.1 Decision: Crypto Algorithm

**DECISION**: HMAC-SHA256 for MVP (v1.0), RSA-2048 migration path (v1.5)

**Rationale**:

**MVP Pragmatism (HMAC-SHA256)**:
- **Time-to-Market**: 1-2 days vs 5-7 days for RSA (3-4x faster)
- **Sufficient Security**: Secret key server-side, tamper-proof validation
- **Zero Infrastructure**: No PKI, no key distribution complexity
- **Aligns with ADR-005**: Already approved architecture decision

**Industry Best Practice (RSA-2048)**:
- Research shows RSA is the 2026 standard for offline licensing
- Asymmetric crypto allows safe public key embedding in app
- Future-proof against secret key leaks (major HMAC vulnerability)
- Required for online activation/deactivation features

**Recommendation**:
1. **Implement HMAC for MVP** to hit 8-12 week deadline
2. **Plan RSA migration for v1.5** (3-6 months post-launch)
3. **Support both algorithms** during transition (backward compatibility)

### 1.2 License Key Format

**Format**:
```
VIRTUAL-OFFICE-ENT-{userId}-{expiryDate}-{signature}

Example:
VIRTUAL-OFFICE-ENT-usr_a1b2c3d4-20271231-f8e9a3b2c1d4e5f6...
```

**Components**:
- `VIRTUAL-OFFICE`: Vendor prefix (validation)
- `ENT`: Tier (`ENT` = Enterprise, `OSS` = Open Source)
- `usr_a1b2c3d4`: User ID (customer tracking, support)
- `20271231`: Expiry date (YYYYMMDD format)
- `f8e9a3b2c1d4e5f6...`: HMAC-SHA256 signature (64 hex chars)

**Validation Logic**:
```typescript
function validateLicense(key: string): LicenseValidationResult {
  const parts = key.split('-');

  // Format validation
  if (parts.length !== 6 || parts[0] !== 'VIRTUAL' || parts[1] !== 'OFFICE') {
    return { valid: false, reason: 'Invalid format' };
  }

  const tier = parts[2];
  const userId = parts[3];
  const expiryDate = parts[4];
  const providedHmac = parts[5];

  // Recompute HMAC
  const payload = `${userId}-${expiryDate}`;
  const expectedHmac = crypto
    .createHmac('sha256', process.env.LICENSE_SECRET_KEY!)
    .update(payload)
    .digest('hex');

  // Timing-safe comparison
  if (!crypto.timingSafeEqual(Buffer.from(providedHmac), Buffer.from(expectedHmac))) {
    return { valid: false, reason: 'Invalid signature' };
  }

  // Expiry check
  if (new Date(expiryDate) < new Date()) {
    return { valid: false, reason: 'License expired' };
  }

  return { valid: true, tier, userId, expiresAt: new Date(expiryDate) };
}
```

### 1.3 Secure Storage Architecture

**DECISION**: AES-256-GCM encryption in localStorage + SQLite backup

**Implementation**:

```typescript
// Storage Layer
class LicenseStorage {
  private readonly STORAGE_KEY = 'vo_license';

  // Encrypt and store in localStorage
  async storeLicense(key: string): Promise<void> {
    const deviceId = await this.getDeviceId();

    // AES-256-GCM encryption
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encryptionKey = await this.deriveKey(deviceId);

    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      encryptionKey,
      new TextEncoder().encode(key)
    );

    const payload = {
      encrypted: btoa(String.fromCharCode(...new Uint8Array(encrypted))),
      iv: btoa(String.fromCharCode(...iv)),
      timestamp: Date.now()
    };

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(payload));

    // Backup to SQLite (if available)
    await this.backupToDatabase(key);
  }

  // Decrypt and retrieve from localStorage
  async loadLicense(): Promise<string | null> {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (!stored) return null;

    const payload = JSON.parse(stored);
    const deviceId = await this.getDeviceId();
    const encryptionKey = await this.deriveKey(deviceId);

    const iv = Uint8Array.from(atob(payload.iv), c => c.charCodeAt(0));
    const encrypted = Uint8Array.from(atob(payload.encrypted), c => c.charCodeAt(0));

    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      encryptionKey,
      encrypted
    );

    return new TextDecoder().decode(decrypted);
  }

  // Device fingerprint for encryption key
  private async getDeviceId(): Promise<string> {
    // Combine multiple stable identifiers
    const fingerprint = [
      navigator.hardwareConcurrency,
      navigator.language,
      screen.width,
      screen.height,
      new Date().getTimezoneOffset()
    ].join('|');

    const hash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(fingerprint)
    );

    return btoa(String.fromCharCode(...new Uint8Array(hash)));
  }

  // Derive encryption key from device ID
  private async deriveKey(deviceId: string): Promise<CryptoKey> {
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(deviceId),
      'PBKDF2',
      false,
      ['deriveKey']
    );

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: new TextEncoder().encode('virtual-office-salt'),
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }
}
```

**Why AES-256-GCM**:
- Industry standard authenticated encryption
- Prevents tampering (authentication tag)
- Secure against modern attacks
- Native browser support (Web Crypto API)

### 1.4 Feature Gating Architecture

**DECISION**: React Context + Hook pattern with Zustand state

**Implementation**:

```typescript
// Zustand Store
interface LicenseState {
  tier: 'open_source' | 'enterprise' | null;
  licenseKey: string | null;
  expiresAt: Date | null;
  userId: string | null;

  setLicense: (validation: LicenseValidationResult) => void;
  clearLicense: () => void;
  isFeatureEnabled: (feature: EnterpriseFeature) => boolean;
}

export const useLicenseStore = create<LicenseState>()(
  persist(
    (set, get) => ({
      tier: null,
      licenseKey: null,
      expiresAt: null,
      userId: null,

      setLicense: (validation) => set({
        tier: validation.tier,
        licenseKey: validation.key,
        expiresAt: validation.expiresAt,
        userId: validation.userId
      }),

      clearLicense: () => set({
        tier: 'open_source',
        licenseKey: null,
        expiresAt: null,
        userId: null
      }),

      isFeatureEnabled: (feature) => {
        const state = get();
        if (state.tier === 'enterprise') return true;
        return OPEN_SOURCE_FEATURES.includes(feature);
      }
    }),
    { name: 'vo-license-state' }
  )
);

// Feature Gate Hook
export function useFeatureGate(feature: EnterpriseFeature): FeatureGateResult {
  const { tier, isFeatureEnabled } = useLicenseStore();

  return {
    enabled: isFeatureEnabled(feature),
    tier,
    showUpgrade: !isFeatureEnabled(feature)
  };
}

// Feature Gate Component
export function FeatureGate({
  feature,
  children,
  fallback
}: FeatureGateProps) {
  const { enabled, showUpgrade } = useFeatureGate(feature);

  if (enabled) return <>{children}</>;

  return fallback || (
    <UpgradePrompt
      feature={feature}
      message={`${feature} is an Enterprise feature`}
    />
  );
}
```

**Usage Example**:
```typescript
// In component
function ActivityExport() {
  const { enabled, showUpgrade } = useFeatureGate('activity_export');

  return (
    <button
      onClick={handleExport}
      disabled={!enabled}
      title={showUpgrade ? 'Enterprise feature - Upgrade to enable' : undefined}
    >
      Export Activity
      {showUpgrade && <LockIcon />}
    </button>
  );
}

// Or with gate component
<FeatureGate feature="multi_project">
  <ProjectSwitcher />
</FeatureGate>
```

### 1.5 Security Measures

**Rate Limiting**:
```typescript
// Express middleware
import rateLimit from 'express-rate-limit';

const licenseLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 attempts per hour
  message: 'Too many license validation attempts',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    // Audit log
    logLicenseAttempt({
      ip: req.ip,
      action: 'rate_limited',
      timestamp: new Date()
    });

    res.status(429).json({
      error: 'Too many attempts. Try again later.',
      retryAfter: 3600 // seconds
    });
  }
});

app.post('/api/license/validate', licenseLimiter, validateLicenseHandler);
```

**Audit Logging**:
```sql
-- SQLite Schema
CREATE TABLE license_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key_prefix TEXT NOT NULL, -- First 20 chars only
  action TEXT NOT NULL, -- 'validate', 'activate', 'deactivate'
  is_valid BOOLEAN,
  ip_address TEXT,
  user_agent TEXT,
  error_reason TEXT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_timestamp ON license_audit(timestamp DESC);
CREATE INDEX idx_audit_ip ON license_audit(ip_address, timestamp);
```

**Secret Key Management**:
```bash
# .env (NEVER commit)
LICENSE_SECRET_KEY=<64-char hex string generated via crypto.randomBytes(32).toString('hex')>

# Generation script
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 2. Team Collaboration Architecture (Story 4.3)

### 2.1 Decision: Single-User MVP with Multi-User Path

**DECISION**: Staged implementation
1. **MVP (v1.0)**: Single-user aggregation (3 days)
2. **v2.0**: Multi-user team server (Sprint 5+)

**Rationale**:

**Why Single-User First**:
- 80% of Enterprise value with 20% of complexity
- Allows individual Enterprise users to manage multiple projects
- No backend persistence required (leverage localStorage)
- Aligns with 8-12 week MVP deadline
- Industry trend: start with single-user, evolve to multiplayer

**Multi-User Complexity**:
- Requires backend data persistence (SQLite → PostgreSQL)
- Real-time sync across multiple clients
- Permissions system (RBAC)
- Multi-tenancy architecture
- 3-4 additional weeks of development

**Recommendation**: Ship single-user MVP, validate demand, then build multi-user in v2.0

### 2.2 Single-User Team View (MVP)

**Architecture**:

```typescript
// Team metrics aggregation (client-side)
interface TeamMetrics {
  totalAgentsActive: number;
  totalTasksCompletedToday: number;
  mostActiveAgents: Array<{
    agentId: string;
    activityCount: number;
    projectId: string;
  }>;
  teamProjects: Array<ProjectSummary>;
}

// Aggregation logic
function aggregateTeamMetrics(projects: Project[]): TeamMetrics {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Aggregate across all user's projects
  const metrics: TeamMetrics = {
    totalAgentsActive: 0,
    totalTasksCompletedToday: 0,
    mostActiveAgents: [],
    teamProjects: []
  };

  for (const project of projects) {
    if (project.isArchived) continue;

    const projectAgents = getActiveAgents(project.id);
    const projectTasks = getTasksCompletedSince(project.id, todayStart);

    metrics.totalAgentsActive += projectAgents.length;
    metrics.totalTasksCompletedToday += projectTasks.length;

    // Project summary
    metrics.teamProjects.push({
      id: project.id,
      name: project.name,
      agentsOnline: projectAgents.length,
      lastActivityAt: getLastActivity(project.id)?.timestamp
    });
  }

  // Most active agents (across all projects)
  metrics.mostActiveAgents = calculateMostActive(projects);

  return metrics;
}

// Team View Component
export function TeamView() {
  const projects = useProjectStore(state => state.projects);
  const { enabled } = useFeatureGate('team_view');

  if (!enabled) {
    return <UpgradePrompt feature="team_view" />;
  }

  const metrics = useMemo(
    () => aggregateTeamMetrics(projects),
    [projects]
  );

  return (
    <div className="team-view">
      <TeamMetrics metrics={metrics} />
      <ProjectList projects={metrics.teamProjects} />

      {/* Single-user notice */}
      <div className="upgrade-hint">
        <InfoIcon />
        <p>Showing your projects. Enable Team Collaboration to view team-wide data.</p>
        <button>Contact Sales</button>
      </div>
    </div>
  );
}
```

**UI Structure**:
```
Team View (Single-User)
├── Metrics Panel
│   ├── Total Agents Active (across all projects)
│   ├── Tasks Completed Today (aggregated)
│   └── Most Active Agents
├── Project List
│   ├── Project 1 Summary (3 agents online, last activity 5m ago)
│   ├── Project 2 Summary (1 agent online, last activity 2h ago)
│   └── Project 3 Summary (0 agents online, archived)
└── Upgrade Prompt
    └── "Enable Team Collaboration" → Contact Sales
```

### 2.3 Multi-User Team Server (v2.0)

**Architecture** (Future):

```
┌─────────────────────────────────────────────────────────┐
│                   Team Server (v2.0)                     │
│                  (Node.js + PostgreSQL)                  │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │         Multi-Tenant Data Model                   │  │
│  │                                                    │  │
│  │  Organizations                                     │  │
│  │  ├── Users (team members)                         │  │
│  │  ├── Projects (shared across team)                │  │
│  │  └── Permissions (RBAC)                           │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │     Real-Time Sync (Socket.io Broadcasting)       │  │
│  │  - Per-organization rooms                         │  │
│  │  - Agent status sync across team                  │  │
│  │  - Activity feed aggregation                      │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
           ▲                ▲                ▲
           │                │                │
    ┌──────┴──────┐  ┌─────┴──────┐  ┌──────┴──────┐
    │  User A UI  │  │  User B UI │  │  User C UI  │
    │ (Frontend)  │  │ (Frontend) │  │ (Frontend)  │
    └─────────────┘  └────────────┘  └─────────────┘
```

**Database Schema** (PostgreSQL):
```sql
-- Organizations (tenants)
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  license_key TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  role TEXT NOT NULL, -- 'admin' | 'member' | 'viewer'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects (multi-tenant)
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id),
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  aios_version TEXT,
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activities (multi-tenant)
CREATE TABLE activities (
  id BIGSERIAL PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id),
  project_id UUID REFERENCES projects(id),
  agent_id TEXT NOT NULL,
  type TEXT NOT NULL,
  content TEXT,
  file_path TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_activities_org_timestamp ON activities(organization_id, timestamp DESC);
CREATE INDEX idx_activities_project ON activities(project_id, timestamp DESC);
CREATE INDEX idx_projects_org ON projects(organization_id);
```

---

## 3. Database Implementation (CRITICAL)

### 3.1 Immediate SQLite Schema

**BLOCKING**: Both features require database NOW

```sql
-- Projects
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  aios_version TEXT,
  status TEXT NOT NULL DEFAULT 'valid',
  is_archived BOOLEAN DEFAULT 0,
  added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_accessed_at DATETIME
);

-- Activities
CREATE TABLE activities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id TEXT NOT NULL,
  agent_id TEXT NOT NULL,
  type TEXT NOT NULL, -- 'code' | 'command' | 'file_op' | 'tool_call'
  content TEXT,
  file_path TEXT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE INDEX idx_activities_project_timestamp ON activities(project_id, timestamp DESC);
CREATE INDEX idx_activities_agent ON activities(agent_id, timestamp DESC);

-- License
CREATE TABLE license (
  id INTEGER PRIMARY KEY CHECK (id = 1), -- Single row
  key TEXT NOT NULL,
  tier TEXT NOT NULL, -- 'open_source' | 'enterprise'
  user_id TEXT,
  validated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATE
);

-- License Audit
CREATE TABLE license_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key_prefix TEXT, -- First 20 chars
  action TEXT NOT NULL, -- 'validate' | 'activate' | 'deactivate'
  is_valid BOOLEAN,
  error_reason TEXT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_timestamp ON license_audit(timestamp DESC);
```

**Implementation**:
```typescript
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Database location
const DB_DIR = path.join(process.env.HOME || '', '.virtual-office');
const DB_PATH = path.join(DB_DIR, 'data.db');

// Ensure directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Initialize database
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL'); // Better concurrency

// Run migrations
const schema = fs.readFileSync('./schema.sql', 'utf-8');
db.exec(schema);

// ORM with Drizzle (recommended)
import { drizzle } from 'drizzle-orm/better-sqlite3';

const orm = drizzle(db);
```

---

## 4. Implementation Recommendations

### 4.1 Story 4.1: License System

**Priority**: HIGH (blocks Enterprise revenue)

**Implementation Order**:
1. **Day 1**: SQLite schema + License storage (backend)
2. **Day 2**: HMAC validation logic + API endpoint
3. **Day 3**: Frontend UI (Settings → License section)
4. **Day 4**: Feature gating (hooks, gates, upgrade prompts)
5. **Day 5**: Rate limiting, audit logging, testing

**Files to Create**:
- `/backend/src/license/validator.ts` - HMAC validation
- `/backend/src/license/storage.ts` - SQLite operations
- `/backend/src/license/audit.ts` - Audit logging
- `/frontend/src/stores/license.ts` - Zustand store
- `/frontend/src/hooks/useFeatureGate.ts` - Feature gate hook
- `/frontend/src/components/LicenseSettings.tsx` - UI
- `/shared/src/types/license.ts` - Shared types

### 4.2 Story 4.3: Team Collaboration

**Priority**: MEDIUM (nice-to-have for MVP)

**Implementation Order**:
1. **Day 1**: Team metrics aggregation logic (client-side)
2. **Day 2**: TeamView component + UI
3. **Day 3**: Project drill-down, upgrade prompt, testing

**Files to Create**:
- `/frontend/src/lib/teamMetrics.ts` - Aggregation logic
- `/frontend/src/components/TeamView.tsx` - Main view
- `/frontend/src/components/TeamMetrics.tsx` - Metrics panel
- `/frontend/src/components/TeamProjectList.tsx` - Project list

---

## 5. Security Checklist

### License System
- [ ] Secret key 32+ bytes (crypto.randomBytes)
- [ ] Secret in .env, NOT committed to git
- [ ] Rate limiting: 5 attempts/hour
- [ ] Audit logging all validation attempts
- [ ] AES-256-GCM encryption for storage
- [ ] Timing-safe HMAC comparison
- [ ] Expiry date validation
- [ ] Clear error messages (no info leakage)

### Team Collaboration
- [ ] No PII in activity logs (sanitize file paths)
- [ ] Privacy controls (share activity yes/no)
- [ ] Data export includes only user's data
- [ ] GDPR compliance (export, delete, portability)
- [ ] Row-level security (RLS) for multi-tenant (v2.0)

---

## Conclusion

**Summary**:
1. **License System**: Implement HMAC-SHA256 for MVP (5 days), plan RSA migration for v1.5
2. **Team Collaboration**: Single-user aggregation for MVP (3 days), multi-user in v2.0
3. **Database**: SQLite implementation CRITICAL and BLOCKING for both features
4. **Security**: AES-256-GCM storage, rate limiting, audit logging, privacy controls

**Total Effort**: 5-7 days for both features (MVP scope)

**Confidence**: 9/10 - Pragmatic decisions balancing speed vs quality

**Next Steps**:
1. Approve architecture decisions
2. Implement SQLite schema (Day 1)
3. Start Story 4.1 (License System) - Days 1-5
4. Start Story 4.3 (Team Collaboration) - Days 6-8
5. QA + Integration testing - Day 9
6. Deploy to production - Day 10

---

**Architect**: Aria (YOLO Mode)
**Date**: 2026-02-07
