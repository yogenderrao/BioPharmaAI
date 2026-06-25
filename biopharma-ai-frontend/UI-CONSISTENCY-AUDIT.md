# BioPharmaAI Frontend — UI Consistency Audit

Generated: June 21, 2026
Files audited: AIResearchHome, ResearchSession, ResearchWorkspace, ReportGenerator, + supporting components

---

## 1. Spacing Scale

### Container padding (top/left-right)

| Screen | Horizontal | Top | Notes |
|--------|-----------|-----|-------|
| AIResearchHome | `px-6` | `pt-[72px]` | Custom 72px value, no token |
| ResearchSession | `px-8` | `pt-6` | Top bar only |
| ResearchWorkspace | `px-8` | `pt-6` | Top bar only |
| ReportGenerator | `px-8` | `pt-5` | Top bar uses `pt-5` (differs from Session/Workspace `pt-6`) |

**Issue:** AIResearchHome `px-6` vs others `px-8`. ReportGenerator `pt-5` vs Session/Workspace `pt-6`.

### Card/panel padding

| Screen | Section | Value |
|--------|---------|-------|
| AIResearchHome | Suggestion cards | `p-5` |
| AIResearchHome | Project cards | `p-4` |
| ResearchSession | Option cards | `p-4` |
| ResearchSession | Context sidebar | `p-6` |
| ResearchWorkspace | All panels | `p-5` |
| ReportGenerator | Sidebar sub-panels | `p-3` |
| ReportGenerator | Left nav | `p-4` |

**Issues:**
- Home uses `p-5` for suggestion cards, `p-4` for project cards — inconsistent within same screen
- Session uses `p-4` for option cards, Workspace uses `p-5` for panels
- Report sidebar sub-panels use `p-3` — tighter than all other cards

### Grid/stack gaps

| Screen | Layout gap |
|--------|-----------|
| AIResearchHome | `gap-3` (question grid) |
| ResearchSession | `gap-3` (option grids) |
| ResearchWorkspace | `gap-5` (panel grid) |
| ReportGenerator | `gap-3` (sidebar sections) |

**Issue:** Workspace uses `gap-5` while all others use `gap-3`.

---

## 2. Typography Hierarchy

### Section heading style

| Screen | Class | Token usage |
|--------|-------|-------------|
| AIResearchHome | `text-[13px] font-semibold uppercase tracking-[0.12em] text-gray-500` | ❌ No tokens |
| ResearchSession | `text-xs font-semibold text-text-tertiary uppercase tracking-wider` | ✅ Tokens |
| ResearchWorkspace | `text-xs font-semibold text-text-tertiary uppercase tracking-wider` | ✅ Tokens |
| ReportGenerator | `text-[10px] font-semibold text-text-tertiary uppercase tracking-wider` | ✅ Tokens |

**Issues:**
- **CRITICAL:** AIResearchHome uses `text-gray-500` instead of `text-text-tertiary` — hardcoded color
- Home uses `tracking-[0.12em]` custom instead of `tracking-wider`
- Home uses `text-[13px]` instead of `text-xs` (12px)
- Session/Workspace use `text-xs`, Report uses `text-[10px]` — 3 different sizes

### Body/description text

| Screen | Class | Token usage |
|--------|-------|-------------|
| AIResearchHome | `text-xs text-gray-500 leading-relaxed` | ❌ No tokens |
| ResearchSession | `text-xs text-text-tertiary leading-relaxed` | ✅ |
| ResearchWorkspace | `text-xs text-text-secondary leading-relaxed` | ✅ |
| ReportGenerator | `text-[10px] text-text-tertiary` | ✅ |

**Issues:**
- Home uses `text-gray-500` instead of `text-text-tertiary`
- ResearchWorkspace uses `text-text-secondary` vs Session `text-text-tertiary` — different hierarchy levels

### Panel titles within cards

| Screen | Pattern |
|--------|---------|
| AIResearchHome | `text-sm font-semibold` + per-card accent color |
| ResearchSession | `text-sm font-bold text-text-primary` |
| ResearchWorkspace | `text-sm font-bold text-text-primary` or `text-sm font-semibold text-text-primary` |
| ReportGenerator | `text-[11px] font-semibold text-text-primary` (sidebar) / `text-sm font-bold` (editor) |

**Issue:** Report sidebar uses `text-[11px]` vs `text-sm` in other screens.

---

## 3. Color Usage

### Token adoption

