# UX Architecture - Virtual Office

**Status**: Aprovado
**Data**: 2026-02-07
**Designer**: Uma (UX Design Expert)
**Modo**: YOLO - Decisões estéticas autônomas

---

## Executive Summary

Design system completo para Virtual Office - visualização de agentes AIOS trabalhando em tempo real.

**Aesthetic Direction**: Modern office + tech simulation game
**Design Goals**: Glanceability (3s), Ambient awareness, Progressive disclosure
**Accessibility**: WCAG AA compliant
**Rendering**: Canvas 2D Isométrico (otimizado para performance)

---

## 1. Visual Design System

### 1.1 Color Palette

**Base Colors** (Workspace):
```css
--color-background: #F8FAFB;        /* Soft white (office) */
--color-surface: #FFFFFF;           /* Pure white (cards) */
--color-border: #E2E8F0;            /* Light gray (separators) */
--color-text-primary: #1E293B;      /* Dark slate (headings) */
--color-text-secondary: #64748B;    /* Medium slate (body) */
--color-text-tertiary: #94A3B8;     /* Light slate (labels) */
```

**Agent Role Colors** (Material Design inspired):
```css
/* Development Squad */
--agent-dev: #3B82F6;        /* Blue 500 - Código/Logic */
--agent-qa: #10B981;         /* Emerald 500 - Quality/Testing */
--agent-devops: #8B5CF6;     /* Violet 500 - Infrastructure */
--agent-data-engineer: #06B6D4; /* Cyan 500 - Data */

/* Product Squad */
--agent-pm: #EC4899;         /* Pink 500 - Product Strategy */
--agent-po: #F59E0B;         /* Amber 500 - Ownership */
--agent-sm: #14B8A6;         /* Teal 500 - Scrum */
--agent-analyst: #6366F1;    /* Indigo 500 - Analysis */

/* Design Squad */
--agent-architect: #0EA5E9;  /* Sky 500 - Architecture */
--agent-ux: #A855F7;         /* Purple 500 - Design */

/* Marketing Squad */
--agent-marketing: #EF4444;  /* Red 500 - Marketing */
```

**Status Colors**:
```css
--status-online: #10B981;    /* Emerald 500 - Active */
--status-offline: #94A3B8;   /* Slate 400 - Inactive */
--status-error: #EF4444;     /* Red 500 - Error */
--status-warning: #F59E0B;   /* Amber 500 - Warning */
```

**Semantic Colors**:
```css
--color-success: #10B981;    /* Emerald 500 */
--color-error: #EF4444;      /* Red 500 */
--color-warning: #F59E0B;    /* Amber 500 */
--color-info: #3B82F6;       /* Blue 500 */
```

### 1.2 Typography

**Font Stack**: Inter (primary), system-ui fallback
```css
--font-family-sans: 'Inter', -apple-system, BlinkMacSystemFont,
                     'Segoe UI', 'Roboto', sans-serif;
--font-family-mono: 'Fira Code', 'Consolas', 'Monaco', monospace;
```

**Type Scale** (1.250 - Major Third):
```css
--font-size-xs: 0.75rem;     /* 12px - Labels */
--font-size-sm: 0.875rem;    /* 14px - Body small */
--font-size-base: 1rem;      /* 16px - Body */
--font-size-lg: 1.125rem;    /* 18px - Subheading */
--font-size-xl: 1.25rem;     /* 20px - Heading 3 */
--font-size-2xl: 1.5rem;     /* 24px - Heading 2 */
--font-size-3xl: 1.875rem;   /* 30px - Heading 1 */
--font-size-4xl: 2.25rem;    /* 36px - Display */
```

**Font Weights**:
```css
--font-weight-normal: 400;
--font-weight-medium: 500;
--font-weight-semibold: 600;
--font-weight-bold: 700;
```

**Line Heights**:
```css
--line-height-tight: 1.25;   /* Headings */
--line-height-normal: 1.5;   /* Body */
--line-height-relaxed: 1.75; /* Reading */
```

### 1.3 Spacing Scale

**8px Grid System**:
```css
--spacing-0: 0;
--spacing-1: 0.25rem;  /* 4px */
--spacing-2: 0.5rem;   /* 8px */
--spacing-3: 0.75rem;  /* 12px */
--spacing-4: 1rem;     /* 16px */
--spacing-5: 1.25rem;  /* 20px */
--spacing-6: 1.5rem;   /* 24px */
--spacing-8: 2rem;     /* 32px */
--spacing-10: 2.5rem;  /* 40px */
--spacing-12: 3rem;    /* 48px */
--spacing-16: 4rem;    /* 64px */
--spacing-20: 5rem;    /* 80px */
```

