# Inspectra 1.0 — Keyboard Shortcuts Reference

Registry source: `frontend/src/utils/shortcuts.js`  
UI reference modal: `frontend/src/components/layout/ShortcutsModal.jsx` (press **`Ctrl+/`** or click the keyboard icon in the top bar).

| Category | Combination (Win/Linux) | Combination (macOS) | Action |
|---|---|---|---|
| **Global** | `Ctrl+K` | `Cmd+K` | Open command palette |
| **Global** | `Ctrl+/` | `Cmd+/` | Open keyboard shortcuts reference |
| **Global** | `Alt+T` | `Alt+T` | Toggle dark / light theme |
| **Global** | `Esc` | `Esc` | Close active dialog, menu, or palette |
| **Navigation** | `Alt+1` | `Alt+1` | Go to Overview |
| **Navigation** | `Alt+2` | `Alt+2` | Go to Projects |
| **Navigation** | `Alt+3` | `Alt+3` | Go to History |
| **Navigation** | `Alt+4` | `Alt+4` | Go to Settings |
| **Workspace** | `Ctrl+Enter` | `Cmd+Enter` | Run active file in Docker sandbox |
| **Workspace** | `Ctrl+Shift+A` | `Cmd+Shift+A` | Run AI code analysis |
| **Editor** | `Ctrl+F` / `Ctrl+H` / `Ctrl+Z` | `Cmd+F` / `Cmd+H` / `Cmd+Z` | Native Monaco Find / Replace / Undo |

*All global single-key/Alt shortcuts respect `<input>`, `<textarea>`, `<select>`, `contentEditable`, and Monaco editor focus so normal typing is never intercepted.*
