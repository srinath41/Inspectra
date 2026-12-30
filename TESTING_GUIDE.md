# Inspectra — Testing Guide

## 1. Backend Build (.NET 10)
```powershell
dotnet build ApiCodeReviewer/ApiCodeReviewer.csproj --no-restore --nologo
```

## 2. AI Service Unit Tests (Python)
```powershell
cd AI-Service
.\venv\Scripts\python.exe -m unittest test_main.py -v
```

## 3. Frontend Unit Tests & Production Build (React)
```powershell
cd frontend
$env:CI='true'; npm test -- --watchAll=false
npm run build
```

## 4. Playwright Real-Browser E2E Tests (Chrome)
With all three services running (`http://localhost:3000`, `http://localhost:5029`, `http://localhost:8000`):

```powershell
cd tests/e2e
npm install
npx playwright test
```

View the generated HTML report:
```powershell
npx playwright show-report ../../qa-artifacts/playwright-report
```

## Notes
- Playwright uses your locally installed Google Chrome (`channel: 'chrome'`).
- Browser tests create a unique synthetic account (`inspectra.qa.<timestamp>@example.com`) and clean up the synthetic QA project automatically after completion.
- Screenshots and traces are written to `qa-artifacts/`. Never commit credentials or private source code into test artifacts.
