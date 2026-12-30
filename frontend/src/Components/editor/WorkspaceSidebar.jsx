import React, { useState, useRef, useEffect } from 'react';
import { FileText, Plus, FolderOpen, Trash2, Pencil, X } from 'lucide-react';
import { ButtonLoader } from '../loading/InspectraLoader';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { projectService } from '../../services/projectService';
import toast from 'react-hot-toast';

/* ─── Constants ────────────────────────────────── */
const LANG_META = {
  javascript: { color: '#f7df1e', ext: '.js',   label: 'JavaScript' },
  typescript: { color: '#3178c6', ext: '.ts',   label: 'TypeScript' },
  python:     { color: '#3572a5', ext: '.py',   label: 'Python' },
  csharp:     { color: '#178600', ext: '.cs',   label: 'C#' },
  java:       { color: '#b07219', ext: '.java', label: 'Java' },
  go:         { color: '#00add8', ext: '.go',   label: 'Go' },
  rust:       { color: '#dea584', ext: '.rs',   label: 'Rust' },
};

const DEFAULT_CONTENT = {
  javascript: '// New file\n',
  typescript: '// New file\n',
  python:     '# New file\n',
  csharp:     '// New file\n',
  java:       'public class NewFile {\n    public static void main(String[] args) {\n    }\n}\n',
  go:         'package main\n\nfunc main() {\n}\n',
  rust:       'fn main() {\n}\n',
};

function getLangFromFilename(name) {
  const ext = name.slice(name.lastIndexOf('.')).toLowerCase();
  const map = { '.js': 'javascript', '.ts': 'typescript', '.py': 'python', '.cs': 'csharp', '.java': 'java', '.go': 'go', '.rs': 'rust' };
  return map[ext] || 'javascript';
}

/* ─── New File Modal ────────────────────────────── */
function NewFileModal({ projectLanguage, onClose, onCreate }) {
  const [name, setName]     = useState('');
  const [lang, setLang]     = useState(projectLanguage || 'javascript');
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleCreate = async () => {
    const trimmed = name.trim();
    if (!trimmed) { toast.error('File name is required'); return; }

    // Auto-append extension if missing
    const meta = LANG_META[lang];
    const finalName = trimmed.includes('.') ? trimmed : trimmed + (meta?.ext || '');

    setSaving(true);
    await onCreate({ name: finalName, language: lang, content: DEFAULT_CONTENT[lang] || '' });
    setSaving(false);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') handleCreate();
    if (e.key === 'Escape') onClose();
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{
          background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)',
          borderRadius: '12px', padding: '20px', width: '340px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>New File</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px' }}>
            <X size={14} />
          </button>
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '5px' }}>
            File Name
          </label>
          <input
            ref={inputRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKey}
            placeholder={`e.g. utils${LANG_META[lang]?.ext || '.js'}`}
            className="input"
            style={{ fontSize: '13px' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '5px' }}>
            Language
          </label>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            style={{
              width: '100%', padding: '7px 10px', background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-default)', borderRadius: '6px',
              color: 'var(--text-primary)', fontSize: '13px', outline: 'none', cursor: 'pointer',
            }}
          >
            {Object.entries(LANG_META).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button onClick={onClose} className="btn btn-ghost btn-sm">Cancel</button>
          <button onClick={handleCreate} disabled={saving} className="btn btn-primary btn-sm">
            {saving ? <ButtonLoader size={12} /> : <Plus size={12} />}
            {saving ? 'Creating…' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Inline Rename Input ───────────────────────── */
function RenameInput({ initialName, onConfirm, onCancel }) {
  const [value, setValue] = useState(initialName);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  return (
    <input
      ref={inputRef}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onConfirm(value.trim());
        if (e.key === 'Escape') onCancel();
        e.stopPropagation();
      }}
      onBlur={() => onConfirm(value.trim())}
      onClick={(e) => e.stopPropagation()}
      style={{
        flex: 1, fontSize: '12px', background: 'var(--bg-primary)',
        border: '1px solid var(--accent)', borderRadius: '3px',
        color: 'var(--text-primary)', outline: 'none', padding: '1px 4px',
        minWidth: 0,
      }}
    />
  );
}

