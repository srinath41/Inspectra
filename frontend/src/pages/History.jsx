import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { History as HistoryIcon, Code2, Bug, CheckCircle2, XCircle, Clock, Search, Trash2 } from 'lucide-react';
import { executionService } from '../services/executionService';
import toast from 'react-hot-toast';

export default function History() {
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await executionService.getHistory();
        setRuns(data);
        if (data.length > 0) setSelected(data[0]);
      } catch { toast.error('Failed to load history'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await executionService.deleteRun(id);
      setRuns((prev) => prev.filter((r) => (r._id || r.id) !== id));
      if (selected && (selected._id || selected.id) === id) setSelected(null);
      toast.success('Run deleted');
    } catch { toast.error('Failed to delete run'); }
  };

  const filtered = runs.filter((r) => r.code?.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="h-full flex flex-col md:flex-row overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      {/* Left list */}
      <div className="w-full md:w-80 max-h-60 md:max-h-none shrink-0 flex flex-col min-w-0" style={{ borderRight: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-secondary)' }}>
        <div className="p-4 shrink-0" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <h1 className="font-semibold text-lg mb-3">
            Run History
          </h1>
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              className="input pl-8 text-xs"
              placeholder="Search runs…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="space-y-2 p-3">
              {[1,2,3,4,5].map((i) => <div key={i} className="skeleton h-14 rounded-lg" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 px-4">
              <HistoryIcon size={28} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No runs found</p>
            </div>
          ) : (
            filtered.map((run) => {
              const id = run._id || run.id;
              const isSelected = selected && (selected._id || selected.id) === id;
              return (
                <div
                  key={id}
                  onClick={() => setSelected(run)}
                  className="flex items-start gap-2 p-3 cursor-pointer group transition-all"
                  style={{
                    background: isSelected ? 'var(--bg-active)' : 'transparent',
                    borderLeft: isSelected ? '2px solid var(--accent)' : '2px solid transparent',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                  onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = 'var(--bg-hover)'; }}
                  onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                >
                  <div
                    className="mt-1 w-2 h-2 rounded-full shrink-0"
                    style={{ background: run.error ? 'var(--error)' : 'var(--success)' }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-mono truncate mb-1" style={{ color: 'var(--text-secondary)' }}>
                      {run.code?.substring(0, 45)}…
                    </div>
                    <div className="flex items-center gap-2 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      <span className="flex items-center gap-0.5">
                        <Clock size={9} /> {new Date(run.createdAt).toLocaleString()}
                      </span>
                      <span className="badge text-[9px]" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border-default)', padding: '1px 5px' }}>
                        {run.language}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDelete(id, e)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1"
                    style={{ color: 'var(--error)' }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right detail */}
      <div className="flex-1 overflow-y-auto p-6">
        {!selected ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <Code2 size={40} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
              <p style={{ color: 'var(--text-secondary)' }}>Select a run to view details</p>
            </div>
          </div>
        ) : (
          <motion.div key={selected._id || selected.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              {selected.error
                ? <XCircle size={18} style={{ color: 'var(--error)' }} />
                : <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
              }
              <h2 className="font-semibold">{selected.error ? 'Failed Run' : 'Successful Run'}</h2>
              <span className="text-xs ml-auto" style={{ color: 'var(--text-muted)' }}>
                {new Date(selected.createdAt).toLocaleString()}
              </span>
            </div>

            {/* Code */}
            <div className="card">
              <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Code</h3>
              <pre className="text-xs font-mono overflow-x-auto p-3 rounded" style={{ background: 'var(--terminal-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)', maxHeight: '300px', overflowY: 'auto', whiteSpace: 'pre-wrap' }}>
                {selected.code}
              </pre>
            </div>

            {/* Output */}
            {selected.output && (
              <div className="card">
                <h3 className="text-xs font-semibold mb-2 flex items-center gap-1.5" style={{ color: 'var(--success)' }}>
                  <CheckCircle2 size={12} /> Output
                </h3>
                <pre className="text-xs font-mono p-3 rounded" style={{ background: 'var(--terminal-bg)', color: 'var(--success)', border: '1px solid var(--border-subtle)', whiteSpace: 'pre-wrap' }}>
                  {selected.output}
                </pre>
              </div>
            )}

            {/* Error */}
            {selected.error && (
              <div className="card" style={{ border: '1px solid var(--error)', background: 'var(--error-dim)' }}>
                <h3 className="text-xs font-semibold mb-2 flex items-center gap-1.5" style={{ color: 'var(--error)' }}>
                  <XCircle size={12} /> Error
                </h3>
                <pre className="text-xs font-mono p-3 rounded" style={{ background: 'var(--terminal-bg)', color: 'var(--error)', whiteSpace: 'pre-wrap' }}>
                  {selected.error}
                </pre>
              </div>
            )}

            {/* AI Analysis */}
            {selected.analysis &&
              (selected.analysis.score > 0 ||
                selected.analysis.bugs?.length > 0 ||
                selected.analysis.optimizations?.length > 0 ||
                Boolean(selected.analysis.explanation)) && (
              <div className="card">
                <h3 className="text-xs font-semibold mb-2 flex items-center gap-1.5" style={{ color: 'var(--accent-light)' }}>
                  <Bug size={12} /> AI Analysis (Score: {selected.analysis.score}/100)
                </h3>
                {selected.analysis.bugs?.map((b, i) => (
                  <div key={i} className="text-xs py-1 flex items-start gap-2" style={{ color: 'var(--error)' }}>
                    <span>•</span>{typeof b === 'string' ? b : b.text}
                  </div>
                ))}
                {selected.analysis.optimizations?.map((o, i) => (
                  <div key={i} className="text-xs py-1 flex items-start gap-2" style={{ color: 'var(--warning)' }}>
                    <span>→</span>{typeof o === 'string' ? o : o.text}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
