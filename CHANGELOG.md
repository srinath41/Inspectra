# Changelog

All notable changes to Inspectra are documented here.

## [1.0.0-rc] — 2026-12-30 (Master Release Readiness & Finalisation)

### Added
- **Theme Presets (`frontend/src/utils/themes.js`):** Kept **Arctic — Slate & Mint** as default; added `Midnight Graphite`, `Forest & Ivory`, `Obsidian & Sand`, and `High Contrast` presets in `Settings → Personalisation` with live preview and reset-to-default.
- **Keyboard Shortcut Registry (`frontend/src/utils/shortcuts.js`, `ShortcutsModal.jsx`):** Centralized global/navigation/workspace shortcuts (`Ctrl+K`, `Ctrl+/`, `Alt+T`, `Alt+1..4`) respecting input and Monaco editor focus.
- **GitHub-Ready Documentation & Screenshots:** Complete `README.md` with Mermaid architecture diagram, `docs/assets/screenshots/` (5 clean viewport-only PNGs), `SECURITY_AUDIT.md`, `PERFORMANCE_AUDIT.md`, `API_AUDIT.md`, `KEYBOARD_SHORTCUTS.md`, `TEST_RESULTS.md`, and `RELEASE_READINESS_REPORT.md`.

### Fixed
- **Java Docker Runtime (`ExecutionController.cs`):** Migrated deprecated `openjdk:17-slim` to `eclipse-temurin:17-jdk-alpine` with direct `java -Xmx64m /app/script.java` launch (verified live: `JAVA_API_OK_17`, `exitCode: 0`, `6669ms`).
- **`.gitignore` Hardening:** Excluded `frontend/build/`, `AI-Service/chroma_db/`, `tests/e2e/node_modules/`, `qa-artifacts/`, `.env.*` (`!.env.example`), and private key extensions.

## [5.1.0] — 2026-12-26 (Exact Viewport-Centered Portaled Loaders & Root Shell Lock)

### Fixed
- **Exact Loader Centering:** Portaled `LoadingOverlay` and `PageLoader` directly onto `document.body` (`position: fixed; inset: 0; width: 100%; height: 100dvh; display: flex; align-items: center; justify-content: center;`). Removed CSS `y` transform from `AppLayout` route transition `<motion.div>` so no ancestor creates a `position: fixed` containing block.
- **Root Shell Dimensions:** Locked `html, body, #root` to `width: 100%; height: 100%; height: 100dvh;` and `AppLayout` to `100dvh` with `min-w-0 min-h-0` (verified `aside 196 + main 1244 = 1440`, `header 42 + main 858 = 900`).
- **Portalized User Profile Menu:** Mounted `#user-profile-menu-popover` directly on `document.body` via `createPortal`.
- Verified **`MAX_CENTER_DELTA_PX: 0`** across all 8 viewports (`1920×1080` through `360×800`) even when scrolled.
- Added [LOADING_SYSTEM.md](LOADING_SYSTEM.md).

## [5.0.0] — 2026-12-26 (Phase 5: Custom Loading System, Viewport-Safe Menu & Space Utilisation)

### Added
- Original reusable Arctic **Inspection Lens** loading system (`frontend/src/components/loading/InspectraLoader.jsx`): `InspectraLoader`, `LoadingOverlay`, `PageLoader`, `InlineLoader`, `ButtonLoader`, `Skeleton`, `ProgressIndicator`, `AnalysisLoader`, `ExecutionLoader`, and `ChatTypingIndicator` with `prefers-reduced-motion` support and zero fake percentages.
- Upgraded `Projects.jsx` to a balanced `max-w-[1440px]` 12-column engineering layout with live summary strip (`Projects`, `Total Executions`, `Saved Analyses`, `Languages`) and real chronological **Recent Activity** feed.
- Expanded `Dashboard.jsx` and `Settings.jsx` container widths for wide desktops.

### Fixed
- **BUG-QA-008 (P2):** Converted User Profile Menu dropdown in `AppLayout.jsx` to viewport-clamped `position: fixed` positioning with resize clamping and `Escape` dismissal (`fullyInViewport: true` across `1440`, `1280`, `1024`, `360`).
- Replaced remaining generic violet/white spinners in `ProtectedRoute.jsx`, `routes/index.jsx`, `Project.jsx`, `Login.jsx`, `Signup.jsx`, and `AiPanel.jsx` with branded Inspectra loaders.

## [4.0.0] — 2026-12-26 (Phase 4: Arctic Slate & Mint, Inspection Lens Logo & Favicon Fix)

