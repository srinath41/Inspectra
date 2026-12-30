# Inspectra — Loading System Specification

**Component Module:** `frontend/src/components/loading/InspectraLoader.jsx`  
**Animations & Tokens:** `frontend/src/index.css` (Arctic — Slate & Mint)

## 1. Design Philosophy (Three.js WebGL 3D Binary Kinetic Sculpture)
- Full-screen (`LoadingOverlay`) and route (`PageLoader`) loaders render a **genuine Three.js WebGL 3D scene** (`frontend/src/components/loading/BinaryIntelligenceScene.jsx`), lazy-loaded via `React.lazy` into its own `147.49 kB` gzipped chunk so `main.js` stays lean (`159.94 kB` gzipped).
- **Geometry (zero text):** Split beveled metallic graphite `0`-torus arcs, interlocking Arctic Mint/ivory `0`-rings, four radially articulating beveled `1`-monolith pillars (`ExtrudeGeometry`), and a central faceted core.
- **Lighting & Materials:** Three-point studio lighting (key + rim + traveling Arctic Mint `PointLight`) with `MeshStandardMaterial` PBR shaders (`ACESFilmicToneMapping`).
- **Safety:** DPR capped at `2`, pauses when `document.hidden`, disposes all GPU geometries/materials/renderer on unmount, handles `webglcontextlost`, falls back gracefully to a static SVG mark, and respects `@media (prefers-reduced-motion: reduce)`.
- **Compact contexts (`sm`):** Use lightweight SVG `CompactBinaryMark` to avoid spawning multiple simultaneous WebGL contexts.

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
