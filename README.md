<div align="center">
  <img src="frontend/src/assets/brand/inspectra-icon.svg" alt="Inspectra — Binary Intelligence Logo" width="72" height="72" />
  <h1>INSPECTRA</h1>
  <p><strong>AI-Assisted Code Review, Root-Cause Debugging &amp; Isolated Execution Platform</strong></p>
  <p>
    Inspect source code, execute snippets safely inside hardened Docker containers, detect security and quality issues with NVIDIA NIM, retrieve similar historical bugs via ChromaDB, and review explicit before/after patches in a single unified IDE workspace.
  </p>
  <p>
    <img alt="Release" src="https://img.shields.io/badge/release-1.0--rc-8CC9B5?style=flat-square&labelColor=172228" />
    <img alt="Frontend" src="https://img.shields.io/badge/React-19-65AC98?style=flat-square&labelColor=172228" />
    <img alt="Backend" src="https://img.shields.io/badge/.NET-10-65AC98?style=flat-square&labelColor=172228" />
    <img alt="AI Service" src="https://img.shields.io/badge/FastAPI-Python%203.11-65AC98?style=flat-square&labelColor=172228" />
    <img alt="Database" src="https://img.shields.io/badge/MongoDB-Atlas-65AC98?style=flat-square&labelColor=172228" />
    <img alt="Vector DB" src="https://img.shields.io/badge/ChromaDB-ONNX%20MiniLM-65AC98?style=flat-square&labelColor=172228" />
    <img alt="Sandbox" src="https://img.shields.io/badge/Docker-Hardened%20Sandbox-65AC98?style=flat-square&labelColor=172228" />
  </p>
</div>

---

## Table of Contents

