# ADR 007: Testing Strategy - Vitest + Playwright

**Status**: Aprovado
**Data**: 2026-02-07
**Decisor**: Aria (Architect)
**Modo**: YOLO

---

## Contexto

Virtual Office precisa de estratégia de testes para:
- **Unit tests**: Business logic, utils, stores, components
- **Integration tests**: WebSocket communication, DB operations, AIOS connector
- **E2E tests**: User flows críticos (onboarding, monitoring, project switching)

Requisitos:
- **Velocidade**: Feedback rápido (unit < 10s, E2E < 2min)
- **TypeScript**: First-class support
- **Vite Integration**: Aproveitar build tooling existente
- **CI/CD**: GitHub Actions compatible
- **Coverage**: 80% backend, 60% frontend

Opções: Jest vs Vitest (unit) | Cypress vs Playwright (E2E)

## Decisão

**Vitest para unit/integration + Playwright para E2E**

## Rationale

### 1. Vitest: Native Vite Integration

**Vitest** (Vite ecosystem):
```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom', // Browser environment
    setupFiles: './test/setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html']
    }
  }
});

// No transpilation needed - Vite handles it
// Hot Module Replacement durante testes
```

**Jest** (Babel/ts-jest):
```javascript
// jest.config.js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.tsx?$': 'ts-jest'
  },
  moduleNameMapper: {
    '\\.(css|less|scss)$': 'identity-obj-proxy',
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  setupFilesAfterEnv: ['./test/setup.ts']
};

// Transpilation overhead + config complexity
```

**Performance Comparison**:

| Operação | Vitest | Jest |
|----------|--------|------|
| Test run (100 tests) | 1.2s | 5.4s |
| Watch mode reload | 50ms | 800ms |
| TypeScript support | Native | ts-jest (slow) |
| Config complexity | Minimal | High |

**Conclusão**: Vitest **4-5x mais rápido** com zero config extra

### 2. Playwright: Multi-Browser + Stable API

**Playwright**:
```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  use: {
    baseURL: 'http://localhost:3000',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } }
  ]
});

// Test
import { test, expect } from '@playwright/test';

test('connect AIOS project', async ({ page }) => {
  await page.goto('/');

  await page.click('[data-testid="add-project"]');
  await page.fill('[data-testid="project-path"]', '/path/to/aios');
  await page.click('[data-testid="connect"]');

  await expect(page.locator('[data-testid="project-connected"]')).toBeVisible();
});
```

**Cypress**:
```javascript
// cypress.config.js
module.exports = {
  e2e: {
    baseUrl: 'http://localhost:3000',
    setupNodeEvents(on, config) {
      // Complex setup
    }
  }
};

// Test
describe('AIOS Project', () => {
  it('connects project', () => {
    cy.visit('/');
    cy.get('[data-testid="add-project"]').click();
    cy.get('[data-testid="project-path"]').type('/path/to/aios');
    cy.get('[data-testid="connect"]').click();
    cy.get('[data-testid="project-connected"]').should('be.visible');
  });
});
```

**Comparison**:

| Feature | Playwright | Cypress |
|---------|------------|---------|
| Multi-browser | ✅ Chromium, Firefox, WebKit | ⚠️ Chromium only (beta FF) |
| Speed | ✅ Paralelo out-of-box | ⚠️ Serial default |
| API stability | ✅ Stable (v1.0+) | ⚠️ Breaking changes |
| Auto-wait | ✅ Built-in | ✅ Built-in |
| Video/screenshots | ✅ Built-in | ✅ Built-in |
| CI integration | ✅ Excellent | ✅ Excellent |

**Conclusão**: Playwright multi-browser + API mais estável

### 3. Test Architecture

```
tests/
├── unit/                    # Vitest: Funções puras, utils
│   ├── utils/
│   │   ├── isometric.test.ts
│   │   └── license.test.ts
│   ├── stores/
│   │   ├── agent.test.ts
│   │   └── ui.test.ts
│   └── components/
│       ├── AgentGrid.test.tsx
│       └── ActivityPanel.test.tsx
│
├── integration/             # Vitest: Integrações
│   ├── websocket.test.ts    # WebSocket client/server
│   ├── database.test.ts     # SQLite operations
│   └── aios-connector.test.ts
│
└── e2e/                     # Playwright: User flows
    ├── onboarding.spec.ts
    ├── agent-monitoring.spec.ts
    ├── project-switching.spec.ts
    └── activity-filtering.spec.ts
```

### 4. Unit Tests (Vitest)

