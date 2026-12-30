# Inspectra RC1.0 — Browser Test Results

**Runner:** Playwright `^1.50.0` with installed Google Chrome (`headless: true`, `1440x900` + `1024x768` responsive check)  
**Target Stack:** React `:3000` · .NET 10 `:5029` (live **MongoDB Atlas**) · FastAPI `:8000` (live **NVIDIA NIM `poolside/laguna-xs-2.1`** + live **ChromaDB `onnx-default/all-MiniLM-L6-v2`**) · **Docker Desktop `29.4.1`**

---

## Summary

| Spec | Duration | Status | Notes |
|---|---|---|---|
| `tests/e2e/auth.spec.js` | `6.2s` | **PASS** | Redirects unauthenticated users, validates empty/weak forms, rejects invalid credentials with readable error (no reload loop). |
| `tests/e2e/full-qa-workflow.spec.js` | `1.8m` | **PASS** | Complete 17-step live user journey from signup through Atlas persistence, Docker runs, NVIDIA Analyze/Debug/Auto-Fix/Chat, ChromaDB Similar Bugs, History, Dashboard real metrics, Settings save, responsive viewport, and synthetic project cleanup (`deleted=true`). |

**Diagnostics:** `pageErrors = 0` · `badResponses = 0` · `consoleErrors = 2` (both expected unauthenticated `/api/auth/refresh` 401 checks on initial `/signup` and page reload).

## Screenshot Inventory (`qa-artifacts/screenshots/`)

| File | Verified Screen / Feature |
|---|---|
| `01-login-page.png` | Sign In screen (fixed input icon padding) |
| `02-signup-page.png` | Create Account screen |
| `03-dashboard-empty.png` | Fresh QA user Dashboard empty state |
| `04-project-details.png` | Created `Inspectra QA Demo` project details |
| `05-workspace-loaded.png` | Workspace with Explorer, TabBar, Monaco editor, Terminal |
| `06-docker-execution-error.png` | Docker execution triggering `ZeroDivisionError` |
| `07-ai-debug-chromadb.png` | Live `NVIDIA · poolside/laguna-xs-2.1` Debug tab + `ChromaDB Vector` (`BUG-112`, `83.3% match`) |
| `08-ai-analysis-nvidia.png` | Live `NVIDIA · poolside/laguna-xs-2.1` Analysis (`45/100`, 4 Issues + 2 Suggestions) |
| `09-autofix-diff-preview.png` | Expanded `SQL Injection` finding + `Suggested Patch Preview` diff |
| `10-ai-chat-nvidia.png` | Applied Auto-Fix (`===`) + live NVIDIA Chat explaining `eval()` injection |
| `11-docker-execution-success.png` | Docker execution success (`INSPECTRA_QA_OK 42`, exit `0`) |
| `12-history-page.png` | Persisted run history from MongoDB Atlas |
| `13-dashboard-populated.png` | Real persisted metrics (`1` Project, `2` Runs, `5` Bugs, `56/100` Avg Score) |
| `14-settings-page.png` | Profile update saved to MongoDB Atlas |
| `15-dashboard-1024x768.png` | Responsive viewport check (`1024x768`) |
