# Inspectra — Implementation Plan

## Completed Phases
1. **Milestone 1 — Auth, Backend Hardening & Missing Endpoints** (Completed)
   - Fixed `AuthController` `[Authorize]` namespace, hardened `JwtMiddleware`, `AuthService`, and `ExecutionController`.
   - Added `GET /health`, `POST /api/auth/change-password`, `GET/POST /api/projects/{projectId}/workspace`.
   - Added ObjectId validation and graceful MongoDB startup error handling.
2. **Milestone 2 — AI-Service Reliability & Unit Tests** (Completed)
   - Added offline rule-based engines across 7 languages, heuristic `/debug`, deterministic `/autofix`, in-memory `/similar-bugs`, typed `/chat`, and `test_main.py`.
3. **Milestone 3 — Frontend Fixes, Real Data Wiring, Tests & Docs** (Completed)
   - Fixed `CommandPalette`, `Workspace` state persistence & terminal resize, `WorkspaceEditor` fontSize preference, `History` guard, `Dashboard`/`Project` real analytics, `Settings` password change, `App.test.js`, `workspaceStore.test.js`, `README.md`.
4. **Milestone 4 — NVIDIA NIM Migration, Hardened Docker Verification & Product Polish** (Completed / Verifying Live)
   - Migrated `AI-Service` to NVIDIA NIM as primary provider (`AI_PROVIDER=nvidia`) with retry/backoff, tolerant JSON parser, transparent provider/model metadata, and automatic HTTP 410/404 model failover (`poolside/laguna-xs-2.1` verified live).
   - Fixed `[JsonPropertyName("full_code")]` deserialization bug in `AutoFixModels.cs` and extended C# AI response models.
   - Hardened `ExecutionController.cs` with `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--read-only`, `--tmpfs`, non-root `--user 65534:65534`, and `docker rm -f` timeout cleanup (all 8 live sandbox tests passed).
   - Upgraded `AiPanel.jsx` with **ProviderBadge**, **Category/Impact/CorrectedCode** display, **PatchPreview** (no silent code overwrite!), **Retrieval Mode** badge (`ChromaDB Vector` vs `In-Memory Match`), and review-findings context in Chat.
   - Created reproducible demo fixtures (`demo/sample_bugs.py`, `demo/sample_bugs.js`).

## Next Steps (Post-Demo Polish)
1. **Fix MongoDB Atlas cluster URI** in user environment variable `MongoDbSettings__ConnectionString` (currently points to deleted/unresolvable SRV hostname `_mongodb._tcp.cluster0.oj64arr.mongodb.net`).
2. **Update `NVIDIA_MODEL` in `AI-Service/.env`** from EOL `qwen/qwen2.5-coder-32b-instruct` to `poolside/laguna-xs-2.1` (or `nvidia/nemotron-3.5-lightning-30b-a3b`).
3. **Add backend xUnit test project** covering `AuthService`, `ProjectService`, and `TokenService`.
4. **Optional ChromaDB installation** (`chromadb` + `sentence-transformers`) to switch `/similar-bugs` from `in-memory` to vector RAG retrieval.
5. **Cleanup legacy unused v1 files** (`ApiService.js`, `CodeCrudService.js`, root `components/*.jsx`, `MongoService.cs`).
6. **Upgrade transitive NuGet packages** (`SharpCompress`, `Snappier`) when updated `MongoDB.Driver` releases resolve the advisories.