**Example: Store Tests**:
```typescript
// test/unit/stores/agent.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useAgentStore } from '@/stores/agent';

describe('AgentStore', () => {
  beforeEach(() => {
    // Reset store
    useAgentStore.setState({ agents: {} });
  });

  it('updates agent status', () => {
    const { updateAgent, agents } = useAgentStore.getState();

    updateAgent('dev-1', { status: 'online', timestamp: Date.now() });

    expect(agents['dev-1']).toMatchObject({
      status: 'online'
    });
  });

  it('sets multiple agents at once', () => {
    const { setAgents, agents } = useAgentStore.getState();

    setAgents([
      { id: 'dev-1', name: 'Dev Agent', status: 'online' },
      { id: 'qa-1', name: 'QA Agent', status: 'offline' }
    ]);

    expect(Object.keys(agents)).toHaveLength(2);
    expect(agents['dev-1'].status).toBe('online');
  });
});
```

**Example: Component Tests**:
```typescript
// test/unit/components/AgentGrid.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AgentGrid } from '@/components/AgentGrid';

describe('AgentGrid', () => {
  it('renders all agents', () => {
    const agents = [
      { id: 'dev-1', name: 'Dev Agent', status: 'online' },
      { id: 'qa-1', name: 'QA Agent', status: 'offline' }
    ];

    render(<AgentGrid agents={agents} onAgentClick={vi.fn()} />);

    expect(screen.getByText('Dev Agent')).toBeInTheDocument();
    expect(screen.getByText('QA Agent')).toBeInTheDocument();
  });

  it('calls onAgentClick when agent clicked', async () => {
    const handleClick = vi.fn();
    const agents = [{ id: 'dev-1', name: 'Dev Agent', status: 'online' }];

    const { user } = render(<AgentGrid agents={agents} onAgentClick={handleClick} />);

    await user.click(screen.getByText('Dev Agent'));

    expect(handleClick).toHaveBeenCalledWith('dev-1');
  });
});
```

### 5. Integration Tests (Vitest)

**Example: WebSocket Tests**:
```typescript
// test/integration/websocket.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Server } from 'socket.io';
import { io as Client, Socket } from 'socket.io-client';
import { createServer } from 'http';

describe('WebSocket Integration', () => {
  let httpServer;
  let io: Server;
  let clientSocket: Socket;

  beforeAll((done) => {
    httpServer = createServer();
    io = new Server(httpServer);

    httpServer.listen(() => {
      const port = (httpServer.address() as any).port;
      clientSocket = Client(`http://localhost:${port}`);

      clientSocket.on('connect', done);
    });
  });

  afterAll(() => {
    io.close();
    clientSocket.close();
  });

  it('broadcasts agent update to subscribed clients', (done) => {
    clientSocket.emit('subscribe_project', { projectId: 'proj-1' });

    clientSocket.on('agent_update', (data) => {
      expect(data).toMatchObject({
        agentId: 'dev-1',
        status: 'online'
      });
      done();
    });

    // Simulate AIOS event
    io.to('project:proj-1').emit('agent_update', {
      agentId: 'dev-1',
      status: 'online'
    });
  });
});
```

**Example: Database Tests**:
```typescript
// test/integration/database.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { activities } from '@/db/schema';

