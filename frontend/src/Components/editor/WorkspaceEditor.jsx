import React, { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';

const BASE_OPTIONS = {
  fontSize: 13.5,
  fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
  fontLigatures: true,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  wordWrap: 'on',
  lineNumbers: 'on',
  renderLineHighlight: 'line',
  bracketPairColorization: { enabled: true },
  smoothScrolling: true,
  cursorBlinking: 'smooth',
  formatOnPaste: true,
  formatOnType: false,
  suggest: { showMethods: true, showFunctions: true, showVariables: true },
  quickSuggestions: { other: true, comments: false, strings: false },
  parameterHints: { enabled: true },
  tabSize: 2,
  padding: { top: 12, bottom: 12 },
  scrollbar: {
    verticalScrollbarSize: 6,
    horizontalScrollbarSize: 6,
    alwaysConsumeMouseWheel: false,
  },
  automaticLayout: true,
};

export default function WorkspaceEditor({ onCodeChange }) {
  const { editorCode, editorLanguage } = useWorkspaceStore();
  const fontSize = useAuthStore((s) => s.user?.preferences?.fontSize || 13.5);
  const tabSize = useAuthStore((s) => s.user?.preferences?.tabSize || 2);
  const wordWrap = useAuthStore((s) => s.user?.preferences?.wordWrap !== false ? 'on' : 'off');
  const theme = useUIStore((s) => s.theme);
  const monacoRef = useRef(null);

  const editorOptions = React.useMemo(
    () => ({ ...BASE_OPTIONS, fontSize, tabSize, wordWrap }),
    [fontSize, tabSize, wordWrap]
  );

  useEffect(() => {
    if (monacoRef.current) {
      monacoRef.current.editor.setTheme(theme === 'light' ? 'inspectra-light' : 'inspectra-dark');
    }
  }, [theme]);

  const handleMount = (editor, monaco) => {
    monacoRef.current = monaco;

    monaco.editor.defineTheme('inspectra-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment',  foreground: '778C8C', fontStyle: 'italic' },
        { token: 'keyword',  foreground: '8CC9B5' },
        { token: 'string',   foreground: '9FD4B4' },
        { token: 'number',   foreground: 'D1AC6A' },
        { token: 'function', foreground: 'CBE4DE' },
        { token: 'variable', foreground: 'E8F0ED' },
        { token: 'type',     foreground: 'CFA070' },
      ],
      colors: {
        'editor.background':                  '#0E1519',
        'editor.foreground':                  '#E8F0ED',
        'editor.lineHighlightBackground':     '#172228',
        'editorLineNumber.foreground':        '#516366',
        'editorLineNumber.activeForeground':  '#8CC9B5',
        'editor.selectionBackground':         '#65AC9840',
        'editor.inactiveSelectionBackground': '#65AC9822',
        'editorCursor.foreground':            '#8CC9B5',
        'editorGutter.background':            '#0E1519',
        'scrollbarSlider.background':         '#34454C88',
        'scrollbarSlider.hoverBackground':    '#465C65',
      },
    });

    monaco.editor.defineTheme('inspectra-light', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'comment',  foreground: '687A78', fontStyle: 'italic' },
        { token: 'keyword',  foreground: '286C5B' },
        { token: 'string',   foreground: '287355' },
        { token: 'number',   foreground: '8F6623' },
        { token: 'function', foreground: '1E4448' },
        { token: 'type',     foreground: '9B6B3B' },
      ],
      colors: {
        'editor.background':                  '#FFFFFF',
        'editor.foreground':                  '#202D30',
        'editor.lineHighlightBackground':     '#F2F6F4',
        'editorLineNumber.foreground':        '#97A6A4',
        'editorLineNumber.activeForeground':  '#397F6C',
        'editor.selectionBackground':         '#397F6C26',
        'editorCursor.foreground':            '#397F6C',
        'editorGutter.background':            '#FFFFFF',
      },
    });

    monaco.editor.setTheme(theme === 'light' ? 'inspectra-light' : 'inspectra-dark');

    // Ctrl+Enter -> Run
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      document.getElementById('run-btn')?.click();
    });

    // Ctrl+Shift+A -> Analyze
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyA, () => {
      document.getElementById('analyze-btn')?.click();
    });
  };

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--editor-bg)' }}>
      <Editor
        height="100%"
        width="100%"
        language={editorLanguage || 'javascript'}
        value={editorCode}
        onChange={(value) => onCodeChange(value ?? '')}
        options={editorOptions}
        onMount={handleMount}
        loading={
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--editor-bg)', color: 'var(--text-muted)', fontSize: '12px' }}>
            Loading editor...
          </div>
        }
      />
    </div>
  );
}
