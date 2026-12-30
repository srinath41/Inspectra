#!/usr/bin/env pwsh
# ─── Inspectra Startup Script ──────────────────────────────────────────────────
# Starts all three services: AI-Service, Backend API, and Frontend
# Usage: .\start-dev.ps1

Write-Host "🚀 Starting Inspectra Development Stack" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor DarkGray

$ROOT = $PSScriptRoot

# ─── 1. Python AI Service ──────────────────────────────────────────────────────
Write-Host ""
Write-Host "① Starting Python AI Service (port 8000)..." -ForegroundColor Yellow
$aiServicePath = Join-Path $ROOT "AI-Service"
$aiProcess = Start-Process -FilePath "powershell" -ArgumentList @(
    "-NoExit",
    "-Command",
    "cd '$aiServicePath'; if (Test-Path '.\venv\Scripts\activate.ps1') { .\venv\Scripts\activate.ps1 }; uvicorn main:app --reload --host 0.0.0.0 --port 8000"
) -PassThru

Write-Host "   PID: $($aiProcess.Id)" -ForegroundColor DarkGray

# ─── 2. .NET Backend ──────────────────────────────────────────────────────────
Write-Host ""
Write-Host "② Starting .NET Backend API (port 5029)..." -ForegroundColor Yellow
$apiPath = Join-Path $ROOT "ApiCodeReviewer"
$apiProcess = Start-Process -FilePath "powershell" -ArgumentList @(
    "-NoExit",
    "-Command",
    "cd '$apiPath'; dotnet run"
) -PassThru

Write-Host "   PID: $($apiProcess.Id)" -ForegroundColor DarkGray

# ─── 3. React Frontend ────────────────────────────────────────────────────────
Write-Host ""
Write-Host "③ Starting React Frontend (port 3000)..." -ForegroundColor Yellow
$frontendPath = Join-Path $ROOT "frontend"
$frontendProcess = Start-Process -FilePath "powershell" -ArgumentList @(
    "-NoExit",
    "-Command",
    "cd '$frontendPath'; npm start"
) -PassThru

Write-Host "   PID: $($frontendProcess.Id)" -ForegroundColor DarkGray

# ─── Summary ──────────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "========================================" -ForegroundColor DarkGray
Write-Host "✅ All services started!" -ForegroundColor Green
Write-Host ""
Write-Host "  📦 AI Service:  http://localhost:8000/health" -ForegroundColor White
Write-Host "  🔧 Backend API: http://localhost:5029/swagger" -ForegroundColor White
Write-Host "  🌐 Frontend:    http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C in each window to stop the services." -ForegroundColor DarkGray