| Screen | Uses `@theme` tokens? | Uses direct colors? |
|--------|----------------------|-------------------|
| AIResearchHome | ❌ | ✅ `text-gray-500`, `text-white/80`, `border-white/[0.06]`, `bg-white/[0.02]`, `bg-emerald-500` |
| ResearchSession | ✅ | Minor exceptions |
| ResearchWorkspace | ✅ | Minor exceptions (`text-blue-400`, `text-purple-400` etc.) |
| ReportGenerator | ✅ | Minor exceptions (`text-emerald-400`, `text-amber-400`) |

**CRITICAL:** AIResearchHome does not use the design token system at all. It uses opacity-on-white values (`border-white/[0.06]`, `bg-white/[0.02]`, `text-white/80`). All other screens use the token system (`bg-card-600`, `border-border-600`, `text-text-primary`). This means:
- Home cannot be themed by changing token values
- Home's background colors may not respond to token changes
- Visual cohesion breaks when screens transition (dark levels differ)

### Color name mismatch

Home uses `bg-emerald-500`, `text-emerald-400`, `border-emerald-500/20` — these reference the Tailwind emerald palette.
The token `accent-primary` is defined as `#00d4aa` (teal/emerald hybrid), which is **not** the same as `emerald-500` (#10b981).

### Accent color usage

| Screen | Primary button color |
|--------|---------------------|
| AIResearchHome | `bg-emerald-500` |
| ResearchSession | `bg-accent-primary` |
| ResearchWorkspace | `bg-gradient-to-r from-accent-primary to-cyan-600` |
| ReportGenerator | `bg-gradient-to-r from-accent-primary to-cyan-600` |

**Issues:** Home uses flat emerald; Workspace/Report use gradient. Session uses flat accent-primary (no gradient, no emerald).

### Status/score colors

- All screens consistently use: emerald for positive, blue for structural, amber for warning, purple for druggability — minor variations in opacity levels

---

## 4. Button Styles

### Primary action buttons

| Screen | Style | Size | Text color | Radius |
|--------|-------|------|------------|--------|
| AIResearchHome | `bg-emerald-500` | `h-[52px]` | `text-black` | `rounded-xl` |
| ResearchSession | `bg-accent-primary` | `px-6 py-2.5` | `text-white` | `rounded-lg` |
| ResearchWorkspace | `bg-gradient-to-r from-accent-primary to-cyan-600` | `h-8 px-4` | `text-black` | `rounded-lg` |
| ReportGenerator | `bg-gradient-to-r from-accent-primary to-cyan-600` | `h-8 px-3` | `text-black` | `rounded-lg` |

**Issues:**
- **4 different sizes:** 52px (Home) → ~40px computed (Session) → 32px (Workspace/Report)
- **Radius mismatch:** Home uses `rounded-xl` (12px), Session/Workspace/Report use `rounded-lg` (8px)
- **Color mismatch:** Home/Session use flat fill, Workspace/Report use gradient
- **Text color mismatch:** Session uses `text-white`, others use `text-black`
- **Font size:** Session uses `text-sm`, Workspace/Report use `text-xs`

### Secondary/ghost buttons

| Screen | Style |
|--------|-------|
| AIResearchHome | Underlined text link pattern (`text-emerald-400 hover:text-emerald-300`) |
| ResearchSession | `bg-card-600 border border-border-600 rounded-lg` |
| ResearchWorkspace | `text-[11px] text-accent-primary font-medium hover:underline` (text links) |
| ReportGenerator | `bg-card-600 border border-border-600 text-text-secondary hover:bg-card-500` |

**Issue:** No consistent secondary button pattern — three different approaches.

---

## 5. Card Styles

### Panel/card borders

| Screen | Border style |
|--------|-------------|
| AIResearchHome | `border-white/[0.06]` |
| ResearchSession | `border-border-600` |
| ResearchWorkspace | `border-border-600` |
| ReportGenerator | `border-border-600` |

**Issue:** Home uses white opacity borders, others use the `border-border-600` token. Different visual appearance.

### Card hover effects

| Screen | Hover style |
|--------|-------------|
| AIResearchHome | `hover:border-emerald-500/20 hover:bg-emerald-500/[0.03]` |
| ResearchSession | `hover:bg-card-500 hover:border-accent-primary/40` |
| ResearchWorkspace | `hover:border-border-500 hover:bg-card-500` |
| ReportGenerator | `hover:border-accent-primary/30 hover:bg-card-600` |

### Status badges

| Screen | Pattern |
|--------|---------|
| AIResearchHome | `rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-*-500/10 text-*-400` |
| ResearchWorkspace | `rounded-full px-2.5 py-0.5 text-[10px] font-medium border border-*-500/30 bg-*-500/10 text-*-400` — adds border |
| ReportGenerator | `px-1.5 py-0.5 rounded text-[9px] border font-medium` — smaller, compact |

**Issue:** Badges in Workspace have borders, Home does not. Font sizes differ (11px vs 10px vs 9px).

---

## 6. Animation Timing

### Stagger animation pattern comparison

| Screen | Variant names | Stagger delay | Item duration | Easing |
|--------|--------------|---------------|---------------|--------|
| AIResearchHome | `container` / `item` / `cardItem` | 0.1s | 0.4–0.5s | `[0.25,0.1,0.25,1]` |
| ResearchSession | N/A (inline per-element) | 0.08s (on `ChatBubble`) | 0.35s | `[0.25,0.1,0.25,1]` |
| ResearchWorkspace | `container` / `panelItem` | 0.06s | 0.5s | `[0.25,0.1,0.25,1]` |
| ReportGenerator | `container` / `item` | 0.05s | 0.4s | `[0.25,0.1,0.25,1]` |

**Issues:**
- Stagger delays vary: 0.1 → 0.08 → 0.06 → 0.05 — no standard
- AIResearchHome uses multiple variant sets (`item` + `cardItem`), others use one
- ResearchSession doesn't use named variants — uses inline motion props
- Workspace `panelItem` y=24px, Report `item` y=12px, Home `item` y=20px — inconsistent initial offsets

### Progress bar animation duration

| Screen | Duration |
|--------|----------|
| ResearchSession | 0.6s |
| ResearchWorkspace | 0.8s (panels), 1.0s (score circle) |
| ReportGenerator | 0.8s |

### Common issues
- Easing function is consistent (`[0.25, 0.1, 0.25, 1]`) across all screens ✅
- `AnimatePresence` usage: Session uses `mode="popLayout"`, Report uses `mode="wait"`

---

## 7. Accessibility

### Strengths (consistent across all screens)
- `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary` on all interactive elements
- `aria-label` on icon-only buttons
- `aria-hidden="true"` on decorative icons

### Issues

| Issue | Screens affected | Severity |
|-------|-----------------|----------|
| Home uses `text-gray-500` (no token) — lower contrast than `text-text-tertiary` | AIResearchHome | Medium |
| `role="button"` on `<div>` elements without explicit `Enter` key handler for ranking items | ResearchWorkspace | Low — works via tabIndex+click but no keyboard Enter handler | 
| ResearchSession `AnimatePresence mode="popLayout"` removes DOM elements immediately — can cause focus loss | ResearchSession | Medium |
| Home capability cards use `<motion.div>` not `<motion.button>` — not keyboard accessible | AIResearchHome | Medium |
| Home recent projects use `<motion.div>` with `role="button" + tabIndex` but rely on `handleQuestionClick` which navigates — keyboard works | AIResearchHome | Low |
| Report `aria-current` uses `'true'` string instead of boolean or `"page"` | ReportGenerator | Low |
| `role="form"` on `<form>` is redundant (native) | ResearchSession | Low |
| ResearchWorkspace `role="list"` on tag container uses inline spans with `role="listitem"` — `role="listitem"` needs to be inside `role="list"` container | ResearchWorkspace | Low |

### Missing `role` attributes
- AIResearchHome section headings are `<h2>` without explicit `aria-labelledby` on sections
- Report sidebar uses `<nav>` with `aria-label` ✅ — good
- Session doesn't have `aria-live="polite"` on chat message area for screen reader announcements

---

## 8. Responsive Layout

### Breakpoint usage

| Screen | Breakpoints used | Notes |
|--------|-----------------|-------|
| AIResearchHome | `sm`, `lg`, `xl` | `sm:grid-cols-2`, `lg:grid-cols-4`, `xl:grid-cols-5` |
| ResearchSession | `sm`, `lg` | Right sidebar `hidden lg:flex`, progress labels `hidden sm:inline` |
| ResearchWorkspace | `lg` | Grid `lg:grid-cols-2`, padding `lg:p-8` |
| ReportGenerator | `md`, `xl` | Left nav `hidden md:flex`, right sidebar `hidden xl:flex` |

**Issues:**
- Report uses `md` for left nav (hides below 768px), `xl` for right sidebar (hides below 1280px) — at `md`-`lg` sizes (768-1280px), editors can feel empty without any panel visible
- Session uses `lg` for right sidebar, Workspace uses `lg` for grid columns — inconsistent with Report's `xl`
- No screen defines a `2xl` or larger layout

### Content area height
- AIResearchHome uses `min-h-full` with inner padding — works
- ResearchSession uses `h-full flex flex-col` with `flex-1` — fills viewport
- ResearchWorkspace uses `h-full flex flex-col` — fills viewport
- ReportGenerator uses `h-full flex flex-col` — fills viewport

**Issue:** AIResearchHome uses `min-h-full` approach, while all other screens use `h-full`. The Home screen scrolls the whole page, while others use flex-based viewport filling.

---

## 9. Route Naming

### Current routes

| Route | Component | Param name in code |
|-------|-----------|-------------------|
| `/` | AIResearchHome | — |
| `/interview/:sessionId` | ResearchInterview | `sessionId` (unused) |
| `/research/:sessionId` | ResearchSession | `sessionId` |
| `/workspace/:sessionId` | ResearchWorkspace | `sessionId` |
| `/report/:sessionId` | ReportGenerator | `reportId` |
| `/about` | About | — |

### Issues
- **`/report/:sessionId` parameter inconsistency:** Route param is `sessionId` but component extracts as `reportId`. Router path is `report/:sessionId`, but the component does `useParams<{ reportId: string }>()` — this retrieves `params.reportId` which is **undefined** because the route param is named `sessionId`. The correct param would be `useParams<{ sessionId: string }>()`. **This is a bug.**
- **`/interview` vs `/research` ambiguity:** Two separate routes exist for the same core feature — the old `ResearchInterview` at `/interview/:sessionId` and the new `ResearchSession` at `/research/:sessionId`. The Home screen navigates to `/interview/:sessionId` on "Start Research", but the new conversational flow navigates to `/workspace/:sessionId` after the session. The `/research` route is not linked from the sidebar or Home screen.
- **Sidebar has no `/research` entry:** Navigation links offer `/interview`, `/workspace`, `/report`, but not `/research`. The `/research` route is effectively orphaned.

### Navigation flow disconnect
- Home "Start Research" → `/interview/:sessionId` (old screen)
- Home question cards → `/interview/:sessionId` (old screen)
- ResearchSession "Generate Workspace" → `/workspace/:sessionId`
- No path leads to `/research/:sessionId` unless typed directly

---

## 10. Unused Imports

| File | Import | Status |
|------|--------|--------|
| `ResearchInterview.tsx:1` | `useParams` | **Unused** — called but result not assigned (`useParams<{ sessionId: string }>()` with no destructuring) |
| `ResearchWorkspace.tsx:1` | `useParams` | ✅ Used |
| `ResearchWorkspace.tsx:4` | `useEffect` | ✅ Used |
| All other files | All imports | ✅ Used |

---

## 11. TypeScript Warnings

**Current build status:** `npm run build` passes with **0 errors, 0 warnings** (excluding pre-existing chunk size advisory).

No TypeScript issues remain in the current codebase.

---

## 12. Dead Code

### ResearchInterview screen (`/interview/:sessionId`)
- The entire `ResearchInterview` screen at `src/screens/research-interview/ResearchInterview.tsx` is effectively dead/orphaned code:
  - It is replaced in functionality by `ResearchSession`
  - It's only reachable via the sidebar nav or Home screen navigation, but no development effort has been put into its state/store usage
  - `useParams()` is called without using the result
  - The store (`useInterviewStore`) is used but data is only displayed — no interactive flow is connected

### StageDef interface (ResearchSession.tsx:14-17)
- `StageDef` interface is defined but the `stages` array type is inferred. Not strictly dead but unnecessary.

---

## Summary of Inconsistencies by Severity

### Critical (impact user experience or function)
1. **ReportGenerator route param bug** — `reportId` vs `sessionId` mismatch means `reportId` is always `undefined`
2. **AIResearchHome doesn't use design tokens** — uses hardcoded white opacity colors instead of `@theme` tokens; visual mismatch with all other screens

### High (impact cohesion)
3. **4 different primary button styles** — size, color, radius, text color all vary
4. **Typography hierarchy differs** — 3 different section heading sizes, hardcoded vs token colors
5. **Spacing scale inconsistency** — `px-6` vs `px-8`, `pt-5` vs `pt-6`, `p-4` vs `p-5` vs `p-3`
6. **Stagger animation timings differ** — 0.05 to 0.1, no standard
7. **Routes are confusing** — `/interview` vs `/research` ambiguity, `/research` is orphaned

### Medium (impact consistency)
8. **Card border styles differ** — Home uses white opacity, others use token borders
9. **Status badges differ** — with/without borders, 3 different font sizes
10. **Responsive breakpoints differ** — `md`, `lg`, `xl` used inconsistently between screens
11. **Panel/body text color varies** — `text-text-secondary` vs `text-text-tertiary`

### Low (polish)
12. `aria-current` uses string `'true'` instead of boolean
13. `AnimatePresence` mode differs (`popLayout` vs `wait`)
14. ResearchInterview has unused `useParams` call
15. Redundant `role="form"` on `<form>` element
