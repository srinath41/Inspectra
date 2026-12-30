# Inspectra — Setup Guide

## Prerequisites

- **.NET SDK 10.0+**
- **Node.js 20+** and `npm`
- **Python 3.11+**
- **MongoDB** (local `mongodb://127.0.0.1:27017` OR a live MongoDB Atlas cluster)
- **Docker Desktop** (for sandboxed code execution)
- **NVIDIA NIM API Key** (optional; offline fallback works without one)

## 1. Configure AI Service (`AI-Service/.env`)

Copy `AI-Service/.env.example` to `AI-Service/.env` (do not commit `.env`):

```env
AI_PROVIDER=nvidia
NVIDIA_API_KEY=<your-nvidia-nim-key>
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
NVIDIA_MODEL=poolside/laguna-xs-2.1
AI_TIMEOUT_SECONDS=60
AI_MAX_RETRIES=2
```

> **Note on NVIDIA NIM model deprecation:** `qwen/qwen2.5-coder-32b-instruct` reached EOL on NVIDIA NIM on `2026-05-12` (returns HTTP `410`). Update `NVIDIA_MODEL` to a live model such as `poolside/laguna-xs-2.1`, `nvidia/nemotron-3.5-lightning-30b-a3b`, or `thinkingmachines/inkling-2-mini`. Inspectra also auto-fails over on HTTP `410`/`404` if an EOL model is configured.

Install dependencies (if setting up fresh):

```powershell
cd AI-Service
python -m venv venv
.\venv\Scripts\activate.ps1
pip install -r requirements.txt
```

## 2. Configure Backend API (`ApiCodeReviewer`)

Set configuration via environment variables (recommended) or `appsettings.Development.json`:

```powershell
# Example (local MongoDB):
$env:MongoDbSettings__ConnectionString = "mongodb://127.0.0.1:27017"

# Example (MongoDB Atlas — replace with an active cluster URI):
# $env:MongoDbSettings__ConnectionString = "mongodb+srv://<user>:<password>@<active-cluster>.mongodb.net/?retryWrites=true&w=majority"

# Optional overrides:
$env:JwtSettings__SecretKey = "<strong-random-secret-min-32-chars>"
$env:AiService__BaseUrl = "http://localhost:8000"
```

## 3. Configure Frontend (`frontend`)

```powershell
cd frontend
npm install
```

Optional environment variable (`frontend/.env`):
```env
REACT_APP_API_URL=http://localhost:5029
```

## 4. Start All Services

From `Inspectra/`:

```powershell
.\start-dev.ps1
```

| Service | URL |
|---|---|
| AI Service Health | `http://localhost:8000/health` |
| Backend API Health | `http://localhost:5029/health` |
| Backend Swagger (Dev) | `http://localhost:5029/swagger` |
| Frontend App | `http://localhost:3000` |

## 5. Run Verification Commands

```powershell
# Backend build
dotnet build ApiCodeReviewer/ApiCodeReviewer.csproj

# AI Service unit tests
cd AI-Service
.\venv\Scripts\python.exe -m unittest test_main.py -v

# Frontend tests & production build
cd frontend
$env:CI='true'; npm test -- --watchAll=false
npm run build
```
