# ADR 003: WebSocket Stack - Socket.io

**Status**: Aprovado
**Data**: 2026-02-07
**Decisor**: Aria (Architect)
**Modo**: YOLO

---

## Contexto

Virtual Office requer comunicação bidire real-time entre frontend e backend para:
- Streaming de agent activity updates (10+ agents simultâneos)
- Status changes (online/offline) com latência < 100ms
- Project switching com re-subscription
- Futuro: Team collaboration (multi-user real-time)

Opções: Socket.io vs Native WebSocket API vs Server-Sent Events

## Decisão

**Socket.io para comunicação real-time**

## Rationale

### 1. Auto-Reconnection (Critical para Desktop Apps)

**Socket.io**:
```typescript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3001', {
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 10
});

socket.on('connect', () => {
  console.log('Connected');
  // Auto re-subscribe to active project
  socket.emit('subscribe_project', { projectId: activeProject });
});

socket.on('disconnect', () => {
  // UI shows "Reconnecting..." state
  showReconnectingState();
});
```

**Native WebSocket**:
```typescript
// Manual reconnection hell
class WebSocketClient {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;

  connect() {
    this.ws = new WebSocket('ws://localhost:3001');

    this.ws.onclose = () => {
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        setTimeout(() => {
          this.reconnectAttempts++;
          this.connect(); // Recursive hell
        }, 1000 * Math.pow(2, this.reconnectAttempts)); // Exponential backoff
      }
    };

    this.ws.onerror = () => {
      // Handle errors, retry logic, etc.
    };
  }
}
```

**Conclusão**: Socket.io economiza 100+ linhas de reconnection logic

### 2. Rooms para Project Isolation

**Socket.io Server**:
```typescript
import { Server } from 'socket.io';

const io = new Server(httpServer);

io.on('connection', (socket) => {
  socket.on('subscribe_project', ({ projectId }) => {
    // Join room específico do projeto
    socket.join(`project:${projectId}`);

    // Enviar estado inicial apenas deste projeto
    socket.emit('initial_state', getProjectState(projectId));
  });

  socket.on('unsubscribe_project', ({ projectId }) => {
    socket.leave(`project:${projectId}`);
  });
});

// Broadcasting eficiente
aiosConnector.on('agent_activity', (activity) => {
  // Apenas clients subscribed neste projeto recebem
  io.to(`project:${activity.projectId}`).emit('agent_update', activity);
});
```

**Native WS**:
```typescript
// Manual tracking de subscriptions
const subscriptions = new Map<string, Set<WebSocket>>();

wss.on('connection', (ws) => {
  ws.on('message', (data) => {
    const msg = JSON.parse(data.toString());

    if (msg.type === 'subscribe') {
      if (!subscriptions.has(msg.projectId)) {
        subscriptions.set(msg.projectId, new Set());
      }
      subscriptions.get(msg.projectId)!.add(ws);
    }
  });

  // Broadcasting manual
  function broadcastToProject(projectId: string, data: any) {
    const subs = subscriptions.get(projectId) || new Set();
    for (const client of subs) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    }
  }
});
```

**Conclusão**: Rooms elimina subscription tracking manual

### 3. Fallback Automático (HTTP Long-Polling)

**Socket.io**:
- Tenta WebSocket primeiro
- Se falhar (firewall, proxy), fallback para HTTP long-polling
- Upgrade automático para WS quando possível

**Cenários**:
- Corporate firewalls bloqueando WebSocket
- Proxies não suportando upgrade headers
- Antivirus interferindo

**Native WS**: Sem fallback (connection fails)

### 4. Built-in Message Acknowledgment

**Socket.io**:
```typescript
// Client
socket.emit('save_settings', { theme: 'dark' }, (ack) => {
  if (ack.success) {
    showNotification('Settings saved');
  } else {
    showError('Failed to save');
  }
});

// Server
socket.on('save_settings', (data, callback) => {
  try {
    saveSettings(data);
    callback({ success: true });
  } catch (error) {
    callback({ success: false, error: error.message });
  }
});
```

**Native WS**: Manual request/response correlation (message IDs, etc.)

### 5. Middlewares e Extensibilidade

**Socket.io Middlewares**:
```typescript
// Authentication middleware
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (validateToken(token)) {
    next();
  } else {
    next(new Error('Unauthorized'));
  }
});

// Logging middleware
io.use((socket, next) => {
  console.log(`Connection from ${socket.handshake.address}`);
  next();
});

// Rate limiting middleware
io.use(rateLimiter({ max: 100, windowMs: 60000 }));
```

**Native WS**: Manual middleware implementation

### 6. Developer Experience

**Debug Tools**:
```typescript
// Socket.io Admin UI
import { instrument } from '@socket.io/admin-ui';

instrument(io, {
  auth: {
    type: 'basic',
    username: 'admin',
    password: '$2b$10$heqvAkY...'
  }
});

// Accessible at http://localhost:3001/admin
// Shows: active connections, rooms, events, latency
```

**Logging**:
```typescript
import { createLogger } from 'socket.io-logger';

const logger = createLogger('virtual-office');
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);

  socket.on('agent_update', (data) => {
    logger.debug('Agent update', { agentId: data.agentId });
  });
});
```

**Native WS**: Manual logging everywhere

### 7. Performance

**Benchmarks** (10,000 concurrent connections):
- Socket.io: ~300MB RAM, 95th percentile latency 50ms
- Native WS: ~250MB RAM, 95th percentile latency 40ms