- [What Is Inspectra?](#what-is-inspectra)
- [Why This Project Exists](#why-this-project-exists)
- [Core Features](#core-features)
- [Application Screenshots](#application-screenshots)
- [Brand Identity & Design System](#brand-identity--design-system)
- [System Architecture](#system-architecture)
- [Technology Stack & Responsibilities](#technology-stack--responsibilities)
- [End-to-End Workflows](#end-to-end-workflows)
- [Repository Structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [Environment Configuration Reference](#environment-configuration-reference)
- [API Reference](#api-reference)
- [Rate Limiting](#rate-limiting)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Testing & Verification](#testing--verification)
- [Security Architecture](#security-architecture)
- [Troubleshooting](#troubleshooting)
- [Known Limitations & Roadmap](#known-limitations--roadmap)
- [Documentation Index](#documentation-index)

---

## What Is Inspectra?

**Inspectra** is a full-stack developer productivity and code intelligence platform designed to unify the entire code review and debugging cycle inside one browser-based workspace. Instead of switching between a local editor, an external terminal, a linter, and disconnected AI chat tabs, developers can:

1. Manage multi-file repositories and workspaces backed by **MongoDB Atlas**.
2. Execute code inside **hardened, network-disabled Docker containers** across 7 languages.
3. Run **NVIDIA NIM-powered static analysis** returning structured findings with severity, category, line numbers, explanations, and corrected snippets.
4. Retrieve semantically similar historical bugs through **ChromaDB** vector embeddings.
5. Preview explicit **before/after Auto-Fix diffs** before ever modifying source files.
6. Ask contextual follow-up questions in **AI Chat** with full awareness of active review findings.

---

## Why This Project Exists

Modern development workflows often suffer from three recurring friction points:

- **Fragmented tooling:** Static analysis, runtime error debugging, documentation search, and code execution live in separate tools with no shared context.
- **Unsafe local execution:** Running untrusted snippets or third-party reproduction scripts directly on a developer's host exposes local files, credentials, and network interfaces.
- **Opaque AI suggestions:** Many AI assistants overwrite code silently, omit provider provenance, or fabricate findings without distinguishing model reasoning from rule-based fallbacks.

Inspectra addresses these directly with **isolated Docker execution**, **explicit diff-based patching**, **transparent provider/model/fallback metadata**, and **unified workspace persistence**.

---

## Core Features

| Feature | Description |
|---|---|
| **Overview Dashboard** | Real MongoDB-backed counts for projects, total executions, findings (including critical count), average quality score, recent projects, execution log, and score trend chart. |
| **Projects Directory** | Balanced 12-column repository directory with live summary strip, search, dynamic language filter chips, Grid/List toggle, per-project activity metrics, and a chronological **Recent Activity** feed. |
| **Multi-File IDE Workspace** | Monaco editor synced to user theme, font size, tab size, and word-wrap preferences; multi-tab editing; dirty-state tracking; per-file analysis isolation (`analysisByFile`); resizable terminal; mobile overlay drawers. |
| **Isolated Docker Execution** | Runs `javascript`, `typescript`, `python`, `csharp`, `java` (`eclipse-temurin:17-jdk-alpine`, JEP 330 single-file launch), `go`, and `rust` with resource limits, read-only rootfs, dropped capabilities, and no network access. |
| **AI Code Analysis** | Structured JSON defect, security, performance, quality, and maintainability findings powered by NVIDIA NIM (`poolside/laguna-xs-2.1`) with retry/backoff, model failover, and rule-based offline fallback. |
| **AI Debugging** | Automatic or manual root-cause diagnosis on runtime/compile failures with clear explanation and `Apply Improved Code` action. |
| **Auto-Fix Diff Preview** | Transparent before/after code comparison with explicit **Apply Fix / Dismiss** controls—source code is never silently overwritten. |
| **Similar Bug Retrieval** | Local persistent **ChromaDB** vector store (`onnx-default/all-MiniLM-L6-v2`) with 14 curated bug patterns and explicit retrieval mode reporting (`chromadb` vs `in-memory`). |
| **Contextual AI Chat** | Follow-up Q&A grounded in current code and analysis findings, featuring fenced code blocks with one-click Copy. |
| **Run & Analysis History** | Persistent chronological log of executions, outputs, stack traces, and saved scores, strictly isolated per authenticated user. |
| **Theme Presets & Modes** | Default **Arctic — Slate & Mint** palette plus curated presets (`Midnight Graphite`, `Forest & Ivory`, `Obsidian & Sand`, `High Contrast`) and `Dark` / `Light` / `System` mode switching persisted locally and per user. |
| **Keyboard Shortcuts** | Centralized shortcut registry (`Ctrl+K` palette, `Ctrl+/` help modal, `Alt+T` theme toggle, `Alt+1..4` navigation, `Ctrl+Enter` run, `Ctrl+Shift+A` analyze) that never intercepts typing inside inputs or Monaco. |
| **3D Binary Intelligence Loading System** | Lazy-loaded **Three.js WebGL** 3D **Binary Kinetic Sculpture** (`BinaryIntelligenceScene.jsx`) with beveled extruded `0`-tori, articulating `1`-monoliths, metallic graphite & Arctic Mint PBR materials, 3-point studio lighting, `prefers-reduced-motion`, and graceful SVG fallback (`InspectraLoader`, `LoadingOverlay`, `PageLoader`, `InlineLoader`, `ButtonLoader`, `Skeleton`, `AIThinkingIndicator`, `ExecutionLoader`). |

---

## Application Screenshots

> All screenshots are clean viewport-only captures from the running Inspectra 1.0 RC application using a dedicated synthetic demo account (no browser chrome, no personal data, no exposed credentials).

| Sign In | Overview Dashboard |
|---|---|
| ![Inspectra Login](docs/assets/screenshots/login.png) | ![Inspectra Dashboard](docs/assets/screenshots/dashboard.png) |

| Projects Directory | Personalisation & Theme Presets |
|---|---|
| ![Inspectra Projects](docs/assets/screenshots/projects.png) | ![Inspectra Settings & Themes](docs/assets/screenshots/settings-themes.png) |

| Execution & Review History | Three.js WebGL 3D Loading Screen |
|---|---|
| ![Inspectra History](docs/assets/screenshots/history.png) | ![Inspectra 3D WebGL Loader](docs/assets/screenshots/binary-intelligence-loader-dark.png) |

| IDE Workspace & Code Editor |
|---|
| ![Inspectra Workspace Editor](docs/assets/screenshots/workspace.png) |

---

## Brand Identity & Design System

### Binary Intelligence Symbol & Three.js WebGL 3D Sculpture
Inspectra uses an original **Binary Intelligence** symbol built from interlocking **`0`-rings** and **`1`-monoliths** with **zero text inside the symbol**. For blocking startup and route transitions, a lazy-loaded **Three.js WebGL** scene (`BinaryIntelligenceScene.jsx`) renders a real physically lit 3D **Binary Kinetic Sculpture** featuring beveled extruded `0`-torus arcs, four radially articulating `1`-monolith pillars, a faceted central core, PBR metallic graphite/Arctic Mint materials, three-point studio lighting, and a traveling mint point light—with graceful SVG fallback when WebGL is unavailable and full `prefers-reduced-motion` support.

| Asset | Location |
|---|---|
| `inspectra-symbol.svg` | `frontend/src/assets/brand/inspectra-symbol.svg` |
| `inspectra-symbol-mono.svg` | `frontend/src/assets/brand/inspectra-symbol-mono.svg` |
| `inspectra-icon.svg` | `frontend/src/assets/brand/inspectra-icon.svg` |
| `inspectra-logo-dark.svg` | `frontend/src/assets/brand/inspectra-logo-dark.svg` |
| `inspectra-logo-light.svg` | `frontend/src/assets/brand/inspectra-logo-light.svg` |
| `favicon.svg` / `favicon.ico` | `frontend/public/` |
| `logo192.png` / `logo512.png` | `frontend/public/` |

### Default Palette — Arctic (Slate & Mint)

| Token | Dark (Default) | Light | Role |
|---|---|---|---|
| `--bg-primary` | `#11191D` | `#F2F6F4` | Main canvas |
| `--bg-sidebar` | `#172228` | `#E8EFEC` | Navigation rail & header |
| `--bg-secondary` | `#1D2A30` | `#FFFFFF` | Cards, tables, panels |
| `--bg-elevated` | `#26363C` | `#FFFFFF` | Dialogs, menus, loaders |
| `--text-primary` | `#E8F0ED` | `#202D30` | Headings, body copy |
| `--text-secondary` | `#A2B2B2` | `#536664` | Supporting labels |
| `--border-default` | `#34454C` | `#D9E4E0` | Hairlines, controls |
| `--accent` | `#8CC9B5` | `#397F6C` | Primary Arctic Mint accent |
| `--accent-strong` | `#65AC98` | `#286C5B` | Emphasis / core accent |

Typography uses **Inter** for UI copy and **JetBrains Mono** for code, terminal output, and technical metadata. See [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md) and [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

---

## System Architecture

```mermaid
flowchart TD
    UI["React 19 Frontend (:3000)\nMonaco · Zustand · Arctic Design System"]
    API["ASP.NET Core Web API (:5029)\nJWT Auth · Rate Limiter · Ownership"]
    DB[("MongoDB Atlas\nUsers · RefreshTokens · Projects · Runs · Analyses")]
    AI["Python FastAPI AI-Service (:8000)\nRetry · Model Failover · Offline Fallback"]
    NIM["NVIDIA NIM API\npoolside/laguna-xs-2.1"]
    CHROMA[("ChromaDB\n14 Curated Patterns · ONNX MiniLM")]
    DOCKER["Docker Execution Sandbox\nNon-root · Read-only · --network=none"]

    UI -->|HTTPS / JSON + JWT + httpOnly Cookie| API
    API -->|MongoDB.Driver 3.8.0| DB
    API -->|Internal HTTP| AI
    AI -->|OpenAI-Compatible Chat Completions| NIM
    AI -->|Semantic Vector Query| CHROMA
    API -->|Hardened docker run CLI| DOCKER
```

---

## Technology Stack & Responsibilities

| Layer | Technology | Why Used & Responsibility |
|---|---|---|
| **Frontend** | React 19, Tailwind CSS, Zustand, Monaco Editor, Framer Motion, Lucide | Fast SPA rendering, minimal global state, IDE-grade code editing, smooth restrained transitions, consistent outline iconography |
| **Backend** | C# / .NET 10 ASP.NET Core Web API | Strongly typed API contracts, JWT + rotating refresh token auth, built-in fixed-window rate limiting, resource ownership checks, Docker orchestration |
| **Database** | MongoDB Atlas | Flexible document persistence for nested multi-file workspaces, run logs, structured analysis findings, and user preferences |
| **AI Service** | Python 3.11, FastAPI | OpenAI-compatible NVIDIA NIM client, prompt compaction, tolerant JSON parsing, exponential backoff retries, model failover, and deterministic 7-language offline fallback |
| **Vector Retrieval** | ChromaDB (`onnx-default/all-MiniLM-L6-v2`) | Fast local semantic similarity lookup (`~0.5s`) against curated bug patterns without external embedding API dependencies |
| **Code Execution** | Docker Desktop | Isolated, ephemeral, resource-capped, network-disabled execution environment protecting the host OS |
| **Testing** | xUnit (.NET), `unittest` (Python), Jest / RTL (React), Playwright | Multi-layer verification covering unit logic, API contracts, real-browser E2E flows, and 8-viewport responsive bounds |

---

## End-to-End Workflows

### Code Analysis Flow
1. User clicks **AI Analyze** (or presses `Ctrl+Shift+A`) in the workspace.
2. Frontend sends `POST /api/code/analyze` with JWT bearer token and active file context.
3. Backend validates token, rate limit (`ai` policy), and `projectId`, then forwards to `POST http://127.0.0.1:8000/analyze`.
4. AI-Service calls **NVIDIA NIM** (`poolside/laguna-xs-2.1`) with compact JSON instructions, retry backoff, and optional failover; if unreachable, returns deterministic rule-based findings with `isFallback: true`.
5. Backend persists the `AnalysisRecord` to MongoDB Atlas and returns findings + provider metadata.
6. Frontend displays findings scoped strictly to the active file (`analysisByFile[fileId]`).

### Isolated Code Execution Flow
1. User clicks **Run** (or presses `Ctrl+Enter`).
2. Backend checks auth, rate limit (`execute` policy), and language runtime map in `ExecutionController.cs`.
3. Backend mounts the code read-only inside an ephemeral Docker container (`--memory=128m --cpus=0.5 --pids-limit=64 --network=none --read-only --cap-drop=ALL --security-opt=no-new-privileges`).
4. Container output/stderr is captured concurrently under a **30-second timeout** (orphaned containers are removed via `docker rm -f`).
5. Run is saved to history; if `stderr`/error is present, **AI Debug** is triggered automatically.

---

## Repository Structure

```text
Inspectra/
├── ApiCodeReviewer/               # .NET 10 Web API
│   ├── Controllers/               # Auth, Code, Execution, Projects, Run
│   ├── DTOs/                      # Request/response contracts
│   ├── Infrastructure/            # Authorize attr, JwtSettings, MongoDbContext
│   ├── Middleware/                # ExceptionMiddleware, JwtMiddleware
│   ├── Models/                    # User, Project, Run, AnalysisRecord, AI models
│   ├── Services/                  # AuthService, TokenService, ProjectService, AIService
│   └── Program.cs                 # DI, CORS, Rate Limiting, Middleware pipeline
├── ApiCodeReviewer.Tests/         # Dedicated .NET xUnit unit test suite (8 tests)
├── AI-Service/                    # Python FastAPI AI & RAG service
│   ├── main.py                    # NVIDIA NIM client, ChromaDB, fallback engines
│   ├── test_main.py               # Offline unit tests (7 tests)
│   ├── requirements.txt           # Pinned dependencies (chromadb, tokenizers<1.0)
│   └── .env.example               # Template environment variables
├── frontend/                      # React 19 SPA
│   ├── public/                    # favicon.svg, favicon.ico, logo192/512, manifest.json
│   └── src/
│       ├── assets/brand/          # Binary Intelligence SVG family
│       ├── components/brand/      # InspectraLogo.jsx
│       ├── components/editor/     # WorkspaceEditor, Toolbar, Sidebar, Terminal, AiPanel
│       ├── components/layout/     # CommandPalette, ShortcutsModal
│       ├── components/loading/    # 4D Binary Tesseract global loading system
│       ├── layouts/               # AppLayout, AuthLayout
│       ├── pages/                 # Login, Signup, Dashboard, Projects, Project, Workspace, History, Settings
│       ├── services/              # Axios client (401 refresh + 429 toast) & API wrappers
│       ├── store/                 # Zustand stores (auth, ui, workspace)
│       └── utils/                 # themes.js (presets), shortcuts.js (registry)
├── demo/                          # Reproducible sample_bugs.py & sample_bugs.js
├── docs/assets/screenshots/       # Clean viewport-only README screenshots
├── tests/e2e/                     # Playwright E2E browser specs
└── start-dev.ps1                  # Multi-service local dev launcher
```

---

## Prerequisites

- **Node.js** 18+ (verified on `v20.18.3`)
- **.NET SDK** 10.0+
- **Python** 3.11+
- **Docker Desktop** (running)
- **MongoDB Atlas** cluster (or local MongoDB instance)
- **NVIDIA NIM API key** (for live AI generation; offline rule-based fallback works without a key)

---

## Installation & Setup

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd Inspectra
```

### 2. Configure Python AI-Service
```bash
cd AI-Service
python -m venv venv
.\venv\Scripts\activate          # Windows (source venv/bin/activate on macOS/Linux)
pip install -r requirements.txt
copy .env.example .env           # Add your NVIDIA_API_KEY
```

### 3. Configure .NET Backend
Provide configuration via `ApiCodeReviewer/appsettings.Development.json` (git-ignored) or environment variables:

```json
{
  "MongoDbSettings": {
    "ConnectionString": "<YOUR_MONGODB_ATLAS_URI>",
    "DatabaseName": "Inspectra"
  },
  "JwtSettings": {
    "SecretKey": "<MIN_32_CHAR_RANDOM_SECRET>",
    "Issuer": "InspectraAPI",
    "Audience": "InspectraClient",
    "AccessTokenExpirationMinutes": 15,
    "RefreshTokenExpirationDays": 7
  },
  "AiService": {
    "BaseUrl": "http://127.0.0.1:8000"
  }
}
```

### 4. Install Frontend dependencies
```bash
cd ../frontend
npm install
```

---

## Running the Application

Start each service in its own terminal (or run `.\start-dev.ps1` on Windows):

```bash
# 1. AI-Service (:8000)
cd AI-Service
.\venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000

# 2. .NET Backend API (:5029)
cd ApiCodeReviewer
dotnet run --urls http://localhost:5029

# 3. React Frontend (:3000)
cd frontend
npm start
```

Verify health endpoints:
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5029/health` → `200 OK`
- AI-Service: `http://127.0.0.1:8000/health` → `200 OK`

---

## Environment Configuration Reference

| Variable | Service | Required | Description |
|---|---|---|---|
| `AI_PROVIDER` | AI-Service | Yes | Primary provider (`nvidia`) |
| `NVIDIA_API_KEY` | AI-Service | For live AI | NVIDIA NIM credential (**never commit**) |
| `NVIDIA_BASE_URL` | AI-Service | Yes | `https://integrate.api.nvidia.com/v1` |
| `NVIDIA_MODEL` | AI-Service | Yes | e.g. `poolside/laguna-xs-2.1` |
| `NVIDIA_FALLBACK_MODELS` | AI-Service | Optional | Comma-separated failover model list |
| `AI_TIMEOUT_SECONDS` | AI-Service | Optional | Per-attempt upstream timeout (default `25`) |
| `AI_MAX_RETRIES` | AI-Service | Optional | Transient retry count (default `1`) |
| `MongoDbSettings__ConnectionString` | Backend | Yes | MongoDB Atlas / local URI (**never commit**) |
| `JwtSettings__SecretKey` | Backend | Yes | Min 32-char HMAC signing secret (**never commit**) |
| `REACT_APP_API_URL` | Frontend | Optional | Backend base URL (default `http://localhost:5029`) |

---

## API Reference

### ASP.NET Core Backend (`:5029`)
| Method & Route | Auth | Rate Policy | Purpose |
|---|---|---|---|
| `GET /health` | Public | — | Liveness check |
| `POST /api/auth/register` | Public | `auth` | Register user account |
| `POST /api/auth/login` | Public | `auth` | Authenticate & issue JWT + cookie |
| `POST /api/auth/refresh` | Cookie | — | Rotate refresh token |
| `POST /api/auth/logout` | Public | — | Clear session & revoke token |
| `GET / PATCH /api/auth/me` | JWT | — | Get / update profile & preferences |
| `POST /api/auth/change-password` | JWT | — | Change password & revoke tokens |
| `GET / POST /api/projects` | JWT | — | List / create user projects |
| `GET / PATCH / DELETE /api/projects/{id}` | JWT | — | Manage project (ownership enforced) |
| `GET / POST / DELETE /api/projects/{id}/files` | JWT | — | Workspace file CRUD |
| `GET / POST /api/projects/{id}/workspace` | JWT | — | Restore / save workspace tab state |
| `POST /api/execute` | JWT | `execute` | Isolated Docker code execution |
| `GET / POST /api/runs`, `DELETE /api/runs/{id}` | JWT | — | Execution run history |
| `POST /api/code/analyze` | JWT | `ai` | AI static analysis + persistence |
| `POST /api/code/debug` | JWT | `ai` | AI root-cause debugging |
| `POST /api/code/autofix` | JWT | `ai` | Patch diff + `full_code` generation |
| `POST /api/code/similar-bugs` | JWT | — | ChromaDB / fallback similarity lookup |
| `POST /api/code/chat` | JWT | `ai` | Contextual AI chat |
| `GET /api/code/analyses` | JWT | — | User analysis history |

### FastAPI AI-Service (`:8000`)
`GET /health` · `POST /analyze` · `POST /debug` · `POST /autofix` · `POST /similar-bugs` · `POST /chat`

---

## Rate Limiting

Built-in ASP.NET Core fixed-window rate limiting (`System.Threading.RateLimiting`) protects sensitive endpoints and returns HTTP **`429 Too Many Requests`** JSON handled cleanly via toast in `frontend/src/services/api.js`:

| Policy | Scope | Limit | Endpoints |
|---|---|---|---|
| `auth` | Per IP | `15 req / min` | `/api/auth/register`, `/api/auth/login` |
| `ai` | Per user ID (IP fallback) | `30 req / min` | `/api/code/analyze`, `/debug`, `/autofix`, `/chat` |
| `execute` | Per user ID (IP fallback) | `20 req / min` | `/api/execute` |

---

## Keyboard Shortcuts

Press **`Ctrl+/`** (`Cmd+/` on macOS) or click the keyboard icon in the header to open the searchable reference modal.

| Shortcut (Win/Linux) | Action |
|---|---|
| `Ctrl+K` | Open command palette |
| `Ctrl+/` | Open keyboard shortcuts reference |
| `Alt+T` | Toggle dark / light theme |
| `Alt+1` / `Alt+2` / `Alt+3` / `Alt+4` | Navigate Overview / Projects / History / Settings |
| `Ctrl+Enter` | Run active file in Docker sandbox |
| `Ctrl+Shift+A` | Run AI analysis |
| `Esc` | Close active dialog, menu, or palette |

---

## Testing & Verification

```bash
# .NET xUnit unit tests (8 tests)
dotnet test ApiCodeReviewer.Tests/ApiCodeReviewer.Tests.csproj

# Backend build & vulnerability check
dotnet build ApiCodeReviewer/ApiCodeReviewer.csproj
dotnet list ApiCodeReviewer/ApiCodeReviewer.csproj package --include-transitive --vulnerable

# Python AI-Service unit tests (7 tests)
cd AI-Service && .\venv\Scripts\python.exe -m unittest test_main.py

# Frontend unit & regression tests (4 tests)
cd frontend && npm test -- --watchAll=false

# Frontend production build
cd frontend && npm run build
```

### Latest Verified Results (`1.0-rc`)
- **`.NET xUnit`:** `8/8` passed (`0` failed, `2s`)
- **`AI-Service` unit tests:** `7/7` passed (`0.201s`)
- **Frontend unit & regression tests:** `4/4` passed (`2/2` suites)
- **Frontend production build:** `Compiled successfully.` (`main.js` `159.94 kB` gzipped + lazy Three.js chunk `147.49 kB` gzipped, `0` warnings)
- **Live Java 17 Docker execution:** `JAVA_API_OK_17` (`exitCode: 0`, `6669ms`)
- **Global layout & loader centering:** `48/48` route × viewport checks (`0` overflows), `MAX_CENTER_DELTA_PX: 0` across all 8 viewports
- **Source secret scan:** `0` real secrets detected

---

## Security Architecture

- **Secrets & Repository Hygiene:** `.env`, `.env.*` (`!.env.example`), `appsettings.Development.json`, `*.pfx`, `*.key`, `*.pem`, `chroma_db/`, `frontend/build/`, and `qa-artifacts/` are excluded via `.gitignore`.
- **Auth & Ownership:** Server-side JWT validation, SHA-256 hashed rotating refresh tokens in `httpOnly` cookies, password change token revocation, `ObjectId.TryParse` checks, and user ownership enforcement on all protected resources.
- **Docker Sandbox:** `--network=none`, `--read-only`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=64`, `--memory=128m`, `--cpus=0.5`, non-root `--user 65534:65534` (6/7 runtimes), and forced `docker rm -f` cleanup on timeout.
- **AI Safety:** All model-generated content is treated as untrusted; Auto-Fix never silently overwrites source code.

---

## Troubleshooting

| Issue | Resolution |
|---|---|
| **Atlas `mongodb+srv://` DNS error on Windows** | Switch Windows IPv4 DNS to `8.8.8.8` / `1.1.1.1`, or use the non-SRV Atlas standard seedlist URI. |
| **Docker runtime pull error** | Ensure Docker Desktop is running; Java uses `eclipse-temurin:17-jdk-alpine` (deprecated `openjdk:17-slim` has been replaced). |
| **Old React favicon cached in browser** | Perform a hard refresh (`Ctrl+Shift+R`)—icons are cache-busted with `?v=6`. |
| **HTTP `429` Too Many Requests** | Wait up to 60 seconds for the fixed-window rate limiter to reset. |
| **AI response shows `fallback` badge** | Verify `NVIDIA_API_KEY` and `NVIDIA_MODEL` in `AI-Service/.env` and check `http://127.0.0.1:8000/health`. |

---

## Known Limitations & Roadmap

- **Known Limitations (Documented Honestly):**
  - `csharp` Docker runner currently cannot execute `dotnet run /tmp/script.cs` offline under `--network=none` because `.NET 10` file-based apps attempt a NuGet restore (`NU1301`). A dedicated pre-restored `inspectra-csharp-runner` image is planned.
  - Transitive advisories remain on `SharpCompress 0.30.1` (`NU1902`) and `Snappier 1.0.0` (`NU1903`) via `MongoDB.Driver 3.8.0` (Low HTTP exploitability; tracked for upstream driver bump).
- **Planned Enhancements:**
  - Pre-restored offline non-root C# runner image.
  - Persistent multi-turn AI Chat conversation history in MongoDB.
  - Custom RGB accent color editor with automated WCAG contrast validation.

---

## Documentation Index

- [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md) — Binary Intelligence logo rules, SVG inventory, palette
- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) — Arctic design tokens, typography, components
- [LOADING_SYSTEM.md](LOADING_SYSTEM.md) — Viewport-centered portal loader architecture
- [KEYBOARD_SHORTCUTS.md](KEYBOARD_SHORTCUTS.md) — Full shortcut registry
- [SECURITY_AUDIT.md](SECURITY_AUDIT.md) — OWASP review, dependency advisories, sandbox notes
- [API_AUDIT.md](API_AUDIT.md) — Backend & AI-Service endpoint inventory
- [PERFORMANCE_AUDIT.md](PERFORMANCE_AUDIT.md) — Measured latencies & bundle sizes
- [GLOBAL_LAYOUT_AUDIT.md](GLOBAL_LAYOUT_AUDIT.md) — 48-combination viewport overflow matrix
- [TEST_RESULTS.md](TEST_RESULTS.md) — Actual verification command outcomes
- [RELEASE_READINESS_REPORT.md](RELEASE_READINESS_REPORT.md) — Final release gate & Git staging proposal
- [CHANGELOG.md](CHANGELOG.md) — Version history

---

<p align="center">
  <img src="frontend/src/assets/brand/inspectra-symbol.svg" alt="Inspectra" width="24" height="24" />
  <br />
  <strong>INSPECTRA</strong> — Precision code inspection, isolated execution, and root-cause debugging.
</p>
