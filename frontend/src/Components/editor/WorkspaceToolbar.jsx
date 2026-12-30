import React from 'react';
import { Play, Zap, Terminal, PanelLeft } from 'lucide-react';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { useUIStore } from '../../store/uiStore';
import { ButtonLoader } from '../loading/InspectraLoader';

const LANGUAGE_LABELS = {
  javascript: 'JS',
  typescript: 'TS',
  python: 'PY',
  csharp: 'C#',
  java: 'JV',
  go: 'GO',
  rust: 'RS',
};

const LANGUAGE_COLORS = {
  javascript: '#f7df1e',
  typescript: '#3178c6',
  python: '#3572a5',
  csharp: '#178600',
  java: '#b07219',
  go: '#00add8',
  rust: '#dea584',
};

export default function WorkspaceToolbar({ onRun, onAnalyze, isExecuting, isAnalyzing, language, isDirty, projectName }) {
  const { toggleTerminal, isTerminalOpen } = useWorkspaceStore();
  const { toggleAiPanel, aiPanelOpen, toggleSidebar, sidebarOpen } = useUIStore();

  const langLabel = LANGUAGE_LABELS[language] || language?.toUpperCase()?.slice(0, 2) || '??';
  const langColor = LANGUAGE_COLORS[language] || '#8888aa';

  return (
    <div
      style={{
        minHeight: '44px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '6px 10px',
        gap: '6px',
        flexShrink: 0,
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-subtle)',
        maxWidth: '100%',
      }}
    >
      {/* Left — project + language badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
        <div
          style={{
            width: '22px', height: '22px', borderRadius: '5px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '9px', fontWeight: 700, flexShrink: 0,
            background: langColor + '22', color: langColor, border: `1px solid ${langColor}44`,
          }}
        >
          {langLabel}
        </div>
        <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {projectName || 'Workspace'}
        </span>
        {isDirty && (
          <div
            style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--warning)', flexShrink: 0 }}
            title="Unsaved changes"
          />
        )}
      </div>

      {/* Center — Run + Analyze */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <button
          id="run-btn"
          onClick={onRun}
          disabled={isExecuting}
          className="btn btn-sm"
          style={{
            background: isExecuting ? 'var(--bg-elevated)' : 'rgba(16,185,129,0.15)',
            color: 'var(--success)',
            border: '1px solid rgba(16,185,129,0.3)',
          }}
          title="Run code (Ctrl+Enter)"
        >
          {isExecuting ? <ButtonLoader size={12} /> : <Play size={12} fill="currentColor" />}
          {isExecuting ? 'Running' : 'Run'}
        </button>

        <button
          id="analyze-btn"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="btn btn-sm"
          style={{
            background: isAnalyzing ? 'var(--bg-elevated)' : 'var(--accent-dim)',
            color: isAnalyzing ? 'var(--text-muted)' : 'var(--accent-light)',
            border: '1px solid',
            borderColor: isAnalyzing ? 'var(--border-default)' : 'var(--accent-border)',
          }}
          title="AI analyze (Ctrl+Shift+A)"
        >
          {isAnalyzing ? <ButtonLoader size={12} /> : <Zap size={12} />}
          <span>{isAnalyzing ? 'Analyzing' : <><span className="hidden sm:inline">AI </span>Analyze</>}</span>
        </button>
      </div>

      {/* Right — panel toggles */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
        <button
          onClick={toggleSidebar}
          className="btn-ghost btn-icon btn-sm"
          title="Toggle Explorer"
          style={{ color: sidebarOpen ? 'var(--text-primary)' : 'var(--text-muted)', padding: '5px', borderRadius: '5px' }}
        >
          <PanelLeft size={14} />
        </button>
        <button
          onClick={toggleTerminal}
          className="btn-ghost btn-icon btn-sm"
          title="Toggle Terminal"
          style={{ color: isTerminalOpen ? 'var(--text-primary)' : 'var(--text-muted)', padding: '5px', borderRadius: '5px' }}
        >
          <Terminal size={14} />
        </button>
        <button
          onClick={toggleAiPanel}
          className="btn-ghost btn-icon btn-sm"
          title="Toggle AI Panel"
          style={{ color: aiPanelOpen ? 'var(--accent-light)' : 'var(--text-muted)', padding: '5px', borderRadius: '5px' }}
        >
          <Zap size={14} />
        </button>
      </div>
    </div>
  );
}
