# ADR 001: Frontend Framework - React 18

**Status**: Aprovado
**Data**: 2026-02-07
**Decisor**: Aria (Architect)
**Modo**: YOLO

---

## Contexto

Virtual Office precisa de um framework frontend capaz de:
- Renderizar atualizações real-time de 10+ agentes simultâneos
- Manter 30+ FPS em rendering (Canvas 2D)
- Suportar ecosystem de componentes para SaaS enterprise
- Facilitar desenvolvimento rápido (8-12 semanas para MVP)

## Decisão

**React 18 com TypeScript + Vite**

## Rationale

### 1. Ecosystem Maturo e Completo

**Bibliotecas de Componentes**:
- **Shadcn/ui**: Componentes headless + Radix primitives (acessibilidade built-in)
- **React Aria**: Acessibilidade WCAG AA garantida
- **Recharts**: Gráficos para dashboard Enterprise (v2.0)

**State Management**:
- Zustand, Jotai, React Query - todos otimizados para React
- React Context para casos simples

**Routing**:
- React Router v6 - padrão industry

### 2. Real-Time Performance com React 18

**Concurrent Features**:
```typescript
// useTransition: Atualiza atividades sem bloquear UI
const [isPending, startTransition] = useTransition();

function handleActivityUpdate(activity: Activity) {
  startTransition(() => {
    setActivities(prev => [activity, ...prev]);
  });
}
```

**useDeferredValue**: Delay re-renders não-críticos
```typescript
const deferredActivities = useDeferredValue(activities);
// Renderiza lista completa only quando UI idle
```

**Streaming SSR** (futuro): Server-side rendering para team dashboards

### 3. Developer Experience

**Vite Tooling**:
- HMR (Hot Module Replacement): < 1s updates
- Build time: ~10s para MVP completo
- TypeScript: Zero config, type checking paralelo

**React DevTools**:
- Component tree inspection
- State debugging
- Performance profiler (identifica re-renders)

### 4. Hiring e Comunidade

**Job Market**:
- 70% dos front-end devs conhecem React (vs 30% Vue, 15% Svelte)
- Contratação futura facilitada

**Stack Overflow**:
- 5M+ React questions (vs 500k Vue, 100k Svelte)
- Respostas rápidas para blockers

### 5. TypeScript Integration

**Type Inference**:
```typescript
// Props auto-typed
interface AgentGridProps {
  agents: Agent[];
  onAgentClick: (id: string) => void;
}

export function AgentGrid({ agents, onAgentClick }: AgentGridProps) {
  // TypeScript infere tudo
}
```

**Compile-Time Safety**:
- Catch bugs antes de runtime
- Refactoring seguro (rename symbols)

## Alternativas Consideradas

### Vue 3

**Prós**:
- Composition API excelente
- Performance ligeiramente melhor em benchmarks
- Single File Components (.vue) agradáveis

**Contras**:
- Ecosystem menor para SaaS enterprise
- Menos componentes headless (Radix é React-only)
- Time sem expertise (curva de aprendizado)

**Conclusão**: Excelente framework, mas ecosystem inferior para nosso caso de uso

### Svelte

**Prós**:
- Performance superior (compila para vanilla JS)
- Bundle size menor (50% vs React)
- Sintaxe mais simples (less boilerplate)

**Contras**:
- Ecosystem imaturo (poucas libs SaaS-ready)
- SvelteKit ainda evoluindo
- Contratação futura difícil
- Real-time state management menos testado

**Conclusão**: Tecnicamente excelente, mas risco alto para timeline apertado

### Solid.js

**Prós**:
- Reactive system mais eficiente
- JSX familiar para React devs
- Performance excelente

**Contras**:
- Ecosystem muito pequeno
- Sem componentes enterprise prontos
- Risco de bugs obscuros

**Conclusão**: Muito bleeding-edge para MVP crítico

## Consequências

### Positivas
✅ Development velocity alta (componentes prontos)
✅ Performance adequada para real-time (Concurrent features)
✅ Contratação futura fácil
✅ Stack Overflow answers abundantes
✅ TypeScript first-class

### Negativas
⚠️ Bundle size maior (~150KB gzipped React + ReactDOM)
⚠️ Re-renders podem ser problemáticos (mitigado com Zustand)
⚠️ Virtual DOM overhead (menor que alternativas, mas existe)

### Mitigações
- **Code splitting**: Lazy load routes com React.lazy
- **Tree shaking**: Vite elimina código não-usado
- **Memoization**: React.memo para componentes puros
- **Zustand**: Re-renders mínimos com subscription granular

## Métricas de Sucesso

| Métrica | Target | Medição |
|---------|--------|---------|
| First Load Time | < 3s | Lighthouse |
| Time to Interactive | < 5s | Lighthouse |
| Bundle Size | < 200KB gzipped | Vite build analyzer |
| Dev HMR | < 1s | Manual testing |
| FPS (10 agentes ativos) | 30+ | Chrome DevTools |

## Compliance

**Accessibility**: React Aria + Shadcn garantem WCAG AA
**Browser Support**: Chrome, Firefox, Safari, Edge (últimas 2 versões)
**Mobile**: Responsive design funciona em iOS/Android browsers

## Revisão Futura

**Trigger**: Se bundle size > 300KB ou FPS < 30
**Alternativa**: Migração para Svelte ou Solid (v3.0+)

---

**Decisão Final**: React 18 + Vite + TypeScript
**Confiança**: Alta (9/10)
**Risco**: Baixo