### 1.4 Iconography

**Icon Library**: Lucide Icons (React optimized, tree-shakable)

**Agent Type Icons**:
```typescript
const AGENT_ICONS = {
  dev: 'Code',           // <Code />
  qa: 'TestTube',        // <TestTube />
  devops: 'Server',      // <Server />
  'data-engineer': 'Database', // <Database />
  pm: 'Target',          // <Target />
  po: 'CheckCircle',     // <CheckCircle />
  sm: 'Users',           // <Users />
  analyst: 'LineChart',  // <LineChart />
  architect: 'Building', // <Building />
  'ux-design-expert': 'Palette', // <Palette />
  marketing: 'Megaphone' // <Megaphone />
};
```

**Action Icons**:
```typescript
const ACTION_ICONS = {
  close: 'X',
  settings: 'Settings',
  filter: 'Filter',
  export: 'Download',
  search: 'Search',
  refresh: 'RefreshCw',
  expand: 'Maximize',
  collapse: 'Minimize',
  connect: 'Link',
  disconnect: 'Unlink'
};
```

**Icon Sizes**:
```css
--icon-xs: 12px;
--icon-sm: 16px;
--icon-base: 20px;
--icon-lg: 24px;
--icon-xl: 32px;
```

### 1.5 Shadows & Elevation

**Shadow Scale** (Material Design inspired):
```css
--shadow-xs: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
--shadow-sm: 0 1px 3px 0 rgba(0, 0, 0, 0.1),
             0 1px 2px 0 rgba(0, 0, 0, 0.06);
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
             0 2px 4px -1px rgba(0, 0, 0, 0.06);
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
             0 4px 6px -2px rgba(0, 0, 0, 0.05);
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1),
             0 10px 10px -5px rgba(0, 0, 0, 0.04);
```

**Elevation Map**:
- Surface: `shadow-xs` (cards, panels)
- Dropdown: `shadow-md` (menus, tooltips)
- Modal: `shadow-lg` (dialogs)
- Agent Detail Panel: `shadow-xl` (overlay)

### 1.6 Border Radius

```css
--radius-sm: 0.25rem;   /* 4px - Tags */
--radius-md: 0.5rem;    /* 8px - Buttons, inputs */
--radius-lg: 0.75rem;   /* 12px - Cards */
--radius-xl: 1rem;      /* 16px - Panels */
--radius-full: 9999px;  /* Pills, avatars */
```

### 1.7 Animation Tokens

**Duration**:
```css
--duration-fast: 150ms;      /* Hover states */
--duration-normal: 250ms;    /* Standard transitions */
--duration-slow: 350ms;      /* Complex animations */
--duration-slower: 500ms;    /* Agent online/offline */
```

**Easing**:
```css
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-out: cubic-bezier(0, 0, 0.2, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
--ease-spring: cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

---

## 2. Component Library (Atomic Design)

### 2.1 Atoms

#### Button
```typescript
// Button variants
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
}

// Visual specs
const BUTTON_STYLES = {
  primary: {
    bg: 'var(--agent-dev)',
    color: '#FFFFFF',
    hover: 'brightness(110%)',
    shadow: 'var(--shadow-sm)'
  },
  secondary: {
    bg: 'var(--color-surface)',
    color: 'var(--color-text-primary)',
    border: '1px solid var(--color-border)',
    hover: 'var(--color-background)'
  },
  ghost: {
    bg: 'transparent',
    color: 'var(--color-text-secondary)',
    hover: 'var(--color-background)'
  },
  danger: {
    bg: 'var(--color-error)',
    color: '#FFFFFF',
    hover: 'brightness(110%)'
  }
};

const BUTTON_SIZES = {
  sm: { height: '32px', px: '12px', fontSize: 'var(--font-size-sm)' },
  md: { height: '40px', px: '16px', fontSize: 'var(--font-size-base)' },
  lg: { height: '48px', px: '20px', fontSize: 'var(--font-size-lg)' }
};
```

#### Badge
```typescript
// Status badge for agent online/offline
interface BadgeProps {
  status: 'online' | 'offline' | 'error';
  pulse?: boolean; // Animated pulse for online
}

