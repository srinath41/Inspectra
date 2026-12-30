import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, ExternalLink, Code2, Calendar,
  FileText, Plus, Globe, Lock, Activity,
} from 'lucide-react';
import { projectService } from '../services/projectService';
import { executionService } from '../services/executionService';
import { aiService } from '../services/aiService';
import { PageLoader } from '../components/loading/InspectraLoader';
import toast from 'react-hot-toast';

export default function Project() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [files, setFiles] = useState([]);
  const [runs, setRuns] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [proj, projFiles, projRuns, projAnalyses] = await Promise.allSettled([
          projectService.get(id),
          projectService.getFiles(id),
          executionService.getHistory(id),
          aiService.getAnalyses(id),
        ]);
        if (proj.status === 'fulfilled') setProject(proj.value);
        if (projFiles.status === 'fulfilled') setFiles(projFiles.value);
        if (projRuns.status === 'fulfilled') setRuns(projRuns.value);
        if (projAnalyses.status === 'fulfilled') setAnalyses(projAnalyses.value);
      } catch {
        toast.error('Failed to load project');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return <PageLoader label="Loading project..." />;
  }

  if (!project) {
    return (
      <div className="h-full flex flex-col items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <h2 className="text-lg font-semibold mb-2">Project not found</h2>
        <Link to="/projects" className="btn btn-outline btn-sm"><ArrowLeft size={14} /> Back to Projects</Link>
      </div>
    );
  }

  const bugCount = analyses.length > 0
    ? analyses.reduce((acc, a) => acc + (a.analysis?.bugs?.length || 0), 0)
    : runs.reduce((acc, r) => acc + (r.analysis?.bugs?.length || 0), 0);
  const successRuns = runs.filter((r) => !r.error || r.error === '');

  return (
    <div className="h-full overflow-y-auto p-6" style={{ background: 'var(--bg-primary)' }}>
      {/* Back navigation */}
      <Link
        to="/projects"
        className="inline-flex items-center gap-2 text-sm mb-6 transition-colors"
        style={{ color: 'var(--text-muted)' }}
        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
      >
        <ArrowLeft size={15} /> Projects
      </Link>

      {/* Project header */}
      <motion.div
        className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6 min-w-0"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <div
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-lg sm:text-xl font-bold shrink-0"
            style={{ background: 'var(--accent-dim)', color: 'var(--accent-light)' }}
          >
            {project.language?.[0]?.toUpperCase() ?? 'J'}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-xl sm:text-2xl font-semibold truncate">{project.name}</h1>
              <span className="badge" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border-default)', fontSize: '10px' }}>
                {project.isPublic ? <><Globe size={10} /> Public</> : <><Lock size={10} /> Private</>}
              </span>
            </div>
            {project.description && (
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{project.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="flex items-center gap-1"><Code2 size={11} />{project.language}</span>
              <span className="flex items-center gap-1"><Calendar size={11} />
                Created {new Date(project.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Link
            to={`/workspace/${project._id || project.id}`}
            className="btn btn-primary"
            id="open-workspace-btn"
          >
            <ExternalLink size={15} />
            Open Workspace
          </Link>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Runs',    value: runs.length,         icon: Activity, color: 'var(--accent-light)' },
          { label: 'Success Runs',  value: successRuns.length,  icon: Activity, color: 'var(--success)' },
          { label: 'Bugs Found',    value: bugCount,            icon: Activity, color: 'var(--warning)' },
        ].map((s) => (
          <div key={s.label} className="card">
            <div className="text-2xl font-semibold mono mb-0.5" style={{ color: s.color }}>
              {s.value}
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Files */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-sm">Files ({files.length})</h2>
            <Link to={`/workspace/${project._id || project.id}`} className="btn btn-ghost btn-sm">
              <Plus size={13} /> Add file
            </Link>
          </div>
          {files.length === 0 ? (
            <div className="text-center py-6">
              <FileText size={28} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No files yet</p>
              <Link to={`/workspace/${project._id || project.id}`} className="btn btn-outline btn-sm mt-3 inline-flex">
                Open workspace to add files
              </Link>
            </div>
          ) : (
            <div className="space-y-1.5">
              {files.map((f) => (
                <div
                  key={f._id || f.id}
                  className="flex items-center gap-2 p-2.5 rounded-lg"
                  style={{ background: 'var(--bg-tertiary)' }}
                >
                  <FileText size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                  <span className="text-sm font-mono truncate">{f.path || f.name}</span>
                  <span className="ml-auto badge text-[10px]" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border-default)' }}>
                    {f.language}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent runs */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-sm">Run History ({runs.length})</h2>
            <Link to="/history" className="text-xs" style={{ color: 'var(--accent-light)' }}>View all</Link>
          </div>
          {runs.length === 0 ? (
            <div className="text-center py-6">
              <Activity size={28} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No runs yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {runs.slice(0, 8).map((run) => (
                <div
                  key={run._id || run.id}
                  className="flex items-center gap-3 p-2.5 rounded-lg"
                  style={{ background: 'var(--bg-tertiary)' }}
                >
                  <div
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: run.error ? 'var(--error)' : 'var(--success)' }}
                  />
                  <span className="text-xs font-mono truncate flex-1" style={{ color: 'var(--text-secondary)' }}>
                    {run.code?.substring(0, 40)}…
                  </span>
                  <span className="text-[10px] shrink-0" style={{ color: 'var(--text-muted)' }}>
                    {new Date(run.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Analyses */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-sm">AI Analyses ({analyses.length})</h2>
          </div>
          {analyses.length === 0 ? (
            <div className="text-center py-6">
              <Code2 size={28} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No analyses yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {analyses.slice(0, 8).map((analysis) => {
                const score = analysis.analysis?.score || 0;
                let color = 'var(--success)';
                if (score < 50) color = 'var(--error)';
                else if (score < 80) color = 'var(--warning)';

                return (
                  <div
                    key={analysis._id || analysis.id}
                    className="flex flex-col gap-1 p-2.5 rounded-lg border"
                    style={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] shrink-0" style={{ color: 'var(--text-muted)' }}>
                        {new Date(analysis.createdAt).toLocaleTimeString()}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 rounded" style={{ background: 'var(--bg-elevated)', color }}>
                        Score: {score}
                      </span>
                    </div>
                    <span className="text-xs font-mono truncate" style={{ color: 'var(--text-secondary)' }}>
                      {analysis.code?.substring(0, 50)}…
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
