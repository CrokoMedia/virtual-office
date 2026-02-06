# ADR 002: Rendering Approach - Canvas 2D Isométrico

**Status**: Aprovado (com migration path para 3D em v2.0)
**Data**: 2026-02-07
**Decisor**: Aria (Architect)
**Modo**: YOLO

---

## Contexto

Virtual Office precisa renderizar:
- 10+ agent workspaces (desk, monitor, chair)
- Real-time activity feeds nos monitors
- Smooth animations (online/offline transitions)
- Target: 30+ FPS em hardware modesto

Opções: Canvas 2D vs WebGL/Three.js 3D

## Decisão

**Canvas 2D com projeção isométrica para MVP**
**Migration path para Three.js 3D em v2.0**

## Rationale

### 1. Implementation Velocity (MVP Speed)

**Canvas 2D**:
```typescript
// Simples e direto
class Canvas2DRenderer {
  drawAgent(agent: Agent, x: number, y: number) {
    const [isoX, isoY] = this.projectIsometric(x, y);

    // Desenha sprite
    this.ctx.drawImage(
      agent.sprite,
      isoX,
      isoY,
      agent.width,
      agent.height
    );
  }

  projectIsometric(x: number, y: number): [number, number] {
    return [x - y, (x + y) / 2];
  }
}
```
**Tempo estimado**: 3-5 dias

**Three.js 3D**:
```typescript
// Muito mais complexo
class WebGLRenderer {
  setupScene() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, ...);
    this.renderer = new THREE.WebGLRenderer({ antialias: true });

    // Lighting setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    this.scene.add(ambientLight, directionalLight);
  }

  loadModels() {
    const loader = new GLTFLoader();
    // Load desk, monitor, chair models
    // Setup materials, textures
    // Configure animations
  }
}
```
**Tempo estimado**: 15-20 dias (+ criação de 3D assets)

**Conclusão**: Canvas 2D é **3-5x mais rápido** de implementar

### 2. Performance Garantida

**Canvas 2D**:
- CPU-bound (não requer GPU)
- 60 FPS em qualquer hardware moderno
- Funciona em VMs, remote desktops
- Memory footprint baixo (< 50MB)

**Three.js 3D**:
- GPU-bound (requer WebGL support)
- Pode falhar em hardware antigo, VMs
- Memory footprint alto (200-500MB com texturas)
- Shader compilation pode causar stuttering

**NFR1**: "UI loads in < 3 seconds" → Canvas 2D garante

### 3. Visual Suficiente para MVP

**Isometric Design**:
- Mantém "office aesthetic" (ver Game Dev Tycoon, Habbo Hotel)
- Depth perception sem complexidade 3D
- Sprites 2D são mais fáceis de criar/modificar

**Exemplo**:
```
     ┌─────────┐
    ╱         ╱│
   ╱  DESK   ╱ │
  ╱_________╱  │
  │         │  │ ← Isometric projection
  │ MONITOR │ ╱   dá sensação de 3D
  │_________|╱
```

**User Feedback**: Podemos testar MVP com 2D, migrar se usuários pedirem 3D

### 4. Debugging Simplicity

**Canvas 2D**:
```typescript
// Fácil debug - desenha bounding boxes
ctx.strokeStyle = 'red';
ctx.strokeRect(agent.x, agent.y, agent.width, agent.height);

// Console.log coordenadas
console.log(`Agent at (${x}, ${y})`);
```

**Three.js**:
- Shader bugs são obscuros
- Performance profiling complexo
- Cross-browser WebGL issues

### 5. Abstração para Future-Proofing

**Renderer Interface**:
```typescript
interface Renderer {
  drawAgent(agent: Agent, position: Position): void;
  drawMonitor(monitor: Monitor, content: Activity[]): void;
  drawWorkspace(workspace: Workspace): void;
  animate(deltaTime: number): void;
  resize(width: number, height: number): void;
}

// MVP: Canvas 2D
class Canvas2DRenderer implements Renderer {
  // ...
}

// v2.0: WebGL
class WebGLRenderer implements Renderer {
  // Same interface, different implementation
}

// Feature flag
const renderer = ENABLE_3D
  ? new WebGLRenderer(canvas)
  : new Canvas2DRenderer(canvas);
```

**Migration Path**:
1. Implementar `WebGLRenderer` em paralelo
2. Feature flag: `ENABLE_3D_RENDERING=true`
3. A/B test com 10% users
4. Gradual rollout se metrics positivos

## Alternativas Consideradas

### Three.js 3D (MVP)

**Prós**:
- Visual impact maior (marketing)
- Zoom, rotate, camera controls
- Mais "futurístico"

**Contras**:
- 15-20 dias de desenvolvimento extra
- Requer 3D modeling (desk, monitor, chair)
- Performance risk (GPU requirement)
- Debugging complexo
- Over-engineering para MVP

