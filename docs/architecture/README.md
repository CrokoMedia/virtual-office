# Virtual Office - Arquitetura Técnica

**Status**: ✅ Aprovado para Implementação
**Data**: 2026-02-07
**Arquiteto**: Aria (YOLO Mode)
**Timeline**: 8-12 semanas para MVP

---

## 📋 Executive Summary

Arquitetura técnica completa para Virtual Office SaaS - visualização de agentes AIOS em tempo real.

**Decisões Chave**:
- ⚛️ **Frontend**: React 18 + Vite + TypeScript
- 🎨 **Rendering**: Canvas 2D Isométrico (3D em v2.0)
- 🔌 **WebSocket**: Socket.io
- 📦 **State**: Zustand + React Query
- 🔐 **License**: HMAC-SHA256
- 💾 **Database**: SQLite (PostgreSQL em team server)
- 🧪 **Testing**: Vitest + Playwright

**Rationale**: Prioriza **MVP velocity** com fundação sólida para escala futura.

---

## 🗂️ Estrutura de Documentação

### Documento Principal
- **[technical-architecture.md](./technical-architecture.md)**: Arquitetura completa com diagramas e decisões

### Architecture Decision Records (ADRs)

| ADR | Decisão | Rationale Chave |
|-----|---------|-----------------|
| [ADR-001](./adrs/adr-001-frontend-framework.md) | React 18 + Vite | Ecosystem maduro, real-time support, time expertise |
| [ADR-002](./adrs/adr-002-rendering-approach.md) | Canvas 2D Isométrico | MVP velocity (3-5x faster), upgrade path para 3D |
| [ADR-003](./adrs/adr-003-websocket-stack.md) | Socket.io | Auto-reconnect, rooms, fallback HTTP long-polling |
| [ADR-004](./adrs/adr-004-state-management.md) | Zustand + React Query | Simplicidade, performance, real-time friendly |
| [ADR-005](./adrs/adr-005-license-crypto.md) | HMAC-SHA256 | Pragmático para MVP, upgrade path para RSA |
| [ADR-006](./adrs/adr-006-database-choice.md) | SQLite | Zero config, portabilidade, migração fácil |
| [ADR-007](./adrs/adr-007-testing-strategy.md) | Vitest + Playwright | Vite integration, multi-browser, velocidade |

---

## 🏗️ Tech Stack Completo

### Frontend
```
React 18.2+         # UI framework
Vite 5.0+          # Build tool
TypeScript 5.0+    # Type safety
Zustand 4.0+       # State management
React Query 5.0+   # Server cache
Socket.io Client   # WebSocket client
Shadcn/ui          # Component library
Tailwind CSS       # Styling
```

### Backend
```
Node.js 18+        # Runtime
Express 4.18+      # HTTP server
Socket.io 4.6+     # WebSocket server
SQLite3 + Drizzle  # Database + ORM
better-sqlite3     # SQLite driver
```

### Testing
```
Vitest 1.0+        # Unit/Integration tests
Playwright 1.40+   # E2E tests
@testing-library   # React component tests
```

### DevOps
```
GitHub Actions     # CI/CD
Vercel             # Frontend hosting (Enterprise)
Railway            # Backend hosting (Enterprise)
Sentry             # Error tracking
PostHog            # Analytics
```

---

## 📊 System Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│              Virtual Office Frontend                     │
│         (React 18 + Vite + TypeScript)                  │
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Canvas 2D   │  │   Agent      │  │   Activity   │  │
│  │  Renderer    │  │   Status     │  │   Detail     │  │
│  │ (Isometric)  │  │   Grid       │  │   Panel      │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                         │
│  ┌─────────────────────────────────────────────────┐  │
│  │  State: Zustand (UI) + React Query (Server)     │  │
│  └─────────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │ Socket.io (WebSocket)
                     │
┌────────────────────┴────────────────────────────────────┐
│               Backend API Server                        │
│         (Node.js + Express + Socket.io)                │
│                                                         │
│  ┌─────────────────────────────────────────────────┐  │
│  │         Socket.io Server (Rooms/Broadcasting)   │  │
│  └──────────────┬──────────────────────────────────┘  │
│                 │                                       │
│  ┌──────────────┴──────────────┐  ┌─────────────────┐ │
│  │    AIOS Connector           │  │   SQLite DB     │ │
│  │  (WebSocket/IPC Client)     │  │  (Projects,     │ │
│  │                             │  │   Activities,   │ │
│  │                             │  │   License)      │ │
│  └──────────────┬──────────────┘  └─────────────────┘ │
└─────────────────┴─────────────────────────────────────┘
                  │
        ┌─────────┴─────────┐
        │   AIOS Framework  │
        │  (Local Instance) │
        └───────────────────┘
