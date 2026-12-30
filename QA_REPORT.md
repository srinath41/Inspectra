# Inspectra RC1.0 — QA Report

**Date:** 2026-12-26  
**Environment:** Real Google Chrome (Playwright) · .NET 10 Web API (`:5029`) · Python FastAPI AI-Service (`:8000`) · React 19 Frontend (`:3000`) · **MongoDB Atlas (`cluster0.oj64arr.mongodb.net`)** · **NVIDIA NIM (`poolside/laguna-xs-2.1`)** · **ChromaDB (`onnx-default/all-MiniLM-L6-v2`)** · **Docker Desktop (`29.4.1`)**

---

## Executive Summary

Inspectra RC1.0 **passed full real-browser end-to-end QA (`2/2` Playwright specs, `0` uncaught page errors, `0` unexpected HTTP ≥400 responses)** against every real backing service. Real browser testing uncovered and resolved **5 genuine product bugs** (2 P1, 3 P2) that API/unit tests could not catch.

| Component | Status | Verification Evidence |
|---|---|---|
| **MongoDB Atlas** | **PASS (LIVE)** | Authenticated via non-SRV Atlas seedlist (`ac-mouvymj-shard-00-00/01/02.oj64arr.mongodb.net:27017`); all 5 indexes initialized; signup, login, refresh, projects, files, workspace state, runs, analyses, and settings persisted cleanly. *(Note: default Windows DNS still fails SRV lookup — see `PROJECT_STATUS.md`.)* |
| **NVIDIA NIM AI** | **PASS (LIVE)** | `provider=nvidia`, `model=poolside/laguna-xs-2.1`, `isFallback=False` verified in real Chrome across `/analyze` (`Score: 45/100`, 4 real bugs), `/debug` (`ZeroDivisionError`, 100% confidence), `/autofix` (unified diff preview + Apply/Dismiss), and `/chat`. |
| **ChromaDB Vector RAG** | **PASS (LIVE)** | `chromadb 1.5.9` + `tokenizers 0.23.3` + `onnx-default/all-MiniLM-L6-v2` (14 persisted patterns). Browser Debug tab displayed **`ChromaDB Vector`** badge and matched **`BUG-112 (83.3% match)`**. |
| **Docker Sandbox** | **PASS (LIVE)** | Python error (`ZeroDivisionError: division by zero`), Python success (`INSPECTRA_QA_OK 42`, exit `0`), non-root `UID 65534`, read-only FS, `--network=none`, timeout cleanup with 0 leftover containers. |
| **Playwright E2E (Chrome)** | **PASS (`2/2`, `1.9m`)** | `auth.spec.js` (`6.2s`), `full-qa-workflow.spec.js` (`1.8m`), synthetic QA project deleted cleanly (`deleted=true`). |

---

## Artifacts Generated

- **Screenshots:** [`qa-artifacts/screenshots/`](qa-artifacts/screenshots/) (`01-login-page.png` through `15-dashboard-1024x768.png`)
- **Playwright HTML Report:** [`qa-artifacts/playwright-report/`](qa-artifacts/playwright-report/)
- **Automated Tests:** [`tests/e2e/auth.spec.js`](tests/e2e/auth.spec.js), [`tests/e2e/full-qa-workflow.spec.js`](tests/e2e/full-qa-workflow.spec.js)

## Known Non-Blocking Backlog Items
- `BUG-QA-006` (P3): Switching active files in `Workspace` keeps the previous file's `analysis` card visible until re-analyzed, so saving a subsequent run on another file can attach the prior file's analysis score in `History`.
- Local/ISP default DNS still fails SRV lookup for `cluster0.oj64arr.mongodb.net` (switch Windows IPv4 DNS to `8.8.8.8` / `1.1.1.1` or use the non-SRV Atlas seedlist URI permanently).
- TypeScript execution inside `--network=none` containers requires a custom image with `ts-node` pre-installed.
- No `.NET` xUnit test project yet; 2 transitive NuGet warnings remain (`SharpCompress 0.30.1`, `Snappier 1.0.0`).

**Recommendation:** **Ready for live RC1.0 demonstration.**
