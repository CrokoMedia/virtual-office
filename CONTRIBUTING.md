# 🤝 Guia de Contribuição

Obrigado por considerar contribuir com o Virtual Office! Este guia vai ajudá-lo a começar.

## 📋 Código de Conduta

Este projeto segue um código de conduta. Ao participar, você concorda em manter um ambiente respeitoso e acolhedor.

## 🚀 Como Contribuir

### 1. Setup do Ambiente

```bash
# Fork o repositório no GitHub
# Clone seu fork
git clone https://github.com/seu-usuario/virtual-office.git
cd virtual-office

# Adicione o repositório original como upstream
git remote add upstream https://github.com/KarlaZap/virtual-office.git

# Instale dependências
npm install

# Crie uma branch para sua feature
git checkout -b feature/minha-feature
```

### 2. Desenvolvimento

```bash
# Inicie o ambiente de desenvolvimento
npm run dev

# Rode os testes enquanto desenvolve
npm test -- --watch

# Verifique lint
npm run lint

# Verifique tipos
npm run typecheck
```

### 3. Commits

Seguimos [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: adiciona nova feature
fix: corrige bug
docs: atualiza documentação
style: formatação de código
refactor: refatoração
test: adiciona testes
chore: tarefas de manutenção
```

**Exemplos:**
```bash
git commit -m "feat: adiciona filtro por período na activity feed"
git commit -m "fix: corrige bug no ProjectSwitcher com múltiplos projetos"
git commit -m "docs: atualiza README com instruções de instalação"
```

### 4. Pull Request

```bash
# Push sua branch
git push origin feature/minha-feature

# Abra um PR no GitHub
# Preencha o template de PR com:
# - Descrição da mudança
# - Tipo de mudança (feature, bugfix, docs)
# - Checklist de qualidade
# - Screenshots (se aplicável)
```

## ✅ Checklist de Qualidade

Antes de abrir um PR, verifique:

- [ ] Todos os testes passam (`npm test`)
- [ ] Lint sem erros (`npm run lint`)
- [ ] TypeScript sem erros (`npm run typecheck`)
- [ ] Build funciona (`npm run build`)
- [ ] Adicionou testes para novas features
- [ ] Atualizou documentação (se necessário)
- [ ] Seguiu o padrão de código do projeto
- [ ] Commit messages seguem Conventional Commits

## 🧪 Testes

### Executar Testes

```bash
# Todos os testes
npm test

# Com coverage
npm run test:coverage

# Watch mode
npm test -- --watch

# Arquivo específico
npm test -- src/components/MyComponent.test.tsx
```

### Escrever Testes

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('renderiza corretamente', () => {
    render(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

## 📁 Estrutura de Arquivos

```
frontend/src/
├── components/       # Componentes React
│   ├── Component.tsx
│   └── Component.test.tsx
├── services/        # Lógica de negócio
├── store/           # Estado global (Zustand)
├── hooks/           # React hooks customizados
└── types/           # TypeScript types
```

## 🎨 Estilo de Código

### TypeScript
- Use TypeScript estrito
- Evite `any`, prefira tipos específicos
- Use interfaces para props de componentes

### React
- Use functional components
- Prefira hooks ao invés de classes
- Extraia lógica complexa para custom hooks

### CSS
- Use Tailwind CSS classes
- Evite CSS inline exceto para valores dinâmicos
- Siga o sistema de design tokens

## 🐛 Reportar Bugs

Use o [template de issue](https://github.com/KarlaZap/virtual-office/issues/new?template=bug_report.md):

**Inclua:**
- Descrição clara do problema
- Passos para reproduzir
- Comportamento esperado vs atual
- Screenshots (se visual)
- Ambiente (OS, Node version, browser)

## 💡 Sugerir Features

Use o [template de feature](https://github.com/KarlaZap/virtual-office/issues/new?template=feature_request.md):

**Inclua:**
- Problema que a feature resolve
- Solução proposta
- Alternativas consideradas
- Mockups/wireframes (se UI)

## 📝 Documentação

Se sua mudança afeta usuários:
- Atualize `docs/USER_GUIDE.md`
- Adicione exemplos de uso
- Atualize screenshots

Se sua mudança afeta desenvolvedores:
- Atualize `docs/DEVELOPER_GUIDE.md`
- Documente APIs públicas
- Adicione comentários JSDoc

## 🏷️ Labels

- `bug` - Algo não está funcionando
- `feature` - Nova funcionalidade
- `documentation` - Melhorias na documentação
- `good first issue` - Bom para iniciantes
- `help wanted` - Precisa de ajuda da comunidade

## 🎉 Primeira Contribuição?

Issues marcadas com `good first issue` são ótimas para começar!

## ❓ Dúvidas?

- Abra uma [Discussion](https://github.com/KarlaZap/virtual-office/discussions)
- Entre no [Discord](https://discord.gg/aios)
- Envie email: contributo@virtualoffice.dev

---

**Obrigado por contribuir! 🙏**