### Changed
- Replaced entire colour system with **Arctic — Slate & Mint** dark (`#11191D` / `#172228` / `#1D2A30` / `#8CC9B5`) and light (`#F2F6F4` / `#E8EFEC` / `#FFFFFF` / `#397F6C`) tokens in `frontend/src/index.css` and `WorkspaceEditor.jsx` Monaco themes.
- Implemented **Concept A: Inspection Lens** logo system across `InspectraLogo.jsx` and `frontend/src/assets/brand/`.
- Aligned Lucide outline icons (`SlidersHorizontal`, `UserRound`, `ShieldCheck`, `Palette`, `LayoutDashboard`, `FolderKanban`, `History`).
- Added responsive overflow guards (`min-w-0`, `max-w-full`, mobile-safe padding and stacked History list).

### Fixed
- **Browser Tab React Logo Eliminated:** Replaced default CRA `favicon.ico`, `logo192.png`, `logo512.png`, and `manifest.json` (`"short_name": "Inspectra"`, `"name": "Inspectra"`) with generated binary **Inspection Lens** icons; removed unused `frontend/src/logo.svg`; added `?v=4` cache-busting links and concise `<title>Inspectra</title>` in `frontend/public/index.html`.
- Verified `overflow: false` and `btnInBounds: true` across **all 7 viewports** (`1920×1080`, `1440×900`, `1366×768`, `1024×768`, `768×1024`, `390×844`, `360×800`) in live Chrome CDP.

## [3.3.0] — 2026-12-26 (Product Identity, Brand System & Account Experience)