describe('Database Operations', () => {
  let db;

  beforeEach(() => {
    // In-memory database para testes
    const sqlite = new Database(':memory:');
    db = drizzle(sqlite);

    // Run migrations
    sqlite.exec(`
      CREATE TABLE activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id TEXT NOT NULL,
        agent_id TEXT NOT NULL,
        content TEXT,
        timestamp INTEGER DEFAULT (strftime('%s', 'now'))
      )
    `);
  });

  it('inserts and retrieves activities', async () => {
    await db.insert(activities).values({
      projectId: 'proj-1',
      agentId: 'dev-1',
      content: 'console.log("test")',
      timestamp: new Date()
    });

    const result = await db.select().from(activities).all();

    expect(result).toHaveLength(1);
    expect(result[0].agentId).toBe('dev-1');
  });
});
```

### 6. E2E Tests (Playwright)

**Example: Onboarding Flow**:
```typescript
// e2e/onboarding.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Onboarding', () => {
  test('first-time user connects AIOS project', async ({ page }) => {
    await page.goto('/');

    // Welcome screen
    await expect(page.locator('h1')).toContainText('Welcome to Virtual Office');

    // Add first project
    await page.click('text=Add Your First Project');

    await page.fill('[data-testid="project-name"]', 'My Project');
    await page.fill('[data-testid="project-path"]', '/Users/test/aios-project');

    await page.click('[data-testid="connect"]');

    // Success state
    await expect(page.locator('[data-testid="project-connected"]')).toBeVisible();

    // Agents grid visible
    await expect(page.locator('[data-testid="agent-grid"]')).toBeVisible();
  });
});
```

**Example: Agent Monitoring**:
```typescript
// e2e/agent-monitoring.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Agent Monitoring', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Setup: Add project
    await page.evaluate(() => {
      localStorage.setItem('projects', JSON.stringify([
        { id: 'proj-1', name: 'Test Project', path: '/test' }
      ]));
    });
    await page.reload();
  });

  test('displays agent online when activity received', async ({ page }) => {
    const devAgent = page.locator('[data-agent="dev"]');

    // Initially offline
    await expect(devAgent).toHaveClass(/offline/);

    // Simulate WebSocket update
    await page.evaluate(() => {
      window.testSocket.emit('agent_update', {
        agentId: 'dev',
        status: 'online'
      });
    });

    // Now online
    await expect(devAgent).toHaveClass(/online/);
  });

  test('shows activity log when agent clicked', async ({ page }) => {
    await page.click('[data-agent="dev"]');

    // Detail panel opens
    await expect(page.locator('[data-testid="activity-panel"]')).toBeVisible();

    // Activity list visible
    await expect(page.locator('[data-testid="activity-list"]')).toBeVisible();
  });
});
```

### 7. CI/CD Integration

**GitHub Actions**:
```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  unit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - run: npm ci
      - run: npm run test:unit
      - run: npm run test:integration

      - uses: codecov/codecov-action@v3
        with:
          files: ./coverage/coverage-final.json

  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3

      - run: npm ci
      - run: npx playwright install --with-deps

      - run: npm run build
      - run: npm run test:e2e

      - uses: actions/upload-artifact@v3
        if: failure()
        with:
          name: playwright-screenshots
          path: test-results/
```

### 8. Coverage Targets

```json
// vitest.config.ts
{
  "test": {
    "coverage": {
      "provider": "v8",
      "include": ["src/**/*.{ts,tsx}"],
      "exclude": [
        "src/**/*.test.{ts,tsx}",
        "src/**/*.spec.{ts,tsx}",
        "src/main.tsx"
      ],
      "thresholds": {
        "lines": 80,      // Backend
        "functions": 80,
        "branches": 75,
        "statements": 80
      }
    }
  }
}
```

**Frontend Coverage**: 60% (UI testing custoso)
**Backend Coverage**: 80% (business logic crítico)

## Alternativas Consideradas

### Jest (Unit Tests)

**Prós**:
- Industry standard (contratação fácil)
- Ecosystem enorme (libs, plugins)
- Snapshot testing

**Contras**:
- Lento (transpilation overhead)
- Complexo config (Babel/ts-jest)
- Sem Vite integration

**Conclusão**: Maduro mas lento; Vitest superior para Vite apps

### Cypress (E2E)

**Prós**:
- UI excelente (Test Runner visual)
- Time-travel debugging
- Auto-wait built-in

**Contras**:
- Chromium-only (Firefox beta)
- Serial execution (lento)
- API breaking changes

**Conclusão**: Bom para Chromium-only, inadequado para cross-browser

## Consequências

### Positivas
✅ Vitest: 4-5x mais rápido que Jest
✅ Zero config extra (Vite ecosystem)
✅ Playwright: Multi-browser (Chromium, Firefox, WebKit)
✅ Parallel execution (CI speed)
✅ TypeScript first-class (ambos)

### Negativas
⚠️ Vitest: Menos maduro que Jest (ecosystem menor)
⚠️ Playwright: Menos visual que Cypress Test Runner
⚠️ Learning curve (time precisa aprender ambas)

### Mitigações
- **Vitest maturity**: v1.0+ é stable, growing ecosystem
- **Playwright UI**: Headed mode para debugging visual
- **Learning**: Documentação clara, exemplos de código

## Métricas de Sucesso

| Métrica | Target | Medição |
|---------|--------|---------|
| Unit test run time | < 10s | Vitest CLI |
| E2E test run time | < 2min | Playwright CLI |
| Code coverage (backend) | 80% | Codecov |
| Code coverage (frontend) | 60% | Codecov |
| Flaky test rate | < 5% | CI tracking |

---

**Decisão Final**: Vitest (unit/integration) + Playwright (E2E)
**Confiança**: Alta (9/10)
**Risco**: Baixo
**Trade-off**: Ecosystem maturity vs Speed → Speed wins
