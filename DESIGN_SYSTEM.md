# Inspectra — Design System (Arctic: Slate & Mint)

Inspectra uses a distinctive **Arctic — Slate & Mint** dual-theme engineering design system driven by CSS custom properties (`frontend/src/index.css`). Zero emojis, neon glows, or default React/blue/purple SaaS styling.

## Themes (`[data-theme="dark"]` | `[data-theme="light"]`, plus `system` mode)

The theme store (`frontend/src/store/uiStore.js`) supports **`dark`**, **`light`**, and **`system`** (syncs with OS `prefers-color-scheme`). Manual selections persist in `localStorage` under `inspectra-theme`.

| Token | Arctic Dark (Default) | Arctic Light | Purpose |
|---|---|---|---|
| `--bg-primary` | `#11191D` | `#F2F6F4` | Main application canvas |
| `--bg-sidebar` | `#172228` | `#E8EFEC` | Labeled navigation rail & header |
| `--bg-secondary` | `#1D2A30` | `#FFFFFF` | Cards, panels, tables |
| `--bg-tertiary` | `#19252B` | `#F8FAF9` | Nested surfaces, badges |
| `--bg-elevated` | `#26363C` | `#FFFFFF` | Modals, command palette, menus |
| `--editor-bg` | `#0E1519` | `#FFFFFF` | Monaco editor background |
| `--terminal-bg` | `#0D1317` | `#F4F7F6` | Terminal & code preview surface |
| `--border-subtle` | `#25343B` | `#E2EAE7` | Hairline dividers |
| `--border-default` | `#34454C` | `#D9E4E0` | Cards, inputs, buttons |
| `--border-strong` | `#465C65` | `#BCCBC6` | Modals, focus borders |
| `--text-primary` | `#E8F0ED` | `#202D30` | Headings, primary text |
| `--text-secondary` | `#A2B2B2` | `#536664` | Supporting labels |
| `--text-muted` | `#778C8C` | `#687A78` | Metadata, timestamps |
| `--accent` | `#8CC9B5` | `#397F6C` | Primary Arctic Mint accent |
| `--accent-strong` | `#65AC98` | `#286C5B` | Strong accent |
| `--accent-warm` | `#CFA070` | `#9B6B3B` | Secondary contrast accent |
| `--success` | `#79C29B` | `#287355` | Passing runs, clean checks |
| `--warning` | `#D1AC6A` | `#8F6623` | Medium severity, fallback notices |
| `--error` | `#D07474` | `#A63D3D` | Failed runs, critical defects |

## Typography & Browser Metadata
- **UI:** `Inter` (`-apple-system`, `Segoe UI`, `sans-serif`)
- **Code / Technical Metadata:** `JetBrains Mono` (`Fira Code`, `Cascadia Code`, `monospace`)
- **Browser Tab Title:** `Inspectra`
- **Favicons & Manifest:** Original **Inspection Lens** SVG/ICO/PNG icons (`favicon.svg`, `favicon.ico`, `logo192.png`, `logo512.png`, `manifest.json`). All default React branding removed.

## Iconography (Lucide Outline)
- `LayoutDashboard` (Overview) · `FolderKanban` (Projects) · `History` (History) · `SlidersHorizontal` (Settings) · `UserRound` (Profile) · `ShieldCheck` (Security) · `Palette` (Appearance) · `Terminal` (Terminal) · `Search` (Search).

## Loading System (`frontend/src/components/loading/InspectraLoader.jsx`)
- Built on the official **Inspection Lens** geometric mark with slow reticle rotation, pulsing Arctic Mint center point, and indeterminate linear rail (never fakes percentages).
- Exports: `InspectraLoader`, `LoadingOverlay`, `PageLoader`, `InlineLoader`, `ButtonLoader`, `Skeleton`, `ProgressIndicator`, `AnalysisLoader`, `ExecutionLoader`, and `ChatTypingIndicator`.
- Respects `@media (prefers-reduced-motion: reduce)`.
- Wired across `ProtectedRoute`, `routes/index.jsx`, `Login`, `Signup`, `Projects`, `Project`, and `AiPanel`.

## Responsive & Overflow Architecture
- `min-width: 0` on flex/grid containers, `max-width: 100%` on `.card`, `.input`, `.btn`, safe wrapping on headers/toolbars, viewport-clamped `position: fixed` User Profile Menu popover (`#user-profile-menu-popover`), and responsive stacked History list below `md`.
- Verified **zero horizontal overflow**, **zero clipped primary buttons**, and **`fullyInViewport: true`** for the User Profile Menu across **`1920×1080`**, **`1440×900`**, **`1366×768`**, **`1280×720`**, **`1024×768`**, **`768×1024`**, **`390×844`**, and **`360×800`**.