**Conclusão**: Excelente para v2.0, premature para MVP

### SVG

**Prós**:
- Escalável (resolution independent)
- DOM manipulation fácil (CSS, hover effects)

**Contras**:
- Performance degrada com 100+ elementos
- Animações complexas são custosas
- Isometric projection manual (sem projeção nativa)

**Conclusão**: Bom para dashboards simples, inadequado para animações real-time

### WebGL 2D (PixiJS)

**Prós**:
- Performance superior (GPU-accelerated)
- Sprite batching automático

**Contras**:
- Overhead desnecessário para 10 agentes
- Adiciona dependência (180KB)
- GPU requirement (mesmos issues que 3D)

**Conclusão**: Overkill para nossa escala

## Consequências

### Positivas
✅ Development velocity alta (3-5 dias vs 15-20)
✅ Performance garantida (60 FPS sem GPU)
✅ Debugging simples (console.log coordenadas)
✅ Assets simples (PNG sprites vs 3D models)
✅ Zero GPU requirement (funciona em VMs)

### Negativas
⚠️ Visual impact menor que 3D (mitigado com polish)
⚠️ Sem camera controls (zoom, rotate)
⚠️ Limitado a fixed perspective

### Mitigações
- **Visual Polish**: Contratar designer para sprites profissionais
- **Animations**: Smooth transitions compensam falta de 3D
- **Migration Path**: Interface abstrata permite upgrade futuro

## Implementation Details

### Sprite Assets Necessários

```
assets/
├── agents/
│   ├── dev-online.png      (64x64)
│   ├── dev-offline.png     (64x64 grayscale)
│   ├── qa-online.png
│   ├── qa-offline.png
│   └── [... outros agentes]
├── furniture/
│   ├── desk.png            (128x64 isometric)
│   ├── monitor.png         (64x48 isometric)
│   └── chair.png           (48x48 isometric)
└── ui/
    └── activity-feed-bg.png
```

### Isometric Projection Math

```typescript
class IsometricProjection {
  // Converte cartesian (x, y) para isometric (x', y')
  toIso(x: number, y: number): [number, number] {
    return [
      x - y,
      (x + y) / 2
    ];
  }

  // Converte isometric para cartesian
  toCartesian(isoX: number, isoY: number): [number, number] {
    return [
      (isoX + 2 * isoY) / 2,
      (2 * isoY - isoX) / 2
    ];
  }

  // Tile size para grid
  TILE_WIDTH = 64;
  TILE_HEIGHT = 32;
}
```

### Animation System

```typescript
class AnimationController {
  private animations: Map<string, Animation> = new Map();

  // Transition smooth entre online/offline
  transition(agentId: string, from: Sprite, to: Sprite, duration: number) {
    const animation = {
      startTime: performance.now(),
      duration,
      from,
      to,
      easing: easeInOutCubic
    };

    this.animations.set(agentId, animation);
  }

  update(currentTime: number) {
    for (const [agentId, anim] of this.animations) {
      const elapsed = currentTime - anim.startTime;
      const progress = Math.min(elapsed / anim.duration, 1);
      const eased = anim.easing(progress);

      // Interpolate sprite alpha
      const alpha = anim.from.alpha * (1 - eased) + anim.to.alpha * eased;
      drawSprite(anim.to, alpha);

      if (progress >= 1) {
        this.animations.delete(agentId);
      }
    }
  }
}
```

## Métricas de Sucesso

| Métrica | Target | Medição |
|---------|--------|---------|
| FPS (10 agentes) | 30+ | requestAnimationFrame counter |
| First render | < 1s | Performance API |
| Memory usage | < 100MB | Chrome DevTools |
| Asset load time | < 2s | Network tab |
| Animation smoothness | No jank | Visual QA |

## Migration to 3D (v2.0)

**Triggers**:
- User feedback: "Want 3D view"
- Marketing: 3D demo attracts Enterprise customers
- Competitor analysis: Others shipping 3D

**Implementation**:
```typescript
// Feature flag in config
const USE_3D_RENDERER =
  (userHasGPU() && userPreferences.enable3D) ||
  import.meta.env.VITE_FORCE_3D;

const renderer = USE_3D_RENDERER
  ? new WebGLRenderer(canvas)
  : new Canvas2DRenderer(canvas);

// Same code, different renderer
renderer.drawAgent(agent, position);
```

**3D Assets**:
- Blender models (low-poly < 1000 tris per object)
- GLTF format (compressão eficiente)
- Textured materials (PBR)

---

**Decisão Final**: Canvas 2D Isométrico para MVP, Three.js em v2.0
**Confiança**: Muito Alta (10/10)
**Risco**: Muito Baixo
**Trade-off**: Visual impact vs Development speed → Speed wins para MVP
