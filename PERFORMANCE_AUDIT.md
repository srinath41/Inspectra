# Inspectra 1.0 — Performance & Reliability Audit

**Date:** 2026-12-30

## 1. Measured Baselines
| Metric | Measured Value | Notes |
|---|---|---|
| **AI `/analyze` (small JS)** | `7.17s` | NVIDIA NIM `poolside/laguna-xs-2.1`, compact JSON prompt (`max_tokens=900`) |
| **AI `/analyze` (medium Py)** | `9.74s` | Reduced from `>41s` timeout (over 4× speedup) |
| **AI `/analyze` (multi-file)** | `16.07s` | Genuine NVIDIA response, `isFallback=false` |
| **AI `/debug`** | `8.92s` | Root-cause analysis for `ZeroDivisionError` |
| **AI `/autofix`** | `6.05s` | Diff + `full_code` patch returned |
| **AI `/chat` (via .NET)** | `2.56s` | Direct conversational response |
| **ChromaDB `/similar-bugs`** | `0.47s–0.55s` | Local ONNX `all-MiniLM-L6-v2` across 14 patterns |
| **Docker Java 17 Execution** | `6.67s` | Cold container start + single-file JEP 330 launch (`JAVA_API_OK_17`) |
| **Frontend JS Bundle (gzip)** | `156.58 kB` | Prior production build (`main.0b4d1271.js`, code-split by route) |
| **Frontend CSS Bundle (gzip)** | `6.87 kB` | `main.0a8bf207.css` |

## 2. Caching & State Hygiene
- **Theme & Preset Persistence:** Stored locally (`inspectra-theme`, `inspectra-preset`) with safe fallback to **Arctic — Slate & Mint**.
- **Per-File Analysis Isolation:** `workspaceStore.analysisByFile` prevents stale findings or scores from leaking across file tabs (`BUG-QA-006`).
- **Docker Image Cache:** `ExecutionController._pulledImages` caches verified local images in-memory; failed pulls are never cached so transient failures recover on retry.
- **No cross-user AI response caching:** Requests are always scoped to the authenticated user context.