### Added
- Original geometric SVG brand system (`frontend/src/assets/brand/`), empty workspace illustration (`frontend/src/assets/illustrations/empty-workspace.svg`), vector favicon (`frontend/public/favicon.svg`), and reusable `<InspectraLogo />` component (`frontend/src/components/brand/InspectraLogo.jsx`).
- [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md) documenting logo usage, clear space, palette, typography, and voice.
- Interactive **User Profile Menu** dropdown (`#user-profile-menu-btn`) in `AppLayout.jsx` with inline `Dark`/`Light`/`System` selector, Settings & Account link, and Sign out.
- `system` theme mode in `uiStore.js` syncing with OS `prefers-color-scheme`.
- Expanded `Settings.jsx` into **Profile**, **Personalisation**, **Editor** (`Font Size`, `Tab Size`, `Word Wrap`, `Default Language`), **Security**, and **Account** (`Email`, `Role`, `Account ID`, `Created`, Sign out).
- Backend user preference/account DTO fields (`TabSize`, `WordWrap`, `CreatedAt`) in `ApiCodeReviewer/Models/User.cs`, `DTOs/Auth/AuthDtos.cs`, `Services/AuthService.cs`, and `Controllers/AuthController.cs` (0 C# errors; restart live backend daemon to activate on running server).
- `CodeBlockWithCopy` renderer for fenced code blocks in `AiPanel.jsx` AI Chat.

### Verified
- Live Chrome CDP verification (`tests/e2e/cdp-identity-verify.js`): `1920×1080`, `1440×900`, `1366×768`, `768×1024`, and `390×844` all `horizontalOverflow=false`; light theme persisted across full reload.
- Frontend unit tests: `2/2` suites, `4/4` tests passed (`10.862s`; `App.test.js` `waitFor` bumped to `10000ms` for lazy routes).

## [3.2.0] — 2026-12-26 (Phase 2 Product Redesign, Dual Themes & BUG-QA-006 Fix)

### Changed
- Replaced dark-purple/neon styling with a neutral dual-theme engineering design system (`#111318` dark / `#F7F8FA` light, restrained steel-blue accent, `Inter` + `JetBrains Mono`) in `frontend/src/index.css`.
- Redesigned `AuthLayout`, `AppLayout` (added Sun/Moon theme toggle), `Dashboard` (bordered summary strip, real Code Quality Trend bar chart, recent executions log), `WorkspaceEditor` (dynamic `inspectra-dark`/`inspectra-light` Monaco themes), `TerminalPanel`, `History`, and `Settings` (functional Dark/Light selector).
- Removed all emojis from UI copy and terminal logs.

### Fixed
- **BUG-QA-006:** Isolated analysis state per file (`analysisByFile`) in `workspaceStore.js` and `Workspace.jsx`; added regression test in `workspaceStore.test.js`.
- **BUG-QA-007:** Preserved manual header theme toggle across full page reloads in `App.js`.
- Updated `frontend/public/index.html` title to `Inspectra — AI-Powered Code Review & Debugging`.

## [3.1.0-rc1] — 2026-12-26 (RC1.0 Real-Browser QA & Live Atlas Verification)

### Fixed (Caught via Real-Chrome Playwright QA)
- **BUG-QA-001 (P1):** Excluded `/api/auth/login`, `/api/auth/register`, and `/api/auth/refresh` from Axios 401 refresh/redirect interceptor (`frontend/src/services/api.js`), preventing page reloads that wiped out login error messages.
- **BUG-QA-002 (P2):** Added `.input.pl-8`, `.input.pl-9`, and `.input.pr-9` in `frontend/src/index.css` so icons no longer overlap input placeholder text.
- **BUG-QA-003 (P2):** Preserved `UnauthorizedAccessException.Message` in `ExceptionMiddleware.cs` so users see `"Invalid email or password"` instead of generic `"Unauthorized"`.
- **BUG-QA-004 (P2):** Added click-outside close handler on `CommandPalette.jsx` outer overlay.
- **BUG-QA-005 (P1):** Synced `workspaceStore.updateCode()` directly into `state.files` and preserved `isDirty` on tab switch so unsaved edits are never silently reverted.

### Added
- Repeatable Playwright E2E browser test suite (`tests/e2e/auth.spec.js`, `tests/e2e/full-qa-workflow.spec.js`) verified against live **MongoDB Atlas**, **NVIDIA NIM**, **ChromaDB**, and **Docker Desktop**.
- RC1.0 QA deliverables: `QA_REPORT.md`, `BUG_REGISTER.md`, `BROWSER_TEST_RESULTS.md`, `TESTING_GUIDE.md`, and screenshots in `qa-artifacts/screenshots/`.

## [3.0.0] — 2026-12-26 (NVIDIA NIM Migration & Live Integration Verification)

### Added
- **NVIDIA NIM primary AI provider (`AI-Service/main.py`):** OpenAI-compatible client configured via `AI_PROVIDER`, `NVIDIA_API_KEY`, `NVIDIA_BASE_URL`, `NVIDIA_MODEL`, `AI_TIMEOUT_SECONDS`, and `AI_MAX_RETRIES`.
- **Resilience & failover:** Exponential backoff retries on HTTP `429`/5xx/timeouts, tolerant JSON extraction (`_extract_json_object` for fenced/prefixed JSON), automatic removal of unsupported `response_format`, and automatic HTTP `410`/`404` model failover to live verified NVIDIA models (`poolside/laguna-xs-2.1`, `nvidia/nemotron-3.5-lightning-30b-a3b`, `thinkingmachines/inkling-2-mini`).
- **Transparent AI metadata:** Added `provider`, `model`, `isFallback`, and `fallbackReason` to `/analyze`, `/debug`, `/autofix`, and `/chat`, and `retrievalMode` (`chromadb` | `in-memory`) + `corpusSize` to `/similar-bugs`.
- **Structured analysis findings:** Added `title`, `category`, `fileName`, `impact`, and `correctedCode` fields alongside `severity`, `line`, `confidence`, `explanation`, and `suggestion`.
- **Frontend `AiPanel.jsx` upgrades:** Added `ProviderBadge`, `PatchPreview` (explicit **Apply Fix / Dismiss** diff preview — no silent code overwrites), `Retrieval Mode` badge on Similar Bugs, security/category icons, and review-findings context in Chat.
- **Reproducible demo fixtures:** `demo/sample_bugs.py`, `demo/sample_bugs.js`.
- **Documentation suite:** `ARCHITECTURE.md`, `SETUP_GUIDE.md`, `API_DOCUMENTATION.md`, `IMPLEMENTATION_PLAN.md`, `DEMO_GUIDE.md`, `CHANGELOG.md`.

### Fixed
- **Auto-Fix deserialization bug (`ApiCodeReviewer/Models/AutoFixModels.cs`):** Added `[JsonPropertyName("full_code")]` so .NET preserves Python's `full_code` patch payload.
- **Timeout budget alignment:** Lowered AI-Service per-attempt timeout default to `25s` (`AI_MAX_RETRIES=1`) and raised .NET `HttpClient.Timeout` to `90s` so Python always returns a clean fallback before .NET times out.
- **SQL injection rule detection:** Expanded Python heuristic to catch multi-line `query = f"SELECT ..."` / string concatenation patterns.
- **Docker sandbox hardening (`ExecutionController.cs`):** Added `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--read-only`, `--tmpfs /tmp:...`, non-root `--user 65534:65534` (where supported), and explicit `docker rm -f` cleanup on timeout.
- **Fallback provenance in `.NET AIService.cs`:** Populated `Provider = "fallback"`, `Model = "unavailable"`, `IsFallback = true`, and `FallbackReason` on transport failures.

### Earlier Milestones (Completed in Same Cycle)
- Fixed `AuthController` `[Authorize]` namespace, hardened `JwtMiddleware`/`AuthService`, added `GET /health`, `POST /api/auth/change-password`, `GET/POST /api/projects/{projectId}/workspace`, and ObjectId validation.
- Fixed `CommandPalette`, `Workspace` state persistence & draggable terminal resize, `WorkspaceEditor` fontSize preference, `History` guard, `Dashboard`/`Project` real analytics, `Settings` change-password flow, `App.test.js`, and `workspaceStore.test.js`.
