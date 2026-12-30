# Inspectra — Loading System Specification

**Component Module:** `frontend/src/components/loading/InspectraLoader.jsx`  
**Animations & Tokens:** `frontend/src/index.css` (Arctic — Slate & Mint)

## 1. Design Philosophy (Precision Aperture)
- Built on Inspectra's official **Precision Aperture** 4-blade geometric mark (negative-space **`I`** + Arctic Mint precision core).
- Controlled blade-breathing motion + soft horizontal mint scan pass through the negative-space `I` + indeterminate linear rail.
- **Zero** `Loader2` / generic `animate-spin` spinners remain anywhere in `frontend/src/` (verified count: `0`).
- **No fake percentages**, no emojis, no neon glow. Strictly honors `@media (prefers-reduced-motion: reduce)`.

## 2. Exact Viewport-Centered Overlay Architecture
Why earlier overlays could sit too high:
1. Missing explicit `height: 100%; height: 100dvh; width: 100%;` on `html, body, #root`.
2. Route transitions using `y` transform (`motion.div initial={{ y: 4 }}`) created a CSS containing block trapping `position: fixed` descendants.
3. `PageLoader` was rendered inside `<main>` (below header and beside sidebar) instead of directly on `document.body`.

**Root-cause fix applied:**
- `html, body, #root` locked to `width: 100%; height: 100%; height: 100dvh;`.
- `AppLayout` route wrapper uses opacity-only fade (no CSS transform containing block).
- Both `LoadingOverlay` and `PageLoader` mount directly on **`document.body`** via `ReactDOM.createPortal(...)` using:
  - `position: fixed; inset: 0; width: 100%; height: 100dvh;`
  - `display: flex; align-items: center; justify-content: center;`
  - `z-index: 9999` (`LoadingOverlay`) / `9990` (`PageLoader`).
- Verified mathematically within **≤ 1 CSS pixel** of `(viewportWidth / 2, viewportHeight / 2)` across all 8 viewports (`1920×1080` through `360×800`), in both dark and light themes, even when underlying pages are scrolled.

## 3. Exported Primitives
| Component | Usage |
|---|---|
| `InspectraLoader` | Base SVG reticle mark (`sm` \| `md` \| `lg`, optional label/sublabel) |
| `LoadingOverlay` | Full-viewport portal overlay for initial bootstrap / blocking auth check |
| `PageLoader` | Full-viewport portal overlay for lazy route loading / initial project fetch |
| `InlineLoader` | Compact status indicator inside panels or rows |
| `ButtonLoader` | Compact icon-sized indicator for submit/action buttons |
| `Skeleton` | Shimmering neutral block matching final card/row geometry |
| `ProgressIndicator` | Indeterminate Arctic Mint linear rail |
| `AnalysisLoader` | Contextual loader for AI code analysis/debugging |
| `ExecutionLoader` | Contextual loader for isolated Docker container execution |
| `ChatTypingIndicator` | Minimalist 3-dot pulse for AI Chat drafts |
