/**
 * Central Keyboard Shortcut Registry for Inspectra.
 * Respects editable inputs and Monaco editor focus so typing is never intercepted.
 */
export const isMac =
  typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform || '');

export const MOD_LABEL = isMac ? 'Cmd' : 'Ctrl';

export const SHORTCUTS = [
  // Global
  { id: 'command-palette', category: 'Global', keys: [MOD_LABEL, 'K'], description: 'Open command palette', scope: 'global' },
  { id: 'shortcuts-help', category: 'Global', keys: [MOD_LABEL, '/'], description: 'Open keyboard shortcuts reference', scope: 'global' },
  { id: 'toggle-theme', category: 'Global', keys: ['Alt', 'T'], description: 'Toggle dark / light theme', scope: 'global' },
  { id: 'close-overlay', category: 'Global', keys: ['Esc'], description: 'Close active dialog, menu, or palette', scope: 'global' },

  // Navigation
  { id: 'nav-dashboard', category: 'Navigation', keys: ['Alt', '1'], description: 'Go to Overview', scope: 'global', path: '/dashboard' },
  { id: 'nav-projects', category: 'Navigation', keys: ['Alt', '2'], description: 'Go to Projects', scope: 'global', path: '/projects' },
  { id: 'nav-history', category: 'Navigation', keys: ['Alt', '3'], description: 'Go to History', scope: 'global', path: '/history' },
  { id: 'nav-settings', category: 'Navigation', keys: ['Alt', '4'], description: 'Go to Settings', scope: 'global', path: '/settings' },

  // Workspace
  { id: 'ws-run', category: 'Workspace', keys: [MOD_LABEL, 'Enter'], description: 'Run active file in Docker sandbox', scope: 'workspace' },
  { id: 'ws-analyze', category: 'Workspace', keys: [MOD_LABEL, 'Shift', 'A'], description: 'Run AI code analysis on active file', scope: 'workspace' },
  { id: 'ws-find', category: 'Workspace', keys: [MOD_LABEL, 'F'], description: 'Find in editor (Monaco)', scope: 'editor' },
  { id: 'ws-replace', category: 'Workspace', keys: [MOD_LABEL, 'H'], description: 'Find and replace (Monaco)', scope: 'editor' },
  { id: 'ws-undo', category: 'Workspace', keys: [MOD_LABEL, 'Z'], description: 'Undo edit (Monaco)', scope: 'editor' },
];

export function isEditableTarget(target) {
  if (!target || !(target instanceof Element)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (target.isContentEditable) return true;
  if (target.closest('.monaco-editor')) return true;
  return false;
}
