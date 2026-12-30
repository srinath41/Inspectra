import React from 'react';
import { X } from 'lucide-react';
import { useWorkspaceStore } from '../../store/workspaceStore';

const LANG_COLORS = {
  javascript: '#f7df1e',
  typescript: '#3178c6',
  python:     '#3572a5',
  csharp:     '#178600',
  java:       '#b07219',
  go:         '#00add8',
  rust:       '#dea584',
};

export default function TabBar() {
  const { files, openTabs, activeFileId, setActiveFile, closeTab, openTab } = useWorkspaceStore();

  const getFile = (fileId) => files.find((f) => (f.id || f._id) === fileId);

  if (openTabs.length === 0) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        overflowX: 'auto',
        flexShrink: 0,
        height: '32px',
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      {openTabs.map((fileId) => {
        const file = getFile(fileId);
        if (!file) return null;
        const isActive = activeFileId === fileId;
        const lang = file.language || 'javascript';
        const dotColor = LANG_COLORS[lang] || '#8888aa';

        return (
          <div
            key={fileId}
            onClick={() => { setActiveFile(fileId); openTab(fileId); }}
            className="group"
            style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              padding: '0 10px', height: '100%', cursor: 'pointer', flexShrink: 0,
              maxWidth: '160px', minWidth: '72px',
              background: isActive ? 'var(--bg-primary)' : 'transparent',
              borderRight: '1px solid var(--border-subtle)',
              borderTop: isActive ? '2px solid var(--accent)' : '2px solid transparent',
              color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
              transition: 'all 120ms',
            }}
            onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.color = 'var(--text-secondary)'; }}
            onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.color = 'var(--text-muted)'; }}
          >
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: dotColor, flexShrink: 0 }} />
            <span style={{ fontSize: '11px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
              {file.name || file.path}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); closeTab(fileId); }}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', padding: '2px', borderRadius: '3px',
                display: 'flex', alignItems: 'center', flexShrink: 0, opacity: isActive ? 1 : 0,
              }}
              className="group-hover:opacity-100"
              onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--error)'; e.currentTarget.style.background = 'var(--bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'none'; }}
            >
              <X size={10} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