/* ─── Main Component ────────────────────────────── */
export default function WorkspaceSidebar() {
  const {
    files, activeFileId, setActiveFile, openTab,
    project, setFiles, closeTab,
  } = useWorkspaceStore();

  const projectId = project?._id || project?.id;
  const projectLang = project?.language || 'javascript';

  const [showNewFile, setShowNewFile]     = useState(false);
  const [renamingId,  setRenamingId]      = useState(null);
  const [deletingId,  setDeletingId]      = useState(null);

  /* ── Create file ─────────── */
  const handleCreate = async ({ name, language, content }) => {
    try {
      const created = await projectService.saveFile(projectId, {
        name, path: name, language, content,
      });
      const file = { ...created, id: created._id || created.id };
      setFiles([...files, file]);
      setActiveFile(file.id);
      openTab(file.id);
      setShowNewFile(false);
      toast.success(`${name} created`);
    } catch {
      toast.error('Failed to create file');
    }
  };

  /* ── Delete file ─────────── */
  const handleDelete = async (file, e) => {
    e.stopPropagation();
    const fileId = file.id || file._id;
    if (fileId === 'default') return;

    if (!window.confirm(`Delete "${file.name}"? This cannot be undone.`)) return;

    setDeletingId(fileId);
    try {
      await projectService.deleteFile(projectId, fileId);
      closeTab(fileId);
      setFiles(files.filter((f) => (f.id || f._id) !== fileId));
      toast.success(`${file.name} deleted`);
    } catch {
      toast.error('Failed to delete file');
    } finally {
      setDeletingId(null);
    }
  };

  /* ── Rename file ─────────── */
  const handleRenameConfirm = async (file, newName) => {
    setRenamingId(null);
    const trimmedName = newName?.trim();
    if (!trimmedName || trimmedName === file.name) return;

    const fileId = file.id || file._id;
    const newLang = getLangFromFilename(trimmedName);

    // Optimistically update local state first
    setFiles(files.map((f) =>
      (f.id || f._id) === fileId
        ? { ...f, name: trimmedName, path: trimmedName, language: newLang }
        : f
    ));

    try {
      await projectService.updateFile(projectId, fileId, {
        name: trimmedName,
        path: trimmedName,
        language: newLang,
      });
      toast.success(`Renamed to ${trimmedName}`);
    } catch {
      // Revert on failure
      setFiles(files.map((f) =>
        (f.id || f._id) === fileId
          ? { ...f, name: file.name, path: file.path, language: file.language }
          : f
      ));
      toast.error('Failed to rename file');
    }
  };

  /* ── File click ─────────── */
  const handleFileClick = (file) => {
    if (renamingId === (file.id || file._id)) return; // don't switch tab while renaming
    const fileId = file.id || file._id;
    setActiveFile(fileId);
    openTab(fileId);
  };

  return (
    <>
      {/* New File Modal */}
      {showNewFile && (
        <NewFileModal
          projectLanguage={projectLang}
          onClose={() => setShowNewFile(false)}
          onCreate={handleCreate}
        />
      )}

      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg-secondary)' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', flexShrink: 0, borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <FolderOpen size={12} style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
              Explorer
            </span>
          </div>
          <button
            onClick={() => setShowNewFile(true)}
            title="New file"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '3px 5px', borderRadius: '4px', display: 'flex', alignItems: 'center' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <Plus size={13} />
          </button>
        </div>

        {/* Project label */}
        {project?.name && (
          <div
            style={{ padding: '5px 10px 3px', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flexShrink: 0 }}
            title={project.name}
          >
            {project.name}
          </div>
        )}

        {/* File list */}
        <div style={{ flex: 1, overflowY: 'auto', paddingBottom: '8px' }}>
          {files.length === 0 ? (
            <div style={{ padding: '20px 12px', textAlign: 'center' }}>
              <FileText size={22} style={{ color: 'var(--text-disabled)', margin: '0 auto 6px' }} />
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>No files yet</p>
              <button
                onClick={() => setShowNewFile(true)}
                className="btn btn-ghost btn-sm"
                style={{ marginTop: '8px', fontSize: '11px' }}
              >
                <Plus size={11} /> New file
              </button>
            </div>
          ) : (
            files.map((file) => {
              const fileId  = file.id || file._id;
              const isActive  = activeFileId === fileId;
              const isRenaming = renamingId === fileId;
              const isDeleting = deletingId === fileId;
              const lang = file.language || 'javascript';
              const dotColor = LANG_META[lang]?.color || '#8888aa';

              return (
                <div
                  key={fileId}
                  onClick={() => handleFileClick(file)}
                  className="group"
                  style={{
                    display: 'flex', alignItems: 'center', gap: '5px',
                    padding: '4px 6px 4px 10px', cursor: 'pointer',
                    background: isActive ? 'var(--bg-active)' : 'transparent',
                    borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    transition: 'all 100ms', minHeight: '28px',
                  }}
                  onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = 'var(--bg-hover)'; }}
                  onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                >
                  {/* Language dot */}
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: dotColor, flexShrink: 0 }} />

                  <FileText size={11} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />

                  {/* Name or rename input */}
                  {isRenaming ? (
                    <RenameInput
                      initialName={file.name || file.path}
                      onConfirm={(newName) => handleRenameConfirm(file, newName)}
                      onCancel={() => setRenamingId(null)}
                    />
                  ) : (
                    <span
                      onDoubleClick={(e) => { e.stopPropagation(); setRenamingId(fileId); }}
                      title={`${file.name} — double-click to rename`}
                      style={{ fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}
                    >
                      {file.name || file.path}
                    </span>
                  )}

                  {/* Action buttons — visible on hover */}
                  {!isRenaming && (
                    <div
                      className="group-hover:opacity-100"
                      style={{ display: 'flex', gap: '1px', opacity: isActive ? 1 : 0, flexShrink: 0 }}
                    >
                      {/* Rename */}
                      <button
                        onClick={(e) => { e.stopPropagation(); setRenamingId(fileId); }}
                        title="Rename (or double-click)"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px 3px', borderRadius: '3px', display: 'flex' }}
                        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-light)'}
                        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                      >
                        <Pencil size={9} />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={(e) => handleDelete(file, e)}
                        title="Delete file"
                        disabled={isDeleting}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px 3px', borderRadius: '3px', display: 'flex' }}
                        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--error)'}
                        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                      >
                        {isDeleting ? <ButtonLoader size={9} /> : <Trash2 size={9} />}
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer — file count + add shortcut */}
        <div style={{ padding: '5px 10px', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <span style={{ fontSize: '10px', color: 'var(--text-disabled)' }}>
            {files.length} file{files.length !== 1 ? 's' : ''}
          </span>
          <button
            onClick={() => setShowNewFile(true)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '10px', display: 'flex', alignItems: 'center', gap: '3px' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <Plus size={10} /> Add file
          </button>
        </div>
      </div>
    </>
  );
}