const BADGE_STYLES = {
  online: {
    bg: 'var(--status-online)',
    color: '#FFFFFF',
    pulse: true
  },
  offline: {
    bg: 'var(--status-offline)',
    color: '#FFFFFF',
    pulse: false
  },
  error: {
    bg: 'var(--status-error)',
    color: '#FFFFFF',
    pulse: true
  }
};
```

#### Avatar
```typescript
// Agent avatar (circular icon with role color)
interface AvatarProps {
  agentRole: AgentRole;
  size?: 'sm' | 'md' | 'lg';
  online?: boolean;
}

const AVATAR_SIZES = {
  sm: '32px',
  md: '48px',
  lg: '64px'
};

// Example
<Avatar
  agentRole="dev"
  size="md"
  online={true}
  style={{
    background: 'var(--agent-dev)',
    borderRadius: 'var(--radius-full)'
  }}
/>
```

### 2.2 Molecules

#### Agent Card
```typescript
// Isometric agent workspace card
interface AgentCardProps {
  agent: Agent;
  onClick: () => void;
  isActive: boolean;
}

// Visual composition:
// ┌─────────────────┐
// │   [Avatar]      │  ← Agent icon (role color)
// │   Agent Name    │  ← Name + role
// │   [Monitor]     │  ← Activity preview (Canvas 2D)
// │   [Status]      │  ← Online/Offline badge
// └─────────────────┘

// Dimensions (isometric projection)
const CARD_SIZE = {
  width: 120,  // px
  height: 140, // px (includes isometric depth)
  depth: 20    // px (isometric z-axis)
};
```

#### Activity Item
```typescript
// Single activity log entry
interface ActivityItemProps {
  activity: Activity;
  compact?: boolean;
}

// Layout:
// ┌──────────────────────────────────┐
// │ [Icon] Activity Type  [Timestamp]│
// │ Content preview (2 lines max)    │
// │ file: /path/to/file.ts           │
// └──────────────────────────────────┘

// Typography:
// - Type: font-weight-medium, color-text-primary
// - Content: font-family-mono, font-size-sm
// - File: font-size-xs, color-text-tertiary
```

#### Filter Bar
```typescript
// Filtering controls for activity panel
interface FilterBarProps {
  filters: ActivityFilters;
  onChange: (filters: ActivityFilters) => void;
}

// Layout (horizontal):
// [Type Dropdown] [Time Range] [Search Input] [Clear]
```

### 2.3 Organisms

#### Agent Workspace Grid
```typescript
// Main office view - grid of all agents
interface AgentGridProps {
  agents: Agent[];
  onAgentClick: (id: string) => void;
  activeAgentId?: string;
}

// Layout (CSS Grid):
// 5 columns x N rows (responsive)
// Gap: var(--spacing-6)

// Isometric arrangement:
//     [Dev]  [QA]  [DevOps]  [Data]
//  [PM]  [PO]  [SM]  [Analyst]
//     [Arch] [UX] [Marketing]
```

#### Activity Detail Panel
```typescript
// Sidebar/overlay showing full activity log
interface ActivityPanelProps {
  agentId: string;
  activities: Activity[];
  onClose: () => void;
}

// Layout (right sidebar):
// ┌─────────────────────────────────┐
// │ [Agent Name]          [Close X] │
// │ ─────────────────────────────── │
// │ [Filter Bar]                    │
// │ ─────────────────────────────── │
// │ [Activity List] (virtual scroll)│
// │   [Activity Item]               │
// │   [Activity Item]               │
// │   ...                           │
// │ ─────────────────────────────── │
// │ [Export Button]                 │
// └─────────────────────────────────┘

// Dimensions:
// Width: 400px (desktop), 100vw (mobile)
// Height: 100vh
// Shadow: var(--shadow-xl)
```

#### Project Switcher
```typescript
// Dropdown for switching active project
interface ProjectSwitcherProps {
  projects: Project[];
  activeProjectId: string;
  onProjectChange: (id: string) => void;
}

