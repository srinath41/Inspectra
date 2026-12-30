# Inspectra — System Architecture

Inspectra is a three-tier AI-assisted code review, sandboxed execution, and debugging platform.

```mermaid
flowchart LR
  UI["React 19 Frontend\n(Monaco · Zustand · Tailwind)\n:3000"] --> API[".NET 10 Web API\n(JWT · MongoDB · Docker)\n:5029"]
  API --> DB[("MongoDB / Atlas\nUsers · Projects · Files\nWorkspaceStates · Runs · Analyses")]
  API --> DOCKER["Docker Engine\n(Isolated Non-Root Containers)\n--network=none --read-only"]
  API --> AI["Python FastAPI AI-Service\n:8000"]
  AI --> NIM["NVIDIA NIM API\n(OpenAI-Compatible)\nPrimary LLM Provider"]
  AI --> FALLBACK["Offline Rule-Based Engine\n+ In-Memory Bug Matcher\n(ChromaDB optional)"]
```

## Components

### 1. Frontend (`frontend/`)
- **Stack:** React 19 (Create React App), React Router 6, Zustand (state), Axios (auto-refresh JWT interceptor), Monaco Editor, Tailwind CSS, Framer Motion.
- **Key Views:** `Login`, `Signup`, `Dashboard`, `Projects`, `Project`, `Workspace` (Explorer, TabBar, Monaco Editor, resizable Terminal, AI Intelligence Panel), `History`, `Settings`, `CommandPalette` (`Ctrl+K`).
- **Safety & UX:**
  - Access token is held in memory only; refresh token lives in an `HttpOnly` cookie.
  - Auto-Fix never overwrites editor code silently — users inspect a unified diff preview with explicit **Apply Fix / Dismiss** actions.
  - Every AI card displays a transparent **Provider Badge** (`NVIDIA · <model>` vs `Offline Fallback · rule-based`) and Similar Bugs displays its exact **Retrieval Mode** (`ChromaDB Vector` vs `In-Memory Match`).

### 2. Backend API (`ApiCodeReviewer/`)
- **Stack:** .NET 10 ASP.NET Core Web API, `MongoDB.Driver 3.8`, `System.IdentityModel.Tokens.Jwt`.
- **Middleware Pipeline:** `ExceptionMiddleware` (structured JSON errors, never leaks stack traces in prod) → Swagger (dev) → CORS (`AllowFrontend` with credentials) → `JwtMiddleware` (`MapInboundClaims = false`, `Bearer` token validation) → Controllers.
- **Collections & Indexes (`MongoDbContext`):**
  - `Users` (unique index on `Email`)
  - `RefreshTokens` (index on `UserId`, SHA-256 hashed tokens, rotation & revocation)
  - `Projects` (index on `UserId`)
  - `WorkspaceFiles` (index on `ProjectId`)
  - `WorkspaceStates` (unique compound index on `ProjectId + UserId`)
  - `Runs` (execution outputs + optional linked `AIResponse`)
  - `Analyses` (structured AI review records)
- **Docker Sandbox (`ExecutionController`):**
  - Requires authenticated JWT (`[Authorize]`).
  - Enforces `--rm`, `--memory=128m`, `--cpus=0.5`, `--pids-limit=64`, `--network=none`, `--read-only`, `--tmpfs /tmp:...`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, read-only bind mount (`:ro`), non-root `--user 65534:65534` (where supported by runtime), 30s timeout, and explicit `docker rm -f` cleanup on timeout.
  - Verified runtimes cached locally: `python:3.11-alpine`, `node:18-alpine`. Configured: `csharp`, `java`, `go`, `rust`, `typescript` (note: offline `--network=none` prevents `npx` downloads for TS).

### 3. AI Service (`AI-Service/`)
- **Stack:** Python 3.11, FastAPI, Pydantic v2, `openai` SDK (configured against NVIDIA NIM's OpenAI-compatible endpoint).
- **Provider Strategy:**
  - Primary: `AI_PROVIDER=nvidia` using `NVIDIA_API_KEY`, `NVIDIA_BASE_URL`, `NVIDIA_MODEL`.
  - Retry & resilience: exponential backoff on HTTP 429/5xx/timeouts, automatic removal of `response_format` if unsupported, tolerant JSON extraction (`_extract_json_object` for fenced/prefixed JSON), and **automatic model failover on HTTP 410/404** (e.g., if `qwen/qwen2.5-coder-32b-instruct` returns 410 EOL, switches cleanly to live verified NVIDIA models such as `poolside/laguna-xs-2.1`, `nvidia/nemotron-3.5-lightning-30b-a3b`, or `thinkingmachines/inkling-2-mini`).
  - Explicit fallback: when no key is set or all LLM calls fail, deterministic offline rule-based engines run and clearly mark `isFallback: true`, `provider: "fallback"`, and `fallbackReason`.
- **Similar Bugs Retrieval:** Uses ChromaDB vector search when `chromadb` + `sentence-transformers` are installed; otherwise uses an in-memory cosine-similarity matcher over 14 curated patterns and reports `retrievalMode: "in-memory"`.
