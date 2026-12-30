# Inspectra 1.0 — Security Audit

**Date:** 2026-12-30  
**Scope:** Full-stack OWASP & API Security review across `frontend/`, `ApiCodeReviewer/`, and `AI-Service/`.

## 1. Secret & Credential Inspection
- **Source tree scan:** Checked `.cs`, `appsettings.json`, `main.py`, `.js`, and `.jsx` for `nvapi-*`, `mongodb+srv://*`, and `sk-*`.
  - **Result:** **0 real secrets found.** The single match (`AI-Service/main.py:38`) was classified as a comment/placeholder.
- **`.gitignore` hardening:** Excluded `.env`, `.env.*` (`!.env.example`), `appsettings.Development.json`, `*.pfx`, `*.key`, `*.pem`, `AI-Service/chroma_db/`, `frontend/build/`, and `qa-artifacts/`.

## 2. Dependency Vulnerability Check
- Command: `dotnet list ApiCodeReviewer/ApiCodeReviewer.csproj package --include-transitive --vulnerable`
- **Direct packages:** **No vulnerable direct packages.**
- **Transitive advisories (via `MongoDB.Driver 3.8.0`):**
  - `SharpCompress 0.30.1` — **Moderate** (`NU1902`, https://github.com/advisories/GHSA-6c8g-7p36-r338)
  - `Snappier 1.0.0` — **High** (`NU1903`, https://github.com/advisories/GHSA-pggp-6c3x-2xmx)
  - **Exploitability assessment:** Low via Inspectra HTTP inputs. Both packages are optional MongoDB wire-protocol compression codecs; Inspectra does not parse untrusted user-uploaded archives or Snappy streams.
  - **Recommended remediation:** Upgrade `MongoDB.Driver` in a future minor release once upstream updates these transitive dependencies rather than forcing unvalidated overrides during release freeze.

## 3. Verified Security Controls
| Area | Control | Status |
|---|---|---|
| **Auth / JWT** | Custom `ApiCodeReviewer.Infrastructure.Authorize`, refresh token rotation, password revocation on change | **PASS** |
| **Error Handling** | `ExceptionMiddleware` returns structured errors without leaking stack traces | **PASS** |
| **Ownership** | `ObjectId.TryParse` validation + server-side user ownership checks on projects/runs/analyses | **PASS** |
| **Docker Sandbox** | `--network=none`, `--read-only`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=64`, `--memory=128m`, `--cpus=0.5`, non-root `65534:65534` (6/7 runtimes), `docker rm -f` timeout cleanup | **PASS** (Java 17 verified live: `JAVA_API_OK_17`) |
| **AI Output Safety** | All model output treated as untrusted; Auto-Fix displays explicit diff before applying; never auto-executes patches | **PASS** |
| **XSS / Rendering** | Standard React escaping; zero `dangerouslySetInnerHTML` usage in chat/findings UI | **PASS** |

## 4. Known Limitations / Remaining Risks
- **Medium (C# Offline Sandbox Runner):** Investigation of `mcr.microsoft.com/dotnet/sdk:10.0-alpine` confirmed that `--user 65534:65534` works with writable `/tmp`, but `.NET 10` file-based `dotnet run /tmp/script.cs` generates a synthetic `.csproj` under `/tmp/.local/share/dotnet/runfile/` and attempts a NuGet restore (`NU1301` under `--network=none`; `NETSDK1004` with `--no-restore`). Network isolation was **not** weakened. Recommended follow-up: build a tiny pre-restored `inspectra-csharp-runner` image for offline non-root C# execution.
- **Rate Limiting (Resolved):** Built-in ASP.NET Core fixed-window rate limiting is now enabled on `auth` (`15 req/min` per IP), `ai` (`30 req/min` per user/IP), and `execute` (`20 req/min` per user/IP), returning HTTP `429` JSON handled cleanly in `frontend/src/services/api.js`.
- **Low:** React dev server shows standard `webpack-dev-server` deprecation notices (development only; unaffected in production build).
