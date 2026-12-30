# Inspectra — API Documentation

Base URL (Backend API): `http://localhost:5029`  
Base URL (AI Service): `http://localhost:8000`

All protected backend endpoints require `Authorization: Bearer <accessToken>`.

---

## Health Checks

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/health` (Backend) | No | Returns `{ status, service, environment, timestamp }` |
| `GET` | `/health` (AI Service) | No | Returns `{ status, version, provider, model, llmConfigured, nvidia, openai, chromadb, bug_patterns, similar_bugs_mode }` |

---

## Authentication (`/api/auth`)

| Method | Path | Auth | Request Body | Response |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | No | `{ displayName, email, password }` | `200 { accessToken, user }` + sets `HttpOnly refreshToken` cookie |
| `POST` | `/api/auth/login` | No | `{ email, password }` | `200 { accessToken, user }` + sets `HttpOnly refreshToken` cookie |
| `POST` | `/api/auth/refresh` | Cookie | `{}` | `200 { accessToken, user }` (rotates refresh token) |
| `POST` | `/api/auth/logout` | Cookie | `{}` | `200 { message }` (revokes refresh token, clears cookie) |
| `GET` | `/api/auth/me` | Bearer | — | `200 UserDto` |
| `PATCH` | `/api/auth/me` | Bearer | `{ displayName?, avatarUrl?, preferences? }` | `200 UserDto` |
| `POST` | `/api/auth/change-password` | Bearer | `{ currentPassword, newPassword }` | `200 { message }` (revokes all refresh tokens) |

---

## Projects, Files & Workspace (`/api/projects`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/projects` | Bearer | List current user's projects |
| `POST` | `/api/projects` | Bearer | Create project (`{ name, description?, language, isPublic?, tags? }`) |
| `GET` | `/api/projects/{id}` | Bearer | Get single project (`404` if missing or unauthorized) |
| `PATCH` | `/api/projects/{id}` | Bearer | Update project metadata |
| `DELETE` | `/api/projects/{id}` | Bearer | Delete project + associated files & workspace states |
| `GET` | `/api/projects/{projectId}/files` | Bearer | List project files (`404` if project missing/unauthorized) |
| `POST` | `/api/projects/{projectId}/files` | Bearer | Create or upsert file (`{ path, name, content, language }`) |
| `PATCH` | `/api/projects/{projectId}/files/{fileId}` | Bearer | Update file content/name/path/language |
| `DELETE` | `/api/projects/{projectId}/files/{fileId}` | Bearer | Delete file |
| `GET` | `/api/projects/{projectId}/workspace` | Bearer | Retrieve persisted workspace UI state (`openTabs`, `activeFileId`, `isTerminalOpen`, `aiPanelOpen`, `aiTab`) |
| `POST` | `/api/projects/{projectId}/workspace` | Bearer | Upsert persisted workspace UI state |

---

## Code Intelligence (`/api/code`)

All AI responses include transparent provenance metadata: `provider`, `model`, `isFallback`, and `fallbackReason`.

### `POST /api/code/analyze` (Bearer)
Request: `{ code, language, projectId?, context?: { fileName? } }`  
Response:
```json
{
  "bugs": [{
    "title": "SQL Injection via f-string",
    "text": "...",
    "severity": "critical",
    "category": "security",
    "fileName": "sample_bugs.py",
    "line": 10,
    "confidence": 95,
    "explanation": "...",
    "impact": "...",
    "suggestion": "...",
    "correctedCode": "cursor.execute('SELECT ... WHERE username = %s', (username,))"
  }],
  "optimizations": [],
  "score": 62,
  "explanation": "...",
  "mode": "nvidia",
  "provider": "nvidia",
  "model": "poolside/laguna-xs-2.1",
  "isFallback": false,
  "fallbackReason": null
}
```

### `POST /api/code/debug` (Bearer)
Request: `{ code, language, runtimeOutput, stackTrace, projectId? }`  
Response: `{ rootCause, confidence, severity, explanation, suggestedFix: { before, after } | null, improvedCode, provider, model, isFallback, fallbackReason }`

### `POST /api/code/autofix` (Bearer)
Request: `{ code, language, issue, issueId? }`  
Response: `{ explanation, confidence, diff: { original, replacement }, full_code, provider, model, isFallback, fallbackReason }`

### `POST /api/code/similar-bugs` (Bearer)
Request: `{ errorMessage, stackTrace, code }`  
Response: `{ matches: [{ bugId, description, similarityScore, solution, referenceUrl }], retrievalMode: "chromadb" | "in-memory", isFallback, corpusSize }`

### `POST /api/code/chat` (Bearer)
Request: `{ messages: [{ role, content }], workspaceContext: { code, language, fileName, projectName, findings? } }`  
Response: `{ message, role: "assistant", provider, model, isFallback, fallbackReason }`

### `GET /api/code/analyses?projectId=<optional>` (Bearer)
Returns up to 50 recent persisted `AnalysisRecord` documents for the authenticated user.

---

## Sandboxed Execution & Run History

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/execute` | Bearer | Execute code in isolated Docker container (`{ code, language }`) → `{ output, error, exitCode, language, duration }` |
| `POST` | `/api/run/save` | Bearer | Persist run record (`{ projectId?, code, language, analysis?, output?, error? }`) |
| `GET` | `/api/run/history?projectId=<optional>` | Bearer | Retrieve up to 100 recent runs |
| `GET` | `/api/run/{id}` | Bearer | Retrieve single run (`404` if invalid/missing/unowned) |
| `DELETE` | `/api/run/{id}` | Bearer | Delete run owned by current user |
