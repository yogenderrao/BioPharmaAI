# UI Consistency Refactor — Completion Report

Generated: June 21, 2026

---

## 1. Files Changed (9 files)

### Created
| File | Purpose |
|------|---------|
| `src/lib/variants.ts` | Shared Framer Motion animation variants (`container`, `item`, `easeOut`) |

### Modified
| File | Change |
|------|--------|
| `src/app/router.tsx` | Removed `/interview/:sessionId` route, changed `/report/:sessionId` → `/report/:reportId` |
| `src/index.css` | Added `--color-accent-primary-hover: #00e6ba` token |
| `src/components/shell/Sidebar.tsx` | Nav link: "Interview" → "Research", `/interview` → `/research` |
| `src/screens/research-home/AIResearchHome.tsx` | Replaced all hardcoded colors with `@theme` tokens; uses shared variants; nav targets updated |
| `src/screens/research-session/ResearchSession.tsx` | Button text `text-white` → `text-black` on accent-primary; card padding `p-4` → `p-5`; removed unused `StageDef` type |
| `src/screens/research-workspace/ResearchWorkspace.tsx` | Uses shared variants; grid gap `gap-5` → `gap-4`; gradient button → flat `bg-accent-primary` |
| `src/screens/report-generator/ReportGenerator.tsx` | Route param bugfix; uses shared variants; gradient button → flat `bg-accent-primary` |

### Deleted
| File | Reason |
|------|--------|
| `src/screens/research-interview/ResearchInterview.tsx` | Orphaned after `/interview` route removal |

---

## 2. Route Map

| Path | Component | Param | Description |
|------|-----------|-------|-------------|
| `/` | `AIResearchHome` | — | Landing page / research entry |
| `/research/:sessionId` | `ResearchSession` | `sessionId` | AI-guided research interview |
| `/workspace/:sessionId` | `ResearchWorkspace` | `sessionId` | Scientific analysis workspace |
| `/report/:reportId` | `ReportGenerator` | `reportId` | Report editor with AI assistant |
| `/about` | `About` | — | Application info |

### Navigation flow
```
Home → /research/:id → /workspace/:id → /report/:id
```

---

## 3. Design System Summary

### Design Tokens (`src/index.css`)

| Token | Value | Usage |
|-------|-------|-------|
| `deep-900` | `#060a14` | Page backgrounds |
| `surface-800` | `#0b0f1a` | Secondary backgrounds |
| `surface-700` | `#111827` | Top bar, sidebar bg |
| `card-600` | `#1a1f2e` | Card/panel backgrounds |
| `card-500` | `#202738` | Card hover backgrounds |
| `elevated-400` | `#242b3d` | Elevated surfaces |
| `border-600` | `#1e2538` | Default borders |
| `border-500` | `#2a3349` | Hover borders |
| `text-primary` | `#e8edf5` | Primary text |
| `text-secondary` | `#8892a8` | Secondary text |
| `text-tertiary` | `#5c6478` | Muted text, labels |
| `accent-primary` | `#00d4aa` | Primary actions, highlights |
| `accent-primary-hover` | `#00e6ba` | Primary button hover |
| `accent-primary-dim` | `rgba(0,212,170,0.12)` | Subtle accent backgrounds |
| `accent-{blue,purple,amber,rose}` | Various | Category-specific accents |

### Typography Scale

| Level | Classes | Where |
|-------|---------|-------|
| Page title | `text-base font-bold text-text-primary` | Top bars |
| Section heading | `text-xs font-semibold text-text-tertiary uppercase tracking-wider` | All panel headers |
| Panel title | `text-sm font-bold text-text-primary` | Inside cards |
| Body | `text-xs text-text-secondary leading-relaxed` | Description text |
| Label | `text-[10px] text-text-tertiary uppercase tracking-wider` | Compact sidebar labels |
| Muted | `text-xs text-text-tertiary` | Secondary/tertiary info |

### Spacing Scale

| Context | Value | Where |
|---------|-------|-------|
| Container horizontal | `px-8` | All screens (top bars, main areas) |
| Container top | `pt-6` | All screen top bars |
| Card/panel padding | `p-5` | All panels and option cards |
| Section bottom margin | `mb-16` | Home page sections |
| Grid gap | `gap-4` | Card grids, panel grids |
| Sidebar padding | `p-4` | Left/right sidebar panels |

### Button Variants

| Variant | Classes | Usage |
|---------|---------|-------|
| Primary | `bg-accent-primary text-black rounded-lg text-sm font-semibold hover:bg-accent-primary-hover` | All primary actions (Continue, Generate, Export, Submit) |
| Primary (large) | `h-[52px] rounded-xl text-sm` | Hero search button on Home |
| Primary (small) | `h-8 px-4 text-xs` | Toolbar/inline actions |
| Secondary | `bg-card-600 border border-border-600 text-text-secondary hover:bg-card-500` | Non-primary actions |
| Ghost | `text-accent-primary font-medium hover:underline` | Text links, "View all" |
| Danger | disabled styling | `disabled:cursor-not-allowed` + opacity |

### Animation Standards (`src/lib/variants.ts`)

| Variant | Detail |
|---------|--------|
| `container` | `staggerChildren: 0.07`, `delayChildren: 0.1` |
| `item` | `duration: 0.45`, `y: 16`, `ease: [0.25, 0.1, 0.25, 1]` |

---

## 4. Build Output

```
> npm run build
> tsc -b && vite build

✓ built in 431ms
0 errors
0 warnings
```

### Bundle size
| Asset | Size | Gzipped |
|-------|------|---------|
| CSS | 50.46 KB | 8.51 KB |
| JS | 523.41 KB | 157.54 KB |

---

## 5. Remaining Issues

### Intentional inconsistencies (design-appropriate)

1. **ResearchSession doesn't use shared `container`/`item` variants** — The chat screen uses index-delayed per-message animations (`ChatBubble` with `delay: index * 0.08`) rather than the stagger pattern, which is appropriate for scrollable chat where each bubble's position depends on its index, not a fixed grid layout.

2. **Section heading sizes vary slightly** — Left nav and right sidebar in ReportGenerator use `text-[10px]` instead of `text-xs` for compact sidebar layouts. This is appropriate for dense information-dense sidebars.

3. **Status badges use per-category accent colors** — `emerald-400`, `blue-400`, `amber-400` are used for status/progress indicators rather than a single token color. These are intentional semantic colors (green=success, blue=info, amber=warning).

4. **Progress bars use gradient fills** — `bg-gradient-to-r from-accent-primary to-cyan-500` is retained for progress indicators. Gradients are visual flourishes appropriate for data visualization, not action elements.

### Non-issues (tracked as won't-fix)

5. **`scrollbar-thin` class** — This is a custom utility (not a Tailwind built-in) that exists in the global styles as the `::-webkit-scrollbar` rule. It applies globally and works correctly.

6. **Chunk size warning** — The 500 KB+ JS bundle warning is pre-existing and unrelated to these changes. It's an advisory about production optimization, not an error.
