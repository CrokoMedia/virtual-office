# 🏢 Virtual Office

> Visualize seus agentes AIOS trabalhando em tempo real

[![CI](https://github.com/KarlaZap/virtual-office/actions/workflows/ci.yml/badge.svg)](https://github.com/KarlaZap/virtual-office/actions/workflows/ci.yml)
[![Release](https://github.com/KarlaZap/virtual-office/releases/latest)](https://github.com/KarlaZap/virtual-office/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

**Virtual Office** é uma aplicação SaaS para visualizar seus agentes AIOS trabalhando em tempo real. Como um escritório virtual onde você vê cada agente em sua mesa, trabalhando em tarefas, com monitores mostrando código e atividades em tempo real.

## 🎯 Visão Geral

### O Problema
Trabalhar com múltiplos agentes AIOS é como gerenciar uma equipe invisível. Você não sabe:
- Quais agentes estão ativos
- O que cada um está fazendo agora
- Quanto trabalho foi realizado
- Quando algo deu errado

### A Solução
Virtual Office transforma seu workspace AIOS em um escritório virtual visível:
- **Visualização em Grid**: Veja todos os agentes dispostos como em um escritório real
- **Status Online/Offline**: Indicadores visuais de quem está trabalhando
- **Activity Feed**: Stream de atividades em tempo real (código, comandos, arquivos)
- **Multi-Projeto**: Alterne entre diferentes projetos AIOS
- **Enterprise Features**: Colaboração em equipe, exportação de dados, filtros avançados

## ✨ Features

### Open Source (Gratuito)
- ✅ Visualização de agentes em tempo real
- ✅ Grid view com status online/offline
- ✅ Activity log detalhado por agente
- ✅ Filtros básicos de atividade
- ✅ Projeto único
- ✅ Suporte comunitário

### Enterprise ($49/usuário/mês)
- ✅ **Multi-Projeto**: Gerencie múltiplos workspaces AIOS
- ✅ **Activity Export**: JSON e CSV para análise
- ✅ **Filtros Avançados**: Por agente, tipo, período
- ✅ **Team Views**: Métricas agregadas da equipe
- ✅ **Custom Branding**: Logo e cores da empresa
- ✅ **Priority Support**: Email e chat prioritários

## 🚀 Quick Start

### Pré-requisitos
- Node.js 18+ 
- npm ou yarn
- Projeto AIOS existente

### Instalação

```bash
# Clone o repositório
git clone https://github.com/KarlaZap/virtual-office.git
cd virtual-office

# Instale dependências
npm install

# Configure variáveis de ambiente
cp .env.example .env
# Edite .env com suas configurações

# Inicie o ambiente de desenvolvimento
npm run dev
```

### Primeiro Uso

1. **Abra o Virtual Office**: http://localhost:5173
2. **Adicione seu primeiro projeto AIOS**:
   - Clique em Settings → Discover Projects
   - Adicione o diretório do seu projeto AIOS
3. **Conecte-se ao seu projeto**:
   - Selecione o projeto no dropdown
   - Agentes aparecerão automaticamente quando ativos

## 🏗️ Arquitetura

```
virtual-office/
├── frontend/          # React + TypeScript + Vite
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── services/     # API services
│   │   ├── store/        # Zustand state
│   │   └── hooks/        # React hooks
│   └── tests/           # Vitest tests
├── backend/           # Node.js + Express + Socket.io
│   ├── src/
│   │   ├── routes/      # API routes
│   │   ├── services/    # Business logic
│   │   └── websocket/   # WebSocket handlers
│   └── tests/          # Backend tests
├── shared/            # Tipos compartilhados
│   └── src/types/     # TypeScript types
└── docs/              # Documentação
```

### Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- Zustand (state management)
- Tailwind CSS (styling)
- Socket.io Client (real-time)

**Backend:**
- Node.js + Express
- Socket.io (WebSocket)
- SQLite + Drizzle ORM
- Vitest (testing)

**DevOps:**
- GitHub Actions (CI/CD)
- Docker (containerização)
- Vercel/Netlify (frontend)
- Railway/Render (backend)

## 📖 Documentação

- [User Guide](docs/USER_GUIDE.md) - Guia completo de usuário
- [Developer Guide](docs/DEVELOPER_GUIDE.md) - Guia de contribuição
- [Architecture](docs/architecture/technical-architecture.md) - Decisões de arquitetura
- [API Reference](docs/DEVELOPER_GUIDE.md#websocket-api) - WebSocket API

## 🧪 Testing

```bash
# Rodar todos os testes
npm test

# Testes com coverage
npm run test:coverage

# Lint
npm run lint

# Type check
npm run typecheck

# Build
npm run build
```

**Test Coverage:** 107 testes passando ✅

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Fork o repositório
2. Crie uma branch para sua feature (`git checkout -b feature/amazing-feature`)
3. Commit suas mudanças (`git commit -m 'feat: add amazing feature'`)
4. Push para a branch (`git push origin feature/amazing-feature`)
5. Abra um Pull Request

Veja [CONTRIBUTING.md](CONTRIBUTING.md) para mais detalhes.

## 📋 Roadmap

### v1.1.0 (Q1 2026)
- [ ] Team server para colaboração multi-usuário
- [ ] Integração com ferramentas de monitoramento
- [ ] Temas customizáveis
- [ ] Notificações push

### v1.2.0 (Q2 2026)
- [ ] Mobile app (iOS/Android)
- [ ] Histórico de atividades persistente
- [ ] Analytics avançado
- [ ] API pública

## 📄 Licença

Este projeto está licenciado sob a MIT License - veja [LICENSE](LICENSE) para detalhes.

## 🙏 Agradecimentos

Construído com:
- [AIOS Framework](https://github.com/synkra/aios) - AI-Orchestrated System
- [React](https://react.dev/) - UI Library
- [Socket.io](https://socket.io/) - Real-time Engine
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Zustand](https://zustand-demo.pmnd.rs/) - State Management

## 📞 Suporte

- **Open Source**: [GitHub Issues](https://github.com/KarlaZap/virtual-office/issues)
- **Enterprise**: support@virtualoffice.dev
- **Website**: https://virtualoffice.dev
- **Documentation**: https://docs.virtualoffice.dev

---

**Feito com ❤️ pela comunidade AIOS**
