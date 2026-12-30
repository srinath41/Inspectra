/* eslint-disable no-control-regex */
import React, { useRef, useEffect } from 'react';
import { Trash2, Terminal as TerminalIcon, X } from 'lucide-react';
import { useWorkspaceStore } from '../../store/workspaceStore';

/**
 * Lightweight ANSI color parser — handles common escape sequences.
 */
function renderLine(line, i) {
  let color = 'var(--text-primary)';
  let text = line;

  if (line.includes('\x1b[31m')) { color = 'var(--error)';   text = line.replace(/\x1b\[\d+m/g, ''); }
  else if (line.includes('\x1b[32m')) { color = 'var(--success)'; text = line.replace(/\x1b\[\d+m/g, ''); }
  else if (line.includes('\x1b[33m')) { color = 'var(--warning)'; text = line.replace(/\x1b\[\d+m/g, ''); }
  else if (line.startsWith('Running') || line.startsWith('>')) { color = 'var(--text-muted)'; }

  return (
    <div key={i} style={{ color, lineHeight: '1.7', padding: '0', fontFamily: "'JetBrains Mono', monospace" }}>
      {text}
    </div>
  );
}

export default function TerminalPanel() {
  const { terminalOutput, clearTerminal, toggleTerminal } = useWorkspaceStore();
  const bottomRef = useRef(null);

  // Auto-scroll to latest output
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalOutput]);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--terminal-bg)', overflow: 'hidden' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '5px 10px', flexShrink: 0,
          background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <TerminalIcon size={12} style={{ color: 'var(--text-muted)' }} />
          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Terminal
          </span>
          {terminalOutput.length > 0 && (
            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
              ({terminalOutput.length} lines)
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: '2px' }}>
          <button
            onClick={clearTerminal}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '3px 5px', borderRadius: '4px' }}
            title="Clear"
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <Trash2 size={11} />
          </button>
          <button
            onClick={toggleTerminal}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '3px 5px', borderRadius: '4px' }}
            title="Close terminal"
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--error)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <X size={11} />
          </button>
        </div>
      </div>

      {/* Output area */}
      <div
        style={{
          flex: 1, overflowY: 'auto', padding: '10px 14px',
          fontSize: '12px', lineHeight: '1.6', background: 'var(--terminal-bg)',
        }}
      >
        {terminalOutput.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}>
            <span style={{ color: 'var(--text-disabled)' }}>$</span>{' '}
            Press <span style={{ color: 'var(--success)' }}>Run</span> to execute your code
          </div>
        ) : (
          terminalOutput.map(renderLine)
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
