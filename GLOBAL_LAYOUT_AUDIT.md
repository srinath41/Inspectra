# Inspectra — Global Layout & Overflow Audit (P0)

**Date:** 2026-12-26  
**Browser:** Live Google Chrome CDP (`http://127.0.0.1:9222`)  
**Matrix Tested:** **6 routes × 8 viewports = 48 combinations** (`1920×1080`, `1440×900`, `1366×768`, `1280×720`, `1024×768`, `768×1024`, `390×844`, `360×800`)  
**Routes Audited:** `/dashboard`, `/projects`, `/project/:id`, `/workspace/:id`, `/history`, `/settings`

---

## 1. Baseline Audit (`AUDIT_BEFORE_ISSUES: 4`)

Real DOM bounding-box checks (`scrollWidth`, `clientWidth`, `header`, and every visible `button`, `a`, `input`, `select`, `textarea`, `[role="menu"]`) discovered 4 failing route × viewport combinations:

| Route | Viewport | Defect Found | Root Cause |
|---|---|---|---|
| `/project/:id` | `390×844` | `a#open-workspace-btn("Open Workspace")` extended to `r=455/390` | Project header flex row lacked `flex-wrap` and `min-w-0`. |
| `/project/:id` | `360×800` | `a#open-workspace-btn("Open Workspace")` extended to `r=455/360` | Same as above; 3-col stats grid lacked responsive breakpoint. |
| `/workspace/:id` | `390×844` | Terminal `Close terminal` (`r=402/390`) and toolbar button (`r=481/390`) clipped | Fixed `220px` Explorer sidebar docked beside editor/terminal on narrow phones, squeezing right pane out of viewport. |
| `/workspace/:id` | `360×800` | Toolbar button (`r=481/360`), Terminal `Clear` (`r=379/360`), `Close terminal` (`r=402/360`) clipped | Same root cause + non-wrapping `WorkspaceToolbar`. |

*(Also fixed previously in Phase 5: **`BUG-QA-008`** — User Profile Menu popover switched to viewport-clamped `position: fixed`, verified `fullyInViewport: true` at `1440×900`, `1280×720`, `1024×768`, and `360×800`.)*

---

## 2. Root-Cause Fixes Applied

1. **`frontend/src/pages/Project.jsx`:** Added `flex-wrap gap-4 min-w-0` on the project header row, safe truncation on project title, and `grid-cols-1 sm:grid-cols-3` on the stats strip.
2. **`frontend/src/pages/Workspace.jsx`:**
   - Converted Left Explorer (`sidebarOpen`) and Right AI Panel (`aiPanelOpen`) into docked columns on `md+` and bounded `position: absolute` overlay drawers on `<768px` (`md:hidden`) so they never push the editor or terminal beyond viewport boundaries.
   - Added `minWidth: 0` / `maxWidth: '100%'` across flex children.
   - Replaced legacy `Loader2` spinner with branded `<PageLoader label="Loading workspace..." />`.
3. **`frontend/src/components/editor/WorkspaceToolbar.jsx`:** Enabled `flexWrap: 'wrap'`, `minHeight: '44px'`, compact mobile label (`Analyze` below `sm`, `AI Analyze` on `sm+`), and `<ButtonLoader />`.

---

## 3. Verified Post-Fix Result (`AUDIT_AFTER_ISSUES: 0`)

- **48 / 48 route × viewport combinations PASSED:**
  - `docOverflow`: `false` on all 48 combinations.
  - `headerOverflow`: `false` on all 48 combinations.
  - `outOfBounds` interactive elements: **`0`** on all 48 combinations.
- **Screenshots:**
  - Before: `qa-artifacts/p0-audit/before/` (`project-360x800.png`, `workspace-360x800.png`, `report.json`)
  - After: `qa-artifacts/p0-audit/after/` (`project-360x800.png`, `workspace-360x800.png`, `report.json`)
- **Known Scope Note:** Unauthenticated routes (`/login`, `/signup`) were not re-navigated during the logged-in CDP run so your live demo session remained signed in; both use a centered `max-w-sm` form panel with `overflow-y-auto`.