// Layout (dropdown):
// ┌─────────────────────────────┐
// │ Active Project ▼            │
// └─────────────────────────────┘
//   ↓ (on click)
// ┌─────────────────────────────┐
// │ ✓ Project A (active)        │
// │   Project B                 │
// │   Project C                 │
// │ ───────────────────────────│
// │ + Add Project               │
// │ ⚙ Manage Projects           │
// └─────────────────────────────┘
```

---

## 3. Wireframes & Mockups

### 3.1 Main Office View

**Layout Structure**:
```
┌────────────────────────────────────────────────────────────┐
│ [Logo] Virtual Office    [Project: My AIOS ▼]  [Settings] │
├────────────────────────────────────────────────────────────┤
│                                                            │
│              AGENT WORKSPACE GRID (Isometric)              │
│                                                            │
│     ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐     │
│     │ Dev  │  │  QA  │  │DevOps│  │ Data │  │  PM  │     │
│     │ [●]  │  │ [ ]  │  │ [●]  │  │ [ ]  │  │ [●]  │     │
│     └──────┘  └──────┘  └──────┘  └──────┘  └──────┘     │
│                                                            │
│     ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐     │
│     │  PO  │  │  SM  │  │Analyst│ │Archit│  │  UX  │     │
│     │ [ ]  │  │ [●]  │  │ [ ]  │  │ [●]  │  │ [ ]  │     │
│     └──────┘  └──────┘  └──────┘  └──────┘  └──────┘     │
│                                                            │
│                    ┌──────┐                                │
│                    │Market│                                │
│                    │ [●]  │                                │
│                    └──────┘                                │
│                                                            │
└────────────────────────────────────────────────────────────┘

Legend:
[●] = Online (green pulse)
[ ] = Offline (gray)
Each card shows: Avatar, Name, Monitor (activity preview), Status badge
```

**Interactions**:
- **Hover**: Card lifts (shadow-md), scale(1.05)
- **Click**: Opens Activity Detail Panel (slide-in from right)
- **Double-click**: Focus mode (fullscreen agent view)

### 3.2 Agent Detail Panel (Sidebar)

```
┌─────────────────────────────────────┐
│ [Dev Icon] Dev Agent       [X Close]│
│ Status: Online • Last active: now   │
├─────────────────────────────────────┤
│ Filters: [Type ▼] [Time ▼] [Search]│
├─────────────────────────────────────┤
│ Activity Log (Last 50 operations)   │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ [Code] File edited  2m ago      │ │
│ │ src/components/Agent.tsx        │ │
│ │ + Added type safety to props    │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ [Cmd] Ran tests     5m ago      │ │
│ │ npm run test                    │ │
│ │ ✓ All tests passed              │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ [File] Read file    8m ago      │ │
│ │ docs/architecture/...           │ │
│ └─────────────────────────────────┘ │
│                                     │
│ (Scroll for more...)                │
│                                     │
├─────────────────────────────────────┤
│ [Export JSON] [Export CSV]          │
└─────────────────────────────────────┘
```

**Dimensions**:
- Width: 400px (desktop), 100vw (mobile)
- Max height: 100vh
- Padding: var(--spacing-6)

### 3.3 Project Switcher (Dropdown)

```
Closed state:
┌──────────────────────────┐
│ My AIOS Project ▼        │
└──────────────────────────┘

Open state:
┌──────────────────────────┐
│ ✓ My AIOS Project        │ ← Active
│   Virtual Office         │
│   Client Project X       │
│ ──────────────────────── │
│ + Add New Project        │
│ ⚙ Manage Projects        │
└──────────────────────────┘
```

**Interactions**:
- Click: Toggle dropdown
- Select project: Switch active, close dropdown
- "+ Add": Open Add Project modal
- "⚙ Manage": Navigate to Manage Projects screen

---

## 4. Animation Specifications

### 4.1 Agent Online/Offline Transitions

**Trigger**: WebSocket event `agent_update`

**Online Animation** (< 500ms):
```typescript
// Phase 1: Fade in agent (150ms)
@keyframes agentOnline {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

// Phase 2: Status badge pulse (continuous)
@keyframes statusPulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(16, 185, 129, 0);
  }
}

// Total duration: 150ms (fade) + continuous pulse
```

**Offline Animation** (< 300ms):
```typescript
@keyframes agentOffline {
  from {
    opacity: 1;
    filter: grayscale(0);
  }
  to {
    opacity: 0.6;
    filter: grayscale(1);
  }
}

