# Inspectra 1.0 — API Inventory & Audit

**Date:** 2026-12-30

## 1. ASP.NET Core Backend (`http://localhost:5029`)
| Controller | Endpoints | Auth | Validation / Notes |
|---|---|---|---|
| **Health** | `GET /health` | Public | Returns service status JSON (`200 OK`) |
| **AuthController** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/me`, `POST /api/auth/change-password` | Public (login/register/refresh) / `[Authorize]` (me/change-password) | Email normalization, password policy (8+ chars, upper, digit), token revocation on password change |
| **ProjectsController** | `GET/POST /api/projects`, `GET/PATCH/DELETE /api/projects/{id}`, `GET/POST/DELETE /api/projects/{id}/files`, `GET/POST /api/projects/{id}/workspace` | `[Authorize]` | `ObjectId.TryParse` checks + user ownership enforcement |
| **ExecutionController** | `POST /api/execute` | `[Authorize]` | 7 hardened Docker runtimes (`javascript`, `typescript`, `python`, `csharp`, `java`, `go`, `rust`), 30s execution timeout, `docker rm -f` cleanup |
| **RunController** | `GET/POST /api/runs`, `DELETE /api/runs/{id}` | `[Authorize]` | User-scoped execution history persistence |
| **CodeController** | `POST /api/code/analyze`, `POST /api/code/debug`, `POST /api/code/autofix`, `POST /api/code/similar-bugs`, `POST /api/code/chat`, `GET /api/code/analyses` | `[Authorize]` | Proxies to FastAPI AI-Service; populates fallback provenance on transport errors |

## 2. Python FastAPI AI-Service (`http://127.0.0.1:8000`)
| Method & Path | Purpose | Fallback Behavior |
|---|---|---|
| `GET /health` | Service, NVIDIA provider, and ChromaDB status | N/A |
| `POST /analyze` | Structured JSON bug/security/quality analysis | Rule-based 7-language fallback (`isFallback: true`) |
| `POST /debug` | Root-cause diagnosis and corrected snippet | Heuristic fallback |
| `POST /autofix` | Patch diff + `full_code` generation | Clear fallback message |
| `POST /similar-bugs` | ChromaDB vector lookup (`onnx-default/all-MiniLM-L6-v2`) | In-memory matcher (`retrievalMode: "in-memory"`) |
| `POST /chat` | Contextual Q&A with review findings | Explicit unavailable response |
