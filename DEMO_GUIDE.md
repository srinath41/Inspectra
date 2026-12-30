# Inspectra — End-to-End Demo Guide

This guide walks through a complete, interview-ready demonstration of Inspectra using realistic buggy sample files in [`demo/`](demo/).

## Prerequisites
1. Local MongoDB running (`mongodb://127.0.0.1:27017`) **OR** MongoDB Atlas once local DNS resolves `cluster0.oj64arr.mongodb.net` (set Windows IPv4 DNS to `8.8.8.8` / `1.1.1.1`, or use Atlas's standard non-SRV seedlist URI).
2. Docker Desktop running (images `python:3.11-alpine` and `node:18-alpine` pre-cached).
3. `AI-Service/.env` configured with `AI_PROVIDER=nvidia`, `NVIDIA_API_KEY`, `NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1`, and `NVIDIA_MODEL=poolside/laguna-xs-2.1`.
4. ChromaDB vector index active in `AI-Service/chroma_db` (`chromadb 1.5.9` + `tokenizers 0.23.3`, built-in ONNX `all-MiniLM-L6-v2` cached locally).

## Start the Stack
```powershell
.\start-dev.ps1
```
Verify health:
- `http://localhost:8000/health` → `provider: "nvidia"`, `model: "poolside/laguna-xs-2.1"`, `similar_bugs_mode: "chromadb"`, `chromadb_embedder: "onnx-default/all-MiniLM-L6-v2"`
- `http://localhost:5029/health` → `status: "ok"`
- `http://localhost:3000` → Inspectra Sign In page

## Step-by-Step Walkthrough

1. **Register & Sign In:** Open `http://localhost:3000/signup`, create an account (e.g., `demo@inspectra.dev`), confirm redirect to **Dashboard**.
2. **Create a Project:** Go to **Projects → New Project** → name it `Security Demo`, language `Python`, click **Create Project**.
3. **Open Workspace & Add Demo Files:** Click **Open Workspace**. Create `sample_bugs.py` and `sample_bugs.js` using the contents of:
   - [`demo/sample_bugs.py`](demo/sample_bugs.py) (SQL injection, mutable default arg, bare `except:`, `ZeroDivisionError`)
   - [`demo/sample_bugs.js`](demo/sample_bugs.js) (`var`, loose equality `==`, `eval()` injection, null dereference)
4. **Execute in Docker Sandbox:** Click **Run** (`Ctrl+Enter`) on `sample_bugs.py`.
   - Confirm isolated execution returns `ZeroDivisionError: division by zero` in the Terminal.
   - Confirm **Debug** tab opens automatically with root cause, confidence bar, explanation, provider badge, and **Similar Bug Patterns** (`In-Memory Match` or `ChromaDB Vector` badge).
5. **Run AI Code Analysis:** Click **AI Analyze** (`Ctrl+Shift+A`).
   - Confirm quality score, **Provider Badge** (`NVIDIA · poolside/laguna-xs-2.1` or `Offline Fallback · rule-based`), and structured findings with **Severity**, **Category** (Security / Bug / Quality / Maintainability), **Line**, **Explanation**, **Impact**, **Suggested Fix**, and **Corrected Code**.
6. **Preview & Apply Auto-Fix (No Silent Overwrite):**
   - Switch to `sample_bugs.js`, run **AI Analyze**, expand the `==` finding, and click **Preview Fix**.
   - Inspect the unified `-` / `+` diff and click **Apply Fix** to explicitly update the editor (or **Dismiss** to reject).
7. **Follow-Up via AI Chat:**
   - Open the **Chat** tab and ask: *"What is the highest-severity risk in this file and how should I refactor it?"*
   - Verify the response references the active file, code, and review findings.
8. **Review History & Dashboard Analytics:**
   - Open **History** to inspect saved runs (code, stdout, stderr, linked AI analysis score/issues).
   - Open **Dashboard** to confirm real **Projects**, **Total Runs**, **Bugs Detected**, and **Avg Score** metrics update from MongoDB.
9. **Persistence Check:** Restart `start-dev.ps1`, refresh the browser, and confirm the project, open tabs, analyses, and run history persist.