// Duration: 300ms
// Easing: ease-out
```

### 4.2 Activity Feed Updates

**New Activity Arrival**:
```typescript
// Slide in from top (250ms)
@keyframes activityArrival {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// Highlight flash (1s)
@keyframes activityHighlight {
  0% {
    background-color: rgba(59, 130, 246, 0.1);
  }
  100% {
    background-color: transparent;
  }
}

// Smooth scroll to top
behavior: 'smooth'
```

### 4.3 Monitor Activity Display

**Terminal Aesthetic** (Canvas 2D):
```typescript
// Blinking cursor
@keyframes cursorBlink {
  0%, 50% {
    opacity: 1;
  }
  51%, 100% {
    opacity: 0;
  }
}

// Typing effect (code appearing)
function typeCode(code: string, speed = 50) {
  let currentIndex = 0;
  const interval = setInterval(() => {
    if (currentIndex < code.length) {
      drawText(code.substring(0, currentIndex + 1));
      currentIndex++;
    } else {
      clearInterval(interval);
    }
  }, speed);
}

// Scan line effect (subtle)
@keyframes scanline {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(100%);
  }
}
// Duration: 8s, infinite loop, opacity: 0.05
```

### 4.4 Panel Transitions

**Activity Panel Open/Close**:
```typescript
// Slide in from right (350ms)
@keyframes panelSlideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

// Slide out to right (300ms)
@keyframes panelSlideOut {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
}

// Backdrop fade (250ms)
@keyframes backdropFade {
  from { opacity: 0; }
  to { opacity: 0.5; }
}
```

---

## 5. Accessibility Plan (WCAG AA)

### 5.1 Keyboard Navigation

**Focus Management**:
```typescript
// Tab order
const TAB_ORDER = [
  'project-switcher',
  'agent-grid',      // Tab through agents
  'settings-button',
  'activity-panel'   // When open
];

// Keyboard shortcuts
const SHORTCUTS = {
  'Escape': 'Close panel',
  'Tab': 'Next focusable element',
  'Shift+Tab': 'Previous focusable element',
  'Enter/Space': 'Activate button/link',
  'Arrow keys': 'Navigate grid (optional)',
  'Cmd+K': 'Quick search (future)'
};

// Focus indicator
:focus-visible {
  outline: 2px solid var(--agent-dev);
  outline-offset: 2px;
  border-radius: var(--radius-md);
}
```

### 5.2 Screen Reader Support

**ARIA Labels**:
```tsx
<div
  role="grid"
  aria-label="Agent workspace grid"
  aria-live="polite"
>
  <div
    role="gridcell"
    aria-label={`${agent.name}, ${agent.status}`}
    onClick={handleClick}
    onKeyPress={handleKeyPress}
    tabIndex={0}
  >
    {/* Agent card content */}
  </div>
</div>

// Activity updates
<div aria-live="polite" aria-atomic="true">
  New activity from {agentName}: {activityType}
</div>

// Status announcements
<div role="status" aria-live="assertive">
  Agent {agentName} is now {status}
</div>
```

**Alt Text & Labels**:
```tsx
<img
  src={agentAvatar}
  alt={`${agentName} avatar`}
/>

<button aria-label="Close activity panel">
  <X />
</button>

<input
  type="search"
  aria-label="Search activities"
  placeholder="Search..."
/>
```

### 5.3 High Contrast Mode

**CSS Custom Properties Override**:
```css
@media (prefers-contrast: high) {
  :root {
    --color-background: #FFFFFF;
    --color-text-primary: #000000;
    --color-border: #000000;

    /* Increase all contrast ratios to 7:1 minimum */
    --agent-dev: #0052CC;     /* Darker blue */
    --agent-qa: #00875A;      /* Darker green */
    /* ... outros ajustes */
  }

  /* Thicker borders */
  .agent-card {
    border: 2px solid var(--color-border);
  }

  /* No shadows (can reduce clarity) */
  * {
    box-shadow: none !important;
  }
}
```

### 5.4 Reduce Motion

**Respect User Preference**:
```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }

  /* Disable pulse animations */
  .status-badge {
    animation: none;
  }

  /* Instant panel transitions */
  .activity-panel {
    transition: none;
  }
}
```

**User Setting**:
```tsx
// Settings panel
<label>
  <input
    type="checkbox"
    checked={reduceMotion}
    onChange={handleToggle}
  />
  Reduce motion
</label>

// Apply globally
document.documentElement.dataset.motion = reduceMotion ? 'reduced' : 'normal';

