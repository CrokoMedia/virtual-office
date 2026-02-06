# Virtual Office

> Visualize seus agentes AIOS trabalhando em tempo real

[![CI](https://github.com/synkra/virtual-office/workflows/CI/badge.svg)](https://github.com/synkra/virtual-office/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## 📋 Overview

Virtual Office é um SaaS que transforma a orquestração abstrata do AIOS em uma experiência visual e concreta. Observe seus agentes AI (dev, qa, pm, po, sm, analyst, architect, devops, data-engineer, ux-design-expert) trabalhando em tempo real em um escritório virtual.

### Features

- 🎨 **Visualização Isométrica**: Veja agentes trabalhando em workspaces 2D isométricos
- ⚡ **Real-Time Updates**: WebSocket streaming de atividades dos agentes
- 📊 **Multi-Project**: Gerencie múltiplos projetos AIOS simultaneamente
- 🎯 **Activity Monitoring**: Feed detalhado de operações (code, commands, file operations)
- 🔐 **Open Source + Enterprise**: Core features gratuitas, recursos avançados pagos

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ e npm 9+
- AIOS Framework 2.0+

### Installation

```bash
# Clone o repositório
git clone https://github.com/synkra/virtual-office.git
cd virtual-office

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp backend/.env.example backend/.env

# Iniciar desenvolvimento (frontend + backend em paralelo)
npm run dev
```

Acesse:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

### Build para Produção

```bash
# Build completo (frontend + backend)
npm run build

# Iniciar backend em produção
cd backend
npm start
```

## 🏗️ Arquitetura

### Monorepo Structure

```
virtual-office/
├── frontend/          # React 18 + Vite + TypeScript
│   ├── src/
│   │   ├── components/  # UI components (Atomic Design)
│   │   ├── stores/      # Zustand state management
│   │   └── lib/         # Utilities e helpers
│   └── package.json
│
├── backend/           # Node.js + Express + Socket.io
│   ├── src/
│   │   ├── routes/      # API routes
│   │   ├── services/    # Business logic
│   │   └── db/          # SQLite + Drizzle ORM
│   └── package.json
│
├── shared/            # Tipos TypeScript compartilhados
│   └── src/types/
│
└── docs/              # Documentação (PRD, ADRs, stories)
```

### Tech Stack

**Frontend**:
- React 18 (Concurrent features para real-time)
- Vite (build ultra-rápido)
- TypeScript (type safety)
- Tailwind CSS (design tokens)
- Zustand (state management)
- React Query (server cache)
- Socket.io Client (WebSocket)
- Canvas 2D (isometric rendering)

**Backend**:
- Node.js + Express
- Socket.io (WebSocket server)
- SQLite + Drizzle ORM
- TypeScript

**Testing**:
- Vitest (unit/integration)
- Playwright (E2E)
- React Testing Library

**CI/CD**:
- GitHub Actions
- ESLint + Prettier
- Husky (git hooks)

## 📚 Documentation

- [PRD (Product Requirements)](docs/prd.md)
- [Technical Architecture](docs/architecture/technical-architecture.md)
- [UX Architecture](docs/architecture/ux-architecture.md)
- [ADRs (Architecture Decision Records)](docs/architecture/adrs/)
- [User Stories](docs/stories/)

## 🧪 Testing

```bash
# Executar todos os testes
npm test

# Testes em watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

## 🔧 Development

### Scripts Disponíveis

```bash
npm run dev          # Iniciar frontend + backend em modo dev
npm run build        # Build de produção (todos os pacotes)
npm test             # Executar testes
npm run lint         # Lint code
npm run format       # Format com Prettier
npm run typecheck    # TypeScript type checking
```

### Workflow de Desenvolvimento

1. **Criar feature branch**: `git checkout -b feature/story-X.Y`
2. **Desenvolver**: Implementar story seguindo acceptance criteria
3. **Testar**: `npm test` (deve passar!)
4. **Lint**: `npm run lint` (auto-fix com pre-commit hook)
5. **Commit**: Mensagens claras (`feat: add agent status indicator`)
6. **Push**: Para remote repository
7. **PR**: Create pull request para review

### Git Hooks (Husky)

- **pre-commit**: Executa `npm run lint` automaticamente
- **pre-push**: Executa `npm test` antes de push

## 🤝 Contributing

1. Fork o repositório
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'feat: add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Coding Standards

- **TypeScript**: Strict mode habilitado
- **Linting**: ESLint + Prettier configurados
- **Testing**: Testes obrigatórios para novas features
- **Coverage**: 80% backend, 60% frontend (target)

## 📄 License

MIT License - veja [LICENSE](LICENSE) para detalhes

## 🙏 Acknowledgments

- [AIOS Framework](https://github.com/synkra/aios) - AI Orchestration System
- [Brad Frost](https://bradfrost.com/) - Atomic Design methodology
- Inspiração: Game Dev Tycoon, Slack, GitHub

## 📞 Support

- 📧 Email: support@synkra.com
- 🐛 Issues: [GitHub Issues](https://github.com/synkra/virtual-office/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/synkra/virtual-office/discussions)

---

**Made with ❤️ by Synkra AIOS Team**