```

---

## 🚀 Implementation Roadmap

### Sprint 1: Foundation (Semanas 1-3)
- ✅ **Story 1.1**: Project setup, monorepo, CI/CD
- ✅ **Story 1.2**: Backend WebSocket + AIOS connector
- ✅ **Story 1.3**: Frontend shell + agent grid
- ✅ **Story 1.4**: Agent online/offline status

**Deliverable**: Prototype funcional conecta AIOS e mostra status

### Sprint 2: Activity Visualization (Semanas 4-6)
- ✅ **Story 2.1**: Monitor activity feed
- ✅ **Story 2.2**: Detail panel
- ✅ **Story 2.3**: Filtering
- ✅ **Story 2.4**: Activity export
- ✅ **Story 2.5**: Command execution (FR19)

**Deliverable**: Real-time monitoring completo

### Sprint 3: Multi-Project (Semanas 7-9)
- ✅ **Story 3.1**: Project discovery
- ✅ **Story 3.2**: Project switcher
- ✅ **Story 3.3**: Project management
- ✅ **Story 3.4**: Activity isolation

**Deliverable**: Multi-project workspace funcional

### Sprint 4: Enterprise (Semanas 10-12)
- ✅ **Story 4.1**: License system
- ✅ **Story 4.2**: Upgrade prompts
- ✅ **Story 4.3**: Team collaboration MVP
- ✅ **Story 4.4**: Documentation + Launch

**Deliverable**: MVP completo pronto para lançamento

---

## 📈 Performance Targets

| Métrica | Target | Como Medir |
|---------|--------|------------|
| First Load Time | < 3s | Lighthouse |
| Time to Interactive | < 5s | Lighthouse |
| FPS (10 agentes ativos) | 30+ | Chrome DevTools |
| WebSocket Latency | < 100ms | Timestamp diff |
| Query Latency (SQLite) | < 10ms | Performance.now() |
| Bundle Size | < 200KB gzipped | Vite build analyzer |
| Code Coverage (Backend) | 80% | Vitest coverage |
| Code Coverage (Frontend) | 60% | Vitest coverage |

---

## 🔐 Security Measures

- **License Validation**: HMAC-SHA256 com secret key server-side
- **Rate Limiting**: Max 5 license attempts/hour
- **Encrypted Storage**: AES-256-GCM para license key
- **Audit Logging**: Todas tentativas de validação
- **WebSocket Security**: Origin validation, TLS em production
- **Input Validation**: Sanitização de paths, command whitelisting

---

## 🎯 Migration Paths (v2.0)

### Rendering: 2D → 3D
- Interface `Renderer` abstrata permite swap sem refactor
- Feature flag: `ENABLE_3D_RENDERING`
- Three.js implementação paralela

### Database: SQLite → PostgreSQL
- Drizzle ORM = 2 linhas de código mudam
- Export/import scripts prontos
- Zero business logic change

### License: HMAC → RSA
- Backward compatibility: valida ambos
- Gradual rollout de novas licenses
- Online activation/deactivation

---

## 📚 Documentação Adicional

- **PRD**: [docs/prd.md](../prd.md)
- **Stories**: [docs/stories/](../stories/)
- **PO Validation**: [docs/po-validation-epic-0-report.md](../po-validation-epic-0-report.md)
- **Orchestration Plan**: [docs/ORCHESTRATION-PLAN.md](../ORCHESTRATION-PLAN.md)

---

## ✅ Sign-Off

**Arquitetura Aprovada**: 2026-02-07
**Próximos Passos**:
1. ✅ @ux-design-expert: Criar design system (AGORA)
2. ✅ @dev: Iniciar Story 1.1 - Project Setup (após UX)
3. ✅ @devops: Configurar CI/CD pipeline (paralelo)

**Confiança**: 9/10 (decisões pragmáticas com baixo risco)
**Timeline**: 8-12 semanas realista para 17 stories

---

🏛️ **Aria (Architect) - YOLO Mode Complete**