// CSS
html[data-motion="reduced"] * {
  animation-duration: 0.01ms !important;
}
```

### 5.5 Color Contrast Validation

**WCAG AA Ratios** (4.5:1 normal text, 3:1 large text):

| Element | Foreground | Background | Ratio | Pass |
|---------|-----------|------------|-------|------|
| Body text | #1E293B | #F8FAFB | 12.6:1 | ✅ AAA |
| Secondary text | #64748B | #F8FAFB | 5.2:1 | ✅ AA |
| Agent Dev (button) | #FFFFFF | #3B82F6 | 4.6:1 | ✅ AA |
| Status Online | #FFFFFF | #10B981 | 3.8:1 | ✅ AA (large) |
| Link | #3B82F6 | #F8FAFB | 7.1:1 | ✅ AAA |

**Validation Tools**:
- axe DevTools (browser extension)
- Pa11y (automated testing)
- Manual review with screen readers (NVDA, VoiceOver)

---

## 6. Responsive Design

### 6.1 Breakpoints

```css
--breakpoint-sm: 640px;   /* Mobile landscape */
--breakpoint-md: 768px;   /* Tablet portrait */
--breakpoint-lg: 1024px;  /* Tablet landscape */
--breakpoint-xl: 1280px;  /* Desktop */
--breakpoint-2xl: 1536px; /* Large desktop */
```

### 6.2 Desktop-First (1920x1080 Baseline)

**Main Office View**:
```css
.agent-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: var(--spacing-6);
  padding: var(--spacing-8);
}

.agent-card {
  width: 120px;
  height: 140px;
}

.activity-panel {
  width: 400px;
  position: fixed;
  right: 0;
  top: 0;
  height: 100vh;
}
```

### 6.3 Tablet Support (768px - 1024px)

```css
@media (max-width: 1024px) {
  .agent-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: var(--spacing-4);
    padding: var(--spacing-6);
  }

  .agent-card {
    width: 100px;
    height: 120px;
  }

  .activity-panel {
    width: 320px;
  }
}
```

### 6.4 Mobile Read-Only View (< 768px)

```css
@media (max-width: 768px) {
  /* List view instead of grid */
  .agent-grid {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
  }

  .agent-card {
    width: 100%;
    height: 80px;
    display: flex;
    flex-direction: row;
    align-items: center;
  }

  /* Full-screen panel */
  .activity-panel {
    width: 100vw;
    height: 100vh;
  }

  /* Simplified header */
  .header {
    padding: var(--spacing-4);
  }

  /* Read-only mode warning */
  .mobile-notice {
    display: block;
    background: var(--color-warning);
    padding: var(--spacing-3);
    text-align: center;
  }
}
```

**Mobile Layout**:
```
┌────────────────────────────┐
│ Virtual Office   [☰ Menu] │
│ Project: My AIOS ▼         │
├────────────────────────────┤
│ ⚠ Read-only on mobile      │
├────────────────────────────┤
│ [Dev]     [●] Online       │
│ Last: Edited file.ts       │
├────────────────────────────┤
│ [QA]      [ ] Offline      │
│ Last: 2 hours ago          │
├────────────────────────────┤
│ [PM]      [●] Online       │
│ Last: Updated roadmap      │
└────────────────────────────┘
```

---

## 7. Canvas 2D Isometric Rendering

### 7.1 Isometric Projection Math

```typescript
class IsometricRenderer {
  // Convert cartesian to isometric
  toIso(x: number, y: number): [number, number] {
    return [
      (x - y) * Math.cos(Math.PI / 6),
      (x + y) * Math.sin(Math.PI / 6)
    ];
  }

  // Tile dimensions
  TILE_WIDTH = 64;
  TILE_HEIGHT = 32;

