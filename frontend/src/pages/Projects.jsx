import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, FolderKanban, Trash2, ExternalLink, Calendar,
  X, Globe, Lock, ArrowUpRight, LayoutGrid, List, Activity,
  ShieldCheck, Clock, Code2, History, SlidersHorizontal,
} from 'lucide-react';
import { projectService } from '../services/projectService';
import { executionService } from '../services/executionService';
import { aiService } from '../services/aiService';
import { ButtonLoader, Skeleton } from '../components/loading/InspectraLoader';
import toast from 'react-hot-toast';

const LANGUAGES = ['javascript', 'python', 'typescript', 'csharp', 'java', 'go', 'rust'];

const LANG_COLORS = {
  python:     '#8CC9B5',
  javascript: '#D1AC6A',
  typescript: '#65AC98',
  csharp:     '#CFA070',
  java:       '#C49678',
  go:         '#79C29B',
  rust:       '#C8876E',
};

function CreateProjectModal({ open, onClose, onCreate }) {
  const [form, setForm] = useState({ name: '', description: '', language: 'python', isPublic: false });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoading(true);
    try {
      await onCreate(form);
      toast.success('Project created.');
      onClose();
    } catch {
      toast.error('Failed to create project.');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[450] flex items-center justify-center p-4">
      <div className="absolute inset-0" style={{ background: 'rgba(8, 13, 15, 0.68)', backdropFilter: 'blur(3px)' }} onClick={onClose} />
      <motion.div
        className="relative w-full max-w-md rounded-lg p-6 max-h-[calc(100vh-32px)] overflow-y-auto"
        style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', boxShadow: 'var(--shadow-lg)', zIndex: 1 }}
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.16 }}
      >
        <div className="flex items-center justify-between pb-4 mb-5" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div>
            <h2 className="font-semibold text-base">New Project</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Create a workspace for code review and execution.</p>
          </div>
          <button onClick={onClose} className="btn-ghost btn-icon" aria-label="Close"><X size={16} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Project name</label>
            <input
              type="text"
              className="input"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Payment API Service"
              autoFocus
              id="project-name"
            />
          </div>
          <div>
            <label className="block mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Description</label>
            <textarea
              className="input resize-none"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Short summary of the repository or review scope"
              rows={3}
              id="project-description"
            />
          </div>
          <div>
            <label className="block mb-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Primary language</label>
            <select
              className="input"
              value={form.language}
              onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))}
              id="project-language"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l} style={{ background: 'var(--bg-elevated)' }}>
                  {l.charAt(0).toUpperCase() + l.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, isPublic: !p.isPublic }))}
              className="w-9 h-5 rounded-full transition-colors relative shrink-0"
              style={{ background: form.isPublic ? 'var(--accent)' : 'var(--border-strong)' }}
              aria-label="Toggle visibility"
            >
              <div
                className="absolute top-0.5 w-4 h-4 rounded-full transition-all"
                style={{ left: form.isPublic ? '18px' : '2px', background: form.isPublic ? 'var(--accent-ink)' : 'var(--text-primary)' }}
              />
            </button>
            <span className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
              {form.isPublic ? <Globe size={13} /> : <Lock size={13} />}
              {form.isPublic ? 'Public project' : 'Private project'}
            </span>
          </div>
          <div className="flex gap-2.5 pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <button type="button" onClick={onClose} className="btn btn-outline flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={loading || !form.name.trim()} className="btn btn-primary flex-1 justify-center" id="create-project-submit">
              {loading ? <><ButtonLoader size={13} /> Creating...</> : 'Create Project'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [runs, setRuns] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [langFilter, setLangFilter] = useState('all');
  const [viewMode, setViewMode] = useState('rows');
  const [showCreate, setShowCreate] = useState(false);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const [projRes, runsRes, analysesRes] = await Promise.allSettled([
        projectService.list(),
        executionService.getHistory(),
        aiService.getAnalyses(),
      ]);
      if (projRes.status === 'fulfilled') setProjects(projRes.value || []);
      else toast.error('Failed to load projects.');
      if (runsRes.status === 'fulfilled') setRuns(runsRes.value || []);
      if (analysesRes.status === 'fulfilled') setAnalyses(analysesRes.value || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (form) => {
    const proj = await projectService.create(form);
    setProjects((prev) => [proj, ...prev]);
    setShowCreate(false);
    navigate(`/project/${proj._id || proj.id}`);
    return proj;
  };

  const handleDelete = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Delete this project? This cannot be undone.')) return;
    try {
      await projectService.delete(id);
      setProjects((prev) => prev.filter((p) => (p._id || p.id) !== id));
      toast.success('Project deleted.');
    } catch {
      toast.error('Failed to delete project.');
    }
  };

  const metricsByProject = useMemo(() => {
    const map = {};
    for (const r of runs) {
      const pid = r.projectId;
      if (!pid) continue;
      if (!map[pid]) map[pid] = { runs: 0, analyses: 0, lastAt: null };
      map[pid].runs += 1;
      if (!map[pid].lastAt || new Date(r.createdAt) > new Date(map[pid].lastAt)) map[pid].lastAt = r.createdAt;
    }
    for (const a of analyses) {
      const pid = a.projectId;
      if (!pid) continue;
      if (!map[pid]) map[pid] = { runs: 0, analyses: 0, lastAt: null };
      map[pid].analyses += 1;
      if (!map[pid].lastAt || new Date(a.createdAt) > new Date(map[pid].lastAt)) map[pid].lastAt = a.createdAt;
    }
    return map;
  }, [runs, analyses]);

  const availableLangs = useMemo(
    () => Array.from(new Set(projects.map((p) => (p.language || '').toLowerCase()).filter(Boolean))),
    [projects]
  );

  const filtered = useMemo(
    () =>
      projects.filter((p) => {
        const matchQuery =
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.description?.toLowerCase().includes(query.toLowerCase());
        const matchLang = langFilter === 'all' || (p.language || '').toLowerCase() === langFilter;
        return matchQuery && matchLang;
      }),
    [projects, query, langFilter]
  );

  // Merge real latest executions and analyses into a single chronological feed
  const activityFeed = useMemo(() => {
    const runItems = runs.slice(0, 6).map((r) => ({
      id: `run-${r.id || r._id}`,
      type: 'run',
      label: (r.code || '').split('\n')[0]?.slice(0, 44) || 'Container execution',
      language: r.language || 'code',
      status: r.error ? 'error' : 'ok',
      date: r.createdAt,
    }));
    const analysisItems = analyses.slice(0, 6).map((a) => ({
      id: `an-${a.id || a._id}`,
      type: 'analysis',
      label: `Static review · Score ${a.analysis?.score ?? '—'}/100`,
      language: a.language || 'code',
      status: (a.analysis?.score ?? 100) < 50 ? 'error' : (a.analysis?.score ?? 100) < 80 ? 'warn' : 'ok',
      date: a.createdAt,
    }));
    return [...runItems, ...analysisItems]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 7);
  }, [runs, analyses]);

  const projectNameById = useMemo(() => {
    const m = {};
    for (const p of projects) m[p._id || p.id] = p.name;
    return m;
  }, [projects]);

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6" style={{ background: 'var(--bg-primary)' }}>
      <div className="w-full max-w-[1440px] mx-auto space-y-5 min-w-0">
        {/* Page Header */}
        <div
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div className="min-w-0">
            <div className="section-label mb-1">Repository Directory</div>
            <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
            <p className="text-xs mt-1 max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
              Manage multi-file workspaces, run isolated checks, and review static analysis history across your repositories.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button onClick={() => setShowCreate(true)} className="btn btn-primary" id="new-project-btn">
              <Plus size={14} /> New Project
            </button>
          </div>
        </div>

        {/* Summary Strip (real loaded counts) */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 rounded-lg overflow-hidden"
          style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}
        >
          {[
            { label: 'Projects', value: projects.length, icon: FolderKanban },
            { label: 'Total Executions', value: runs.length, icon: Activity },
            { label: 'Saved Analyses', value: analyses.length, icon: ShieldCheck },
            { label: 'Languages', value: availableLangs.length, icon: Code2 },
          ].map((m, idx) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="px-4 py-3.5 flex items-center justify-between gap-3 min-w-0"
                style={{
                  borderRight: idx < 3 ? '1px solid var(--border-subtle)' : 'none',
                  borderBottom: idx < 2 ? '1px solid var(--border-subtle)' : 'none',
                }}
              >
                <div className="min-w-0">
                  <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>{m.label}</div>
                  <div className="text-lg font-semibold mono mt-0.5" style={{ color: 'var(--text-primary)' }}>
                    {loading ? '—' : m.value}
                  </div>
                </div>
                <Icon size={16} className="shrink-0" style={{ color: 'var(--accent)' }} />
              </div>
            );
          })}
        </div>

        {/* Main 12-Column Engineering Layout (uses full desktop width meaningfully) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left 8 cols: Search, Filters & Directory */}
          <div className="xl:col-span-8 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                <div className="relative w-full sm:w-64 max-w-full min-w-0">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    className="input pl-8 py-1.5 text-xs"
                    placeholder="Filter projects..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    id="project-search"
                  />
                </div>

                {availableLangs.length > 0 && (
                  <div className="flex items-center gap-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setLangFilter('all')}
                      className="px-2.5 py-1 rounded-md text-xs transition-colors"
                      style={{
                        background: langFilter === 'all' ? 'var(--accent-dim)' : 'transparent',
                        color: langFilter === 'all' ? 'var(--accent-light)' : 'var(--text-secondary)',
                        border: `1px solid ${langFilter === 'all' ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      All
                    </button>
                    {availableLangs.map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setLangFilter(lang)}
                        className="px-2.5 py-1 rounded-md text-xs flex items-center gap-1.5 transition-colors"
                        style={{
                          background: langFilter === lang ? 'var(--accent-dim)' : 'transparent',
                          color: langFilter === lang ? 'var(--accent-light)' : 'var(--text-secondary)',
                          border: `1px solid ${langFilter === lang ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: LANG_COLORS[lang] || 'var(--accent)' }} />
                        {lang}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div
                className="inline-flex items-center p-0.5 rounded-md shrink-0"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}
              >
                <button
                  type="button"
                  onClick={() => setViewMode('rows')}
                  title="List view"
                  aria-label="List view"
                  className="p-1.5 rounded transition-colors"
                  style={{
                    background: viewMode === 'rows' ? 'var(--bg-active)' : 'transparent',
                    color: viewMode === 'rows' ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  <List size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  title="Grid view"
                  aria-label="Grid view"
                  className="p-1.5 rounded transition-colors"
                  style={{
                    background: viewMode === 'grid' ? 'var(--bg-active)' : 'transparent',
                    color: viewMode === 'grid' ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  <LayoutGrid size={14} />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
              </div>
            ) : filtered.length === 0 ? (
              <div
                className="rounded-lg text-center py-14 px-6"
                style={{ background: 'var(--bg-secondary)', border: '1px dashed var(--border-strong)' }}
              >
                <FolderKanban size={34} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
                <h3 className="text-sm font-semibold mb-1">
                  {query || langFilter !== 'all' ? 'No projects match your filter' : 'No projects yet'}
                </h3>
                <p className="text-xs mb-5 max-w-sm mx-auto" style={{ color: 'var(--text-secondary)' }}>
                  {query || langFilter !== 'all'
                    ? 'Adjust your search query or language filter to see available projects.'
                    : 'Create your first project to open an isolated workspace and run code analysis.'}
                </p>
                {!query && langFilter === 'all' && (
                  <button onClick={() => setShowCreate(true)} className="btn btn-primary btn-sm">
                    <Plus size={13} /> Create Project
                  </button>
                )}
              </div>
            ) : viewMode === 'rows' ? (
              <div
                className="rounded-lg overflow-hidden"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}
              >
                <div
                  className="hidden md:grid grid-cols-12 gap-3 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider"
                  style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', background: 'var(--bg-tertiary)' }}
                >
                  <div className="col-span-5">Project</div>
                  <div className="col-span-2">Language</div>
                  <div className="col-span-2">Activity</div>
                  <div className="col-span-3 text-right">Actions</div>
                </div>

                <AnimatePresence>
                  {filtered.map((project, i) => {
                    const pid = project._id || project.id;
                    const metrics = metricsByProject[pid] || { runs: 0, analyses: 0, lastAt: null };
                    const langKey = (project.language || 'javascript').toLowerCase();
                    const dotColor = LANG_COLORS[langKey] || 'var(--accent)';
                    const updated = metrics.lastAt || project.updatedAt || project.createdAt;

                    return (
                      <motion.div
                        key={pid}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: i * 0.03, duration: 0.16 }}
                        className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center px-4 py-3.5 transition-colors"
                        style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <div className="md:col-span-5 min-w-0 flex items-start gap-3">
                          <span
                            className="mt-0.5 w-8 h-8 rounded-md flex items-center justify-center text-xs font-semibold mono shrink-0"
                            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)', color: dotColor }}
                          >
                            {langKey.slice(0, 2).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 min-w-0">
                              <Link
                                to={`/project/${pid}`}
                                className="text-sm font-semibold truncate hover:underline"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                {project.name}
                              </Link>
                              <span
                                className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded shrink-0"
                                style={{ background: 'var(--bg-tertiary)', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}
                              >
                                {project.isPublic ? <Globe size={9} /> : <Lock size={9} />}
                                {project.isPublic ? 'Public' : 'Private'}
                              </span>
                            </div>
                            <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                              {project.description || 'No description provided.'}
                            </p>
                            <div className="text-[10px] mono mt-1 flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                              <Calendar size={10} /> Updated {new Date(updated).toLocaleDateString()}
                            </div>
                          </div>
                        </div>

                        <div className="md:col-span-2 flex items-center">
                          <span
                            className="badge mono"
                            style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border-default)' }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: dotColor }} />
                            {project.language}
                          </span>
                        </div>

                        <div className="md:col-span-2 flex items-center gap-3 text-xs mono" style={{ color: 'var(--text-secondary)' }}>
                          <span className="inline-flex items-center gap-1" title="Recorded executions">
                            <Activity size={12} style={{ color: 'var(--text-muted)' }} /> {metrics.runs}
                          </span>
                          <span className="inline-flex items-center gap-1" title="Saved analyses">
                            <ShieldCheck size={12} style={{ color: 'var(--text-muted)' }} /> {metrics.analyses}
                          </span>
                        </div>

                        <div className="md:col-span-3 flex items-center md:justify-end gap-1.5">
                          <Link to={`/workspace/${pid}`} className="btn btn-outline btn-sm" title="Open workspace">
                            Workspace <ArrowUpRight size={12} />
                          </Link>
                          <button
                            onClick={(e) => handleDelete(pid, e)}
                            className="btn-ghost btn-icon"
                            title="Delete project"
                            aria-label="Delete project"
                            style={{ color: 'var(--text-muted)' }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--error)'; e.currentTarget.style.background = 'var(--error-dim)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent'; }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnimatePresence>
                  {filtered.map((project, i) => {
                    const pid = project._id || project.id;
                    const metrics = metricsByProject[pid] || { runs: 0, analyses: 0, lastAt: null };
                    const langKey = (project.language || 'javascript').toLowerCase();
                    const dotColor = LANG_COLORS[langKey] || 'var(--accent)';
                    const updated = metrics.lastAt || project.updatedAt || project.createdAt;

                    return (
                      <motion.div
                        key={pid}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ delay: i * 0.04, duration: 0.18 }}
                        className="rounded-lg p-5 flex flex-col justify-between min-w-0"
                        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="w-9 h-9 rounded-md flex items-center justify-center text-xs font-semibold mono shrink-0"
                                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)', color: dotColor }}
                              >
                                {langKey.slice(0, 2).toUpperCase()}
                              </span>
                              <div className="min-w-0">
                                <Link to={`/project/${pid}`} className="font-semibold text-sm hover:underline truncate block">
                                  {project.name}
                                </Link>
                                <div className="flex items-center gap-2 mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                                  <span className="mono">{project.language}</span>
                                  <span>·</span>
                                  <span className="inline-flex items-center gap-1">
                                    {project.isPublic ? <Globe size={10} /> : <Lock size={10} />}
                                    {project.isPublic ? 'Public' : 'Private'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={(e) => handleDelete(pid, e)}
                              className="btn-ghost btn-icon p-1"
                              title="Delete project"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>

                          <p className="text-xs leading-relaxed mb-4 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                            {project.description || 'No description provided.'}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-3 gap-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                          <div className="flex items-center gap-2.5 text-[11px] mono min-w-0 truncate" style={{ color: 'var(--text-muted)' }}>
                            <span>{metrics.runs} runs</span>
                            <span>·</span>
                            <span>{metrics.analyses} reviews</span>
                            <span>·</span>
                            <span>{new Date(updated).toLocaleDateString()}</span>
                          </div>
                          <Link to={`/workspace/${pid}`} className="btn btn-outline btn-sm shrink-0">
                            <ExternalLink size={12} /> Open
                          </Link>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}

            {/* Inline Quick Links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <Link
                to="/history"
                className="flex items-center gap-3 p-3.5 rounded-lg transition-colors"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--border-strong)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
              >
                <span className="w-8 h-8 rounded-md flex items-center justify-center shrink-0" style={{ background: 'var(--bg-tertiary)', color: 'var(--accent)' }}>
                  <History size={14} />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">Execution &amp; Review Log</div>
                  <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>Inspect container runs and saved scores.</div>
                </div>
              </Link>
              <Link
                to="/settings"
                className="flex items-center gap-3 p-3.5 rounded-lg transition-colors"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--border-strong)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
              >
                <span className="w-8 h-8 rounded-md flex items-center justify-center shrink-0" style={{ background: 'var(--bg-tertiary)', color: 'var(--accent)' }}>
                  <SlidersHorizontal size={14} />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">Editor &amp; Theme Settings</div>
                  <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>Font size, tab width, and Arctic Slate &amp; Mint theme.</div>
                </div>
              </Link>
            </div>
          </div>

          {/* Right 4 cols: Real Recent Activity Feed */}
          <div
            className="xl:col-span-4 rounded-lg overflow-hidden min-w-0"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}
          >
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-tertiary)' }}>
              <h2 className="section-label">Recent Activity</h2>
              <Link to="/history" className="text-xs" style={{ color: 'var(--accent-light)' }}>
                View log
              </Link>
            </div>

            {loading ? (
              <div className="p-4 space-y-2.5">
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
              </div>
            ) : activityFeed.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <Activity size={24} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>No activity yet</p>
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  Open a workspace to execute code or run static analysis.
                </p>
              </div>
            ) : (
              <div>
                {activityFeed.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-2.5 px-4 py-3"
                    style={{ borderBottom: idx < activityFeed.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}
                  >
                    <span
                      className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                      style={{
                        background:
                          item.status === 'error'
                            ? 'var(--error)'
                            : item.status === 'warn'
                            ? 'var(--warning)'
                            : 'var(--success)',
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs mono truncate" style={{ color: 'var(--text-primary)' }}>
                        {item.label}
                      </div>
                      <div className="text-[11px] mt-0.5 flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                        <span>{item.type === 'analysis' ? 'Analysis' : 'Execution'}</span>
                        <span>·</span>
                        <span>{item.language}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={10} /> {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {projects.length > 0 && Object.keys(projectNameById).length > 0 && (
              <div className="px-4 py-3 text-[11px]" style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}>
                Showing latest events across {projects.length} {projects.length === 1 ? 'workspace' : 'workspaces'}.
              </div>
            )}
          </div>
        </div>
      </div>

      <CreateProjectModal open={showCreate} onClose={() => setShowCreate(false)} onCreate={handleCreate} />
    </div>
  );
}