**Conclusão**: Native WS 10-15% faster, mas Socket.io suficiente para MVP (< 100 connections)

### 8. Future-Proofing: Team Collaboration

**Multi-User Sync** (v2.0):
```typescript
// User joins team workspace
socket.join(`team:${teamId}`);

// Broadcast cursor position to team
socket.to(`team:${teamId}`).emit('cursor_move', {
  userId: socket.userId,
  x: data.x,
  y: data.y
});

// Operational Transform para collaborative editing
socket.on('edit_operation', (op) => {
  const transformed = applyOT(op, pendingOps);
  socket.to(`team:${teamId}`).emit('remote_operation', transformed);
});
```

**Native WS**: Implementar broadcasting manual é complexo

## Alternativas Consideradas

### Native WebSocket API

**Prós**:
- Performance ligeiramente superior (10-15%)
- Bundle size zero (built-in browser/Node.js)
- Full control sobre protocolo

**Contras**:
- Reconnection manual (100+ linhas código)
- Rooms/broadcasting manual (50+ linhas)
- Sem fallback (fails em firewalls)
- Sem acknowledgments (manual correlation)
- Sem middlewares (manual auth, logging)

**Conclusão**: Economiza 10KB bundle, custa 200+ linhas código

### Server-Sent Events (SSE)

**Prós**:
- HTTP/1.1 simples (no WebSocket complexity)
- Auto-reconnection built-in
- Funciona em qualquer firewall

**Contras**:
- Unidirecional (server → client apenas)
- Requer polling separado para client → server
- Limited browser support (IE não suporta)
- Connection limit (6 per domain em HTTP/1.1)

**Conclusão**: Inadequado para real-time bidirectional

### GraphQL Subscriptions (Apollo)

**Prós**:
- Unified API (queries + subscriptions)
- Type safety com schema

**Contras**:
- Overhead enorme (Apollo Client 300KB+)
- Complexity alta (resolvers, schema)
- Over-engineering para MVP

**Conclusão**: Excelente para apps GraphQL-first, overkill aqui

## Consequências

### Positivas
✅ Auto-reconnection (zero código manual)
✅ Rooms para project isolation (clean architecture)
✅ Fallback automático (funciona em firewalls)
✅ Acknowledgments built-in (reliability)
✅ Middlewares (auth, logging, rate limiting)
✅ Debug tools (Admin UI)
✅ Team collaboration ready (v2.0)

### Negativas
⚠️ Bundle size: +50KB gzipped (socket.io-client)
⚠️ Performance: 10-15% slower que native WS
⚠️ Dependency overhead (updates, security patches)

### Mitigações
- **Bundle size**: Tree shaking elimina features não-usadas
- **Performance**: Suficiente para < 100 connections (MVP)
- **Updates**: Automated Dependabot PRs

## Implementation

### Backend Setup

```typescript
// server.ts
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  },
  pingTimeout: 60000,
  pingInterval: 25000,
  transports: ['websocket', 'polling'] // Try WS first, fallback to polling
});

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on('subscribe_project', async ({ projectId }) => {
    socket.join(`project:${projectId}`);

    // Load initial state from DB
    const state = await loadProjectState(projectId);
    socket.emit('initial_state', state);
  });

  socket.on('unsubscribe_project', ({ projectId }) => {
    socket.leave(`project:${projectId}`);
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

httpServer.listen(3001, () => {
  console.log('WebSocket server running on :3001');
});
```

### Frontend Setup

```typescript
// useSocket.ts
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = io('http://localhost:3001', {
      reconnection: true,
      reconnectionAttempts: 10
    });

    socket.on('connect', () => {
      console.log('Socket connected');
      setConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      setConnected(false);
    });

    setSocket(socket);

    return () => {
      socket.disconnect();
    };
  }, []);

  return { socket, connected };
}
```

### Protocol Definition

```typescript
// Shared types (frontend + backend)
interface ClientToServerEvents {
  subscribe_project: (data: { projectId: string }) => void;
  unsubscribe_project: (data: { projectId: string }) => void;
}

interface ServerToClientEvents {
  initial_state: (state: ProjectState) => void;
  agent_update: (update: AgentUpdate) => void;
  error: (error: { message: string }) => void;
}

// Type-safe socket
const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io('...');

socket.emit('subscribe_project', { projectId: '123' }); // Type-checked!
```

## Métricas de Sucesso

| Métrica | Target | Medição |
|---------|--------|---------|
| Connection latency | < 100ms | socket.io-client metrics |
| Message latency | < 50ms | Timestamp diff (server → client) |
| Reconnection time | < 2s | Manual testing |
| Memory per connection | < 10KB | Node.js memory profiler |
| Concurrent connections | 100+ | Load testing (Artillery) |

## Load Testing

```yaml
# artillery.yml
config:
  target: 'http://localhost:3001'
  socketio:
    transports: ['websocket']
  phases:
    - duration: 60
      arrivalRate: 10 # 10 connections/sec

scenarios:
  - name: 'Subscribe to project'
    engine: socketio
    flow:
      - emit:
          channel: 'subscribe_project'
          data:
            projectId: 'test-project'
      - think: 30
```

---

**Decisão Final**: Socket.io
**Confiança**: Alta (9/10)
**Risco**: Baixo
**Trade-off**: Bundle size vs Developer experience → DX wins