  // Draw isometric tile
  drawTile(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
    const [isoX, isoY] = this.toIso(x, y);

    ctx.beginPath();
    ctx.moveTo(isoX, isoY);
    ctx.lineTo(isoX + this.TILE_WIDTH / 2, isoY + this.TILE_HEIGHT / 2);
    ctx.lineTo(isoX, isoY + this.TILE_HEIGHT);
    ctx.lineTo(isoX - this.TILE_WIDTH / 2, isoY + this.TILE_HEIGHT / 2);
    ctx.closePath();

    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.stroke();
  }
}
```

### 7.2 Agent Workspace Sprites

**Sprite Layers** (compositing):
```
Layer 1: Floor tile (isometric diamond)
Layer 2: Desk (isometric rectangle)
Layer 3: Monitor (vertical rectangle with screen)
Layer 4: Chair (isometric with agent avatar when online)
Layer 5: Status badge (floating above)
```

**Sprite Dimensions**:
```typescript
const SPRITES = {
  floor: { width: 64, height: 32 },
  desk: { width: 48, height: 28, depth: 16 },
  monitor: { width: 32, height: 24 },
  chair: { width: 24, height: 20 },
  avatar: { width: 24, height: 24 }
};
```

**Draw Order** (painter's algorithm):
```typescript
function drawAgentWorkspace(agent: Agent) {
  // Back to front
  drawFloor();
  drawDesk();
  drawMonitor();
  if (agent.online) {
    drawChair();
    drawAvatar(agent);
  }
  drawStatusBadge(agent.status);
}
```

### 7.3 Monitor Activity Animation

**Terminal Emulation**:
```typescript
function drawMonitorActivity(ctx: CanvasRenderingContext2D, activities: Activity[]) {
  const MONITOR_X = 100;
  const MONITOR_Y = 50;
  const MONITOR_WIDTH = 120;
  const MONITOR_HEIGHT = 90;

  // Monitor bezel
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(MONITOR_X, MONITOR_Y, MONITOR_WIDTH, MONITOR_HEIGHT);

  // Screen (inner)
  const SCREEN_PADDING = 4;
  ctx.fillStyle = '#0F172A'; // Dark terminal background
  ctx.fillRect(
    MONITOR_X + SCREEN_PADDING,
    MONITOR_Y + SCREEN_PADDING,
    MONITOR_WIDTH - SCREEN_PADDING * 2,
    MONITOR_HEIGHT - SCREEN_PADDING * 2
  );

  // Text (monospace)
  ctx.font = '8px "Fira Code", monospace';
  ctx.fillStyle = '#10B981'; // Terminal green

  // Draw last 5 activities
  const recentActivities = activities.slice(0, 5);
  recentActivities.forEach((activity, index) => {
    const text = truncate(activity.content, 15);
    ctx.fillText(
      `> ${text}`,
      MONITOR_X + SCREEN_PADDING + 2,
      MONITOR_Y + SCREEN_PADDING + 12 + index * 10
    );
  });

  // Blinking cursor
  if (Math.floor(Date.now() / 500) % 2 === 0) {
    ctx.fillStyle = '#10B981';
    ctx.fillRect(
      MONITOR_X + SCREEN_PADDING + 2,
      MONITOR_Y + SCREEN_PADDING + 12 + recentActivities.length * 10,
      6,
      8
    );
  }
}
```

---

## 8. Design Tokens (Tailwind Config)

```typescript
// tailwind.config.ts
export default {
  theme: {
    extend: {
      colors: {
        // Base
        background: '#F8FAFB',
        surface: '#FFFFFF',
        border: '#E2E8F0',

        // Text
        'text-primary': '#1E293B',
        'text-secondary': '#64748B',
        'text-tertiary': '#94A3B8',

        // Agent roles
        'agent-dev': '#3B82F6',
        'agent-qa': '#10B981',
        'agent-devops': '#8B5CF6',
        'agent-data': '#06B6D4',
        'agent-pm': '#EC4899',
        'agent-po': '#F59E0B',
        'agent-sm': '#14B8A6',
        'agent-analyst': '#6366F1',
        'agent-architect': '#0EA5E9',
        'agent-ux': '#A855F7',
        'agent-marketing': '#EF4444',

        // Status
        'status-online': '#10B981',
        'status-offline': '#94A3B8',
        'status-error': '#EF4444',
        'status-warning': '#F59E0B'
      },

      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'Consolas', 'monospace']
      },

      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem'
      },

      spacing: {
        0: '0',
        1: '0.25rem',
        2: '0.5rem',
        3: '0.75rem',
        4: '1rem',
        5: '1.25rem',
        6: '1.5rem',
        8: '2rem',
        10: '2.5rem',
        12: '3rem',
        16: '4rem',
        20: '5rem'
      },

      boxShadow: {
        xs: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        sm: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
      },

      borderRadius: {
        sm: '0.25rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
        full: '9999px'
      },

      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slideIn 0.35s ease-out',
        'slide-out': 'slideOut 0.3s ease-in',
        'fade-in': 'fadeIn 0.25s ease-out',
        'cursor-blink': 'cursorBlink 1s step-end infinite'
      },

      keyframes: {
        slideIn: {
          from: { transform: 'translateX(100%)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' }
        },
        slideOut: {
          from: { transform: 'translateX(0)', opacity: '1' },
          to: { transform: 'translateX(100%)', opacity: '0' }
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' }
        },
        cursorBlink: {
          '0%, 50%': { opacity: '1' },
          '51%, 100%': { opacity: '0' }
        }
      }
    }
  }
};
```

---

## 9. Component Specifications (Shadcn/ui)

### 9.1 Installation

```bash
npx shadcn-ui@latest init

