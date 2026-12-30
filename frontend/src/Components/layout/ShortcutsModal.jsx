import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, Search, Keyboard } from 'lucide-react';
import { SHORTCUTS } from '../../utils/shortcuts';

export default function ShortcutsModal({ open, onClose }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? SHORTCUTS.filter((s) => s.description.toLowerCase().includes(q) || s.category.toLowerCase().includes(q) || s.keys.join(' ').toLowerCase().includes(q))
      : SHORTCUTS;
    return list.reduce((acc, s) => {
      if (!acc[s.category]) acc[s.category] = [];
      acc[s.category].push(s);
      return acc;
    }, {});
  }, [query]);

  if (!open) return null;

  const modal = (
    <div
      className="fixed inset-0 z-[9200] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
    >
      <div
        className="absolute inset-0"
        style={{ background: 'rgba(8, 13, 15, 0.68)', backdropFilter: 'blur(3px)' }}
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-lg max-h-[calc(100dvh-32px)] flex flex-col rounded-lg overflow-hidden"
        style={{
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-strong)',
          boxShadow: 'var(--shadow-lg)',
          zIndex: 1,
        }}
      >
        <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center gap-2">
            <Keyboard size={16} style={{ color: 'var(--accent)' }} />
            <h2 className="text-sm font-semibold">Keyboard Shortcuts</h2>
          </div>
          <button onClick={onClose} className="btn-ghost btn-icon" aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <div className="px-5 py-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input pl-8 py-1.5 text-xs"
              placeholder="Search shortcuts..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {Object.keys(grouped).length === 0 ? (
            <p className="text-xs text-center py-6" style={{ color: 'var(--text-muted)' }}>
              No shortcuts match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            Object.entries(grouped).map(([category, items]) => (
              <div key={category}>
                <div className="section-label mb-2">{category}</div>
                <div className="divide-y rounded-md overflow-hidden" style={{ border: '1px solid var(--border-subtle)' }}>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                      style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-subtle)' }}
                    >
                      <span style={{ color: 'var(--text-primary)' }}>{item.description}</span>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        {item.keys.map((k) => (
                          <kbd key={k} className="kbd">{k}</kbd>
                        ))}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
}
