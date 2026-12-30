import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FolderKanban, History, Code2, Bug, CheckCircle2, Clock, Plus,
  ArrowRight, Activity, ShieldAlert,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { projectService } from '../services/projectService';
import { executionService } from '../services/executionService';
import { aiService } from '../services/aiService';

export default function Dashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [recentRuns, setRecentRuns] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [stats, setStats] = useState({ projectCount: 0, runCount: 0, bugCount: 0, criticalCount: 0, avgScoreLabel: '—' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [projs, runs, analysesRes] = await Promise.allSettled([
          projectService.list(),
          executionService.getHistory(),
          aiService.getAnalyses(),
        ]);

        const projData = projs.status === 'fulfilled' ? projs.value : [];
        const runsData = runs.status === 'fulfilled' ? runs.value : [];
        const analysesData = analysesRes.status === 'fulfilled' ? analysesRes.value : [];

        setProjects(projData.slice(0, 5));
        setRecentRuns(runsData.slice(0, 6));
        setAnalyses(analysesData.slice(0, 8));

        const bugCount = analysesData.reduce((acc, a) => acc + (a.analysis?.bugs?.length || 0), 0);
        const criticalCount = analysesData.reduce(
          (acc, a) => acc + (a.analysis?.bugs?.filter((b) => (b.severity || '').toLowerCase() === 'critical').length || 0),
          0
        );
        const scored = analysesData.filter((a) => typeof a.analysis?.score === 'number' && a.analysis.score > 0);
        const avgScoreLabel = scored.length > 0
          ? `${Math.round(scored.reduce((acc, a) => acc + a.analysis.score, 0) / scored.length)}/100`
          : '—';

        setStats({
          projectCount: projData.length,
          runCount: runsData.length,
          bugCount,
          criticalCount,
          avgScoreLabel,
        });
      } catch (err) {
        console.error('Dashboard load error', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const trendItems = [...analyses].reverse().filter((a) => typeof a.analysis?.score === 'number');

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6" style={{ background: 'var(--bg-primary)' }}>
      <div className="w-full max-w-[1440px] mx-auto space-y-6 min-w-0">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
          <div>
            <h1 className="text-xl font-semibold">Overview</h1>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              Signed in as {user?.displayName || user?.email || 'Developer'}. Recent projects, executions, and static analysis metrics.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/history" className="btn btn-outline btn-sm">
              <History size={13} /> History
            </Link>
            <button onClick={() => navigate('/projects')} className="btn btn-primary btn-sm">
              <Plus size={13} /> New Project
            </button>
          </div>
        </div>

        {/* Summary strip (restrained single row with dividers) */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 rounded-lg overflow-hidden"
          style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}
        >
          {[
            { label: 'Projects', value: stats.projectCount, icon: FolderKanban },
            { label: 'Total Runs', value: stats.runCount, icon: Activity },
            { label: 'Findings Detected', value: stats.bugCount, sub: stats.criticalCount ? `${stats.criticalCount} critical` : null, icon: stats.criticalCount ? ShieldAlert : Bug },
            { label: 'Average Score', value: stats.avgScoreLabel, icon: CheckCircle2 },
          ].map((m, idx) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="p-4 flex flex-col gap-1"
                style={{
                  borderRight: idx < 3 ? '1px solid var(--border-subtle)' : 'none',
                  borderBottom: idx < 2 ? '1px solid var(--border-subtle)' : 'none',
                }}
              >
                <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <Icon size={13} />
                  <span>{m.label}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-semibold mono" style={{ color: 'var(--text-primary)' }}>
                    {loading ? '—' : m.value}
                  </span>
                  {!loading && m.sub && (
                    <span className="text-[11px]" style={{ color: 'var(--error)' }}>{m.sub}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Main 2-column engineering layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Projects table + Score Trend */}
          <div className="lg:col-span-2 space-y-6">
            {/* Projects list */}
            <div className="card p-0 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <h2 className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                  Recent Projects
                </h2>
                <Link to="/projects" className="text-xs flex items-center gap-1" style={{ color: 'var(--accent-light)' }}>
                  All projects <ArrowRight size={12} />
                </Link>
              </div>

              {loading ? (
                <div className="p-4 space-y-2">
                  {[1, 2, 3].map((i) => <div key={i} className="skeleton h-10 rounded" />)}
                </div>
              ) : projects.length === 0 ? (
                <div className="text-center py-10 px-4">
                  <p className="text-sm mb-1" style={{ color: 'var(--text-primary)' }}>No projects yet</p>
                  <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
                    Create a project to organize files, run containers, and track code reviews.
                  </p>
                  <button onClick={() => navigate('/projects')} className="btn btn-primary btn-sm">
                    <Plus size={13} /> Create project
                  </button>
                </div>
              ) : (
                <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {projects.map((p) => (
                    <Link
                      key={p._id || p.id}
                      to={`/project/${p._id || p.id}`}
                      className="flex items-center justify-between px-4 py-3 transition-colors"
                      style={{ borderBottom: '1px solid var(--border-subtle)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{p.name}</div>
                        <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                          {p.description || 'No description'}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 shrink-0 ml-4">
                        <span className="badge mono" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', border: '1px solid var(--border-default)' }}>
                          <Code2 size={10} /> {p.language}
                        </span>
                        <span className="text-xs hidden sm:inline mono" style={{ color: 'var(--text-muted)' }}>
                          {new Date(p.updatedAt || p.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Code Quality Trend */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                  Code Quality Trend
                </h2>
                <span className="text-[11px] mono" style={{ color: 'var(--text-muted)' }}>
                  {trendItems.length} recent {trendItems.length === 1 ? 'analysis' : 'analyses'}
                </span>
              </div>

              {trendItems.length === 0 ? (
                <p className="text-xs py-6 text-center" style={{ color: 'var(--text-muted)' }}>
                  No analyses yet. Run your first analysis in the workspace to see quality trends.
                </p>
              ) : (
                <div className="flex items-end gap-4 h-32 pt-2 px-1" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  {trendItems.map((item, i) => {
                    const score = Math.max(0, Math.min(100, item.analysis.score));
                    const barColor = score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--accent-warm)';
                    return (
                      <div key={item.id || i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end pb-2">
                        <span className="text-[11px] mono font-medium" style={{ color: 'var(--text-secondary)' }}>{score}</span>
                        <div
                          title={`${item.language} · Score ${score}/100 · ${new Date(item.createdAt).toLocaleString()}`}
                          className="w-full max-w-[44px] rounded-t-sm transition-opacity hover:opacity-100"
                          style={{
                            height: `${Math.max(10, score * 0.72)}%`,
                            background: barColor,
                            opacity: 0.88,
                            minHeight: '8px',
                          }}
                        />
                        <span className="text-[10px] mono" style={{ color: 'var(--text-muted)' }}>
                          #{i + 1}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Recent Runs log */}
          <div className="card p-0 overflow-hidden h-fit">
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <h2 className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                Recent Executions
              </h2>
              <Link to="/history" className="text-xs" style={{ color: 'var(--accent-light)' }}>
                View log
              </Link>
            </div>
            {loading ? (
              <div className="p-4 space-y-2">
                {[1, 2, 3].map((i) => <div key={i} className="skeleton h-10 rounded" />)}
              </div>
            ) : recentRuns.length === 0 ? (
              <p className="text-xs p-6 text-center" style={{ color: 'var(--text-muted)' }}>
                No executions recorded yet.
              </p>
            ) : (
              <div>
                {recentRuns.map((run) => (
                  <div
                    key={run.id || run._id}
                    className="flex items-start gap-2.5 px-4 py-3"
                    style={{ borderBottom: '1px solid var(--border-subtle)' }}
                  >
                    <span
                      className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ background: run.error ? 'var(--error)' : 'var(--success)' }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs mono truncate" style={{ color: 'var(--text-primary)' }}>
                        {run.code?.split('\n')[0]?.substring(0, 40) || '(empty)'}
                      </div>
                      <div className="text-[11px] mt-0.5 flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                        <span>{run.language}</span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Clock size={10} /> {new Date(run.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