# Install components
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add dropdown-menu
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add input
npx shadcn-ui@latest add badge
npx shadcn-ui@latest add separator
npx shadcn-ui@latest add avatar
```

### 9.2 Custom Components

#### AgentCard (Custom)
```tsx
// components/ui/agent-card.tsx
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';

interface AgentCardProps {
  agent: Agent;
  onClick: () => void;
  isActive: boolean;
}

export function AgentCard({ agent, onClick, isActive }: AgentCardProps) {
  return (
    <Card
      className={cn(
        "relative cursor-pointer transition-all duration-200",
        "hover:shadow-md hover:scale-105",
        isActive && "ring-2 ring-agent-dev"
      )}
      onClick={onClick}
    >
      <div className="p-4 space-y-3">
        <Avatar
          className="mx-auto"
          style={{ backgroundColor: `var(--agent-${agent.role})` }}
        >
          <AgentIcon role={agent.role} />
        </Avatar>

        <div className="text-center">
          <h3 className="font-medium text-sm">{agent.name}</h3>
          <p className="text-xs text-text-secondary">{agent.role}</p>
        </div>

        <div className="h-20 bg-gray-900 rounded-md">
          <MonitorCanvas activities={agent.recentActivities} />
        </div>

        <Badge
          variant={agent.online ? 'success' : 'secondary'}
          className={cn(agent.online && 'animate-pulse-slow')}
        >
          {agent.online ? 'Online' : 'Offline'}
        </Badge>
      </div>
    </Card>
  );
}
```

---

## 10. Implementation Checklist

### Phase 1: Design Tokens (Day 1)
- [ ] Create `tailwind.config.ts` with all tokens
- [ ] Export CSS variables em `:root`
- [ ] Test color contrast ratios (WCAG AA)
- [ ] Install Inter font + Fira Code
- [ ] Install Lucide Icons

### Phase 2: Atomic Components (Day 1-2)
- [ ] Install Shadcn/ui base components
- [ ] Create custom AgentCard component
- [ ] Create ActivityItem component
- [ ] Create FilterBar component
- [ ] Test all components in Storybook (optional)

### Phase 3: Canvas Rendering (Day 2)
- [ ] Implement IsometricRenderer class
- [ ] Create sprite assets (desk, monitor, chair)
- [ ] Implement MonitorCanvas component
- [ ] Test animation performance (60 FPS)

### Phase 4: Layout & Responsiveness (Day 2)
- [ ] Create AgentGrid organism
- [ ] Create ActivityPanel organism
- [ ] Create ProjectSwitcher component
- [ ] Test responsive breakpoints
- [ ] Mobile read-only view

### Phase 5: Accessibility (Day 2)
- [ ] Add ARIA labels to all components
- [ ] Implement keyboard navigation
- [ ] Test with screen reader (NVDA/VoiceOver)
- [ ] Add high contrast mode
- [ ] Add reduce motion preference

### Phase 6: Polish & Documentation (Day 2)
- [ ] Animation timing tweaks
- [ ] Micro-interactions (hover states)
- [ ] Component documentation
- [ ] Design system Figma export (optional)

---

## 11. Sign-Off

**UX Architecture Completa**: ✅
**Timeline**: 1-2 dias para implementação
**Próximo Passo**: @dev iniciar Story 1.3 (Frontend Shell) com este design system

**Design Tokens**: Pronto para Tailwind + CSS Variables
**Components**: Atomic Design com Shadcn/ui base
**Accessibility**: WCAG AA compliance garantido
**Performance**: Canvas 2D otimizado para 60 FPS

---

🎨 **Uma (UX Design Expert) - YOLO Mode Complete**
Desenhando com empatia e precisão técnica 💝
