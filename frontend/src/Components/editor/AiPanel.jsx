import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Bug, Wrench, MessageSquare, AlertTriangle,
  CheckCircle2, Info, ChevronDown, ChevronRight, Sparkles,
  History as HistoryIcon, Send, RefreshCw, X, Check,
  Shield, Cpu, Database,
} from 'lucide-react';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { useUIStore } from '../../store/uiStore';
import { aiService } from '../../services/aiService';
import { AnalysisLoader, ChatTypingIndicator, ButtonLoader, InlineLoader } from '../loading/InspectraLoader';
import toast from 'react-hot-toast';

// ─── Severity & Category config ───────────────────────────────────────────────
const SEVERITY_CONFIG = {
  critical: { color: 'var(--severity-critical)', bg: 'var(--critical-dim)', border: 'rgba(220,38,38,0.35)', label: 'CRITICAL' },
  high: { color: 'var(--severity-high)', bg: 'rgba(249,115,22,0.14)', border: 'rgba(249,115,22,0.35)', label: 'HIGH' },
  medium: { color: 'var(--severity-medium)', bg: 'var(--warning-dim)', border: 'rgba(245,158,11,0.35)', label: 'MEDIUM' },
  low: { color: 'var(--severity-low)', bg: 'var(--success-dim)', border: 'rgba(34,197,94,0.35)', label: 'LOW' },
};

const CATEGORY_COLORS = {
  security: '#f87171',
  bug: '#fb923c',
  performance: '#38bdf8',
  quality: '#a78bfa',
  maintainability: '#34d399',
  improvement: '#fbbf24',
};

// ─── ProviderBadge ────────────────────────────────────────────────────────────
function ProviderBadge({ provider, model, isFallback, fallbackReason }) {
  if (!provider && !model) return null;
  const isLive = !isFallback && provider && provider !== 'fallback';
  const label = isLive
    ? `${provider.toUpperCase()} · ${model || 'live'}`
    : 'Offline Fallback · rule-based';

  return (
    <div
      title={fallbackReason || (isLive ? `Live inference via ${provider} (${model})` : 'Rule-based offline engine active')}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '4px',
        fontSize: '9.5px', fontWeight: 600, padding: '2px 7px', borderRadius: '999px',
        background: isLive ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.12)',
        color: isLive ? 'var(--success)' : 'var(--warning)',
        border: `1px solid ${isLive ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
        maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}
    >
      <Cpu size={9} style={{ flexShrink: 0 }} />
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
    </div>
  );
}

// ─── ConfidenceBar ────────────────────────────────────────────────────────────
function ConfidenceBar({ value }) {
  const pct = Math.min(Math.max(value || 0, 0), 100);
  const color = pct >= 80 ? 'var(--success)' : pct >= 60 ? 'var(--warning)' : 'var(--error)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ flex: 1, height: '4px', borderRadius: '99px', background: 'var(--bg-elevated)' }}>
        <div style={{ width: `${pct}%`, height: '100%', borderRadius: '99px', background: color, transition: 'width 0.5s ease' }} />
      </div>
      <span style={{ fontSize: '11px', fontFamily: 'monospace', color, minWidth: '36px', textAlign: 'right' }}>{pct}%</span>
    </div>
  );
}

// ─── PatchPreview (inspect before applying) ───────────────────────────────────
function PatchPreview({ patch, onAccept, onReject }) {
  if (!patch) return null;
  const originalSnippet = patch.diff?.original || '';
  const replacementSnippet = patch.diff?.replacement || '';
  const fullCode = patch.full_code || patch.fullCode || '';
  const canApply = Boolean(fullCode && fullCode.trim().length > 0 && (originalSnippet !== replacementSnippet || patch.confidence > 0));

  return (
    <div
      style={{
        marginTop: '8px', padding: '10px', borderRadius: '8px',
        background: 'var(--bg-primary)', border: '1px solid rgba(124,58,237,0.45)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '6px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--accent-light)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Suggested Patch Preview
        </span>
        <ProviderBadge
          provider={patch.provider}
          model={patch.model}
          isFallback={patch.isFallback}
          fallbackReason={patch.fallbackReason}
        />
      </div>

      {patch.explanation && (
        <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '8px' }}>
          {patch.explanation}
        </p>
      )}

      {(originalSnippet || replacementSnippet) ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '8px', fontFamily: 'JetBrains Mono, monospace', fontSize: '10.5px' }}>
          {originalSnippet && (
            <pre style={{ margin: 0, padding: '6px 8px', borderRadius: '5px', background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.28)', color: '#fca5a5', overflowX: 'auto', whiteSpace: 'pre-wrap' }}>
              - {originalSnippet}
            </pre>
          )}
          {replacementSnippet && (
            <pre style={{ margin: 0, padding: '6px 8px', borderRadius: '5px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.28)', color: '#86efac', overflowX: 'auto', whiteSpace: 'pre-wrap' }}>
              + {replacementSnippet}
            </pre>
          )}
        </div>
      ) : (
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
          No targeted diff generated for this issue.
        </p>
      )}

      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
        <button
          onClick={onReject}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '4px',
            fontSize: '10.5px', fontWeight: 600, padding: '4px 9px', borderRadius: '5px',
            background: 'var(--bg-elevated)', color: 'var(--text-secondary)',
            border: '1px solid var(--border-default)', cursor: 'pointer',
          }}
        >
          <X size={10} /> Dismiss
        </button>
        {canApply && (
          <button
            onClick={onAccept}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              fontSize: '10.5px', fontWeight: 600, padding: '4px 9px', borderRadius: '5px',
              background: 'rgba(16,185,129,0.18)', color: 'var(--success)',
              border: '1px solid rgba(16,185,129,0.45)', cursor: 'pointer',
            }}
          >
            <Check size={10} /> Apply Fix
          </button>
        )}
      </div>
    </div>
  );
}

// ─── IssueCard ────────────────────────────────────────────────────────────────
function IssueCard({ issue, type = 'bug' }) {
  const [expanded, setExpanded] = React.useState(false);
  const [fixing, setFixing] = React.useState(false);
  const [pendingPatch, setPendingPatch] = React.useState(null);
  const [applied, setApplied] = React.useState(false);
  const { editorCode, editorLanguage, updateCode } = useWorkspaceStore();

  const severity = (issue.severity || (type === 'bug' ? 'medium' : 'low')).toLowerCase();
  const cfg = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.medium;
  const category = (issue.category || (type === 'bug' ? 'bug' : 'improvement')).toLowerCase();
  const catColor = CATEGORY_COLORS[category] || 'var(--text-muted)';

  const handleRequestFix = async (e) => {
    e.stopPropagation();
    if (fixing) return;
    setFixing(true);
    setExpanded(true);
    try {
      const result = await aiService.autoFix({
        code: editorCode,
        language: editorLanguage,
        issue: issue.text || issue.title || issue.message,
      });
      setPendingPatch(result);
    } catch {
      toast.error('Failed to generate auto-fix patch');
    } finally {
      setFixing(false);
    }
  };

  const handleAcceptPatch = () => {
    const nextCode = pendingPatch?.full_code || pendingPatch?.fullCode;
    if (nextCode) {
      updateCode(nextCode);
      setApplied(true);
      setPendingPatch(null);
      toast.success('Suggested fix applied to editor');
    }
  };

  return (
    <motion.div
      style={{ borderRadius: '8px', overflow: 'hidden', marginBottom: '8px', border: `1px solid ${cfg.border}`, background: cfg.bg }}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div
        style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '10px 12px', cursor: 'pointer' }}
        onClick={() => setExpanded((v) => !v)}
      >
        <div style={{ marginTop: '2px', flexShrink: 0 }}>
          {category === 'security'
            ? <Shield size={13} style={{ color: cfg.color }} />
            : type === 'bug'
              ? <Bug size={13} style={{ color: cfg.color }} />
              : <Zap size={13} style={{ color: cfg.color }} />
          }
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.06em', padding: '1px 6px', borderRadius: '3px', background: cfg.color + '20', color: cfg.color }}>
              {cfg.label}
            </span>
            <span style={{ fontSize: '9.5px', fontWeight: 600, padding: '1px 5px', borderRadius: '3px', background: 'rgba(0,0,0,0.2)', color: catColor, textTransform: 'capitalize' }}>
              {category}
            </span>
            {issue.line != null && (
              <span style={{ fontSize: '10px', fontFamily: 'monospace', color: 'var(--text-muted)' }}>L{issue.line}</span>
            )}
            <button
              onClick={handleRequestFix}
              disabled={fixing}
              style={{
                marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '3px',
                fontSize: '10px', fontWeight: 600, padding: '2px 8px', borderRadius: '4px',
                background: applied ? 'var(--success-dim)' : 'var(--accent-dim)',
                color: applied ? 'var(--success)' : 'var(--accent-light)',
                border: `1px solid ${applied ? 'rgba(121,194,155,0.4)' : 'var(--accent-border)'}`,
                cursor: fixing ? 'not-allowed' : 'pointer',
              }}
            >
              {fixing ? <ButtonLoader size={9} /> : applied ? <CheckCircle2 size={9} /> : <Wrench size={9} />}
              {fixing ? 'Generating…' : applied ? 'Applied' : 'Preview Fix'}
            </button>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-primary)', fontWeight: 500, lineHeight: '1.45' }}>
            {issue.title || issue.text || issue.message}
          </p>
        </div>
        <div style={{ color: 'var(--text-muted)', flexShrink: 0, marginTop: '2px' }}>
          {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ padding: '0 12px 12px 33px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {(issue.fileName || issue.confidence != null) && (
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {issue.fileName && <span style={{ fontFamily: 'monospace' }}>{issue.fileName}</span>}
                  {issue.confidence != null && <span>{issue.confidence}% confidence</span>}
                </div>
              )}
              {issue.explanation && (
                <div style={{ fontSize: '11px', lineHeight: '1.6', color: 'var(--text-secondary)', padding: '8px', borderRadius: '6px', background: 'rgba(0,0,0,0.2)' }}>
                  {issue.explanation}
                </div>
              )}
              {issue.impact && (
                <div style={{ fontSize: '11px', color: '#fcd34d' }}>
                  <span style={{ fontWeight: 600 }}>Impact: </span>{issue.impact}
                </div>
              )}
              {issue.suggestion && (
                <div style={{ fontSize: '11px', color: 'var(--success)' }}>
                  <span style={{ fontWeight: 600 }}>Fix: </span>{issue.suggestion}
                </div>
              )}
              {issue.correctedCode && (
                <pre style={{ margin: 0, fontSize: '10.5px', fontFamily: 'JetBrains Mono, monospace', padding: '7px 8px', borderRadius: '6px', background: 'rgba(0,0,0,0.35)', color: '#86efac', overflowX: 'auto', whiteSpace: 'pre-wrap' }}>
                  {issue.correctedCode}
                </pre>
              )}

              {pendingPatch && (
                <PatchPreview
                  patch={pendingPatch}
                  onAccept={handleAcceptPatch}
                  onReject={() => setPendingPatch(null)}
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── DebugSessionView ─────────────────────────────────────────────────────────
function DebugSessionView({ session }) {
  const [similarBugs, setSimilarBugs] = React.useState([]);
  const [retrievalMode, setRetrievalMode] = React.useState(null);
  const [loadingBugs, setLoadingBugs] = React.useState(false);
  const { editorCode, updateCode } = useWorkspaceStore();

  React.useEffect(() => {
    if (session?.rootCause || session?.root_cause) {
      setLoadingBugs(true);
      aiService.similarBugs({
        errorMessage: session.rootCause || session.root_cause || '',
        stackTrace: session.explanation || '',
        code: editorCode || '',
      })
        .then((res) => {
          setSimilarBugs(res.matches || []);
          setRetrievalMode(res.retrievalMode || (res.isFallback ? 'in-memory' : 'chromadb'));
        })
        .catch(() => { })
        .finally(() => setLoadingBugs(false));
    }
  }, [session, editorCode]);

  if (!session) return null;
  const rootCause = session.rootCause || session.root_cause;
  const suggestedFix = session.suggestedFix || session.suggested_fix;
  const improvedCode = session.improvedCode || session.improved_code;
  const severityCfg = SEVERITY_CONFIG[session.severity] || SEVERITY_CONFIG.medium;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* Root cause */}
      <div style={{ borderRadius: '8px', padding: '12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-default)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
          <AlertTriangle size={13} style={{ color: 'var(--error)' }} />
          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)' }}>Root Cause</span>
          <span style={{ marginLeft: 'auto', fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: '3px', background: severityCfg.bg, color: severityCfg.color, border: `1px solid ${severityCfg.border}` }}>
            {severityCfg.label}
          </span>
        </div>
        <div style={{ marginBottom: '8px' }}>
          <ProviderBadge
            provider={session.provider}
            model={session.model}
            isFallback={session.isFallback}
            fallbackReason={session.fallbackReason}
          />
        </div>
        <p style={{ fontSize: '12px', color: 'var(--text-primary)', lineHeight: '1.5', marginBottom: '10px' }}>{rootCause}</p>
        <p style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '4px' }}>Confidence</p>
        <ConfidenceBar value={Math.round((session.confidence || 0) * 100)} />
      </div>

      {/* Explanation */}
      {session.explanation && (
        <div style={{ borderRadius: '8px', padding: '12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-default)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <Info size={13} style={{ color: 'var(--accent-light)' }} />
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)' }}>Explanation</span>
          </div>
          <p style={{ fontSize: '12px', lineHeight: '1.6', color: 'var(--text-secondary)' }}>{session.explanation}</p>
        </div>
      )}

      {/* Suggested fix comparison */}
      {suggestedFix && (
        <div style={{ borderRadius: '8px', padding: '12px', background: 'var(--success-dim)', border: '1px solid rgba(16,185,129,0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <Wrench size={13} style={{ color: 'var(--success)' }} />
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--success)' }}>Suggested Fix</span>
          </div>
          {suggestedFix.before && (
            <pre style={{ fontSize: '10.5px', fontFamily: 'JetBrains Mono, monospace', overflow: 'auto', padding: '6px 8px', borderRadius: '6px', background: 'rgba(239,68,68,0.16)', color: '#fca5a5', whiteSpace: 'pre-wrap', marginBottom: '6px' }}>
              - {suggestedFix.before}
            </pre>
          )}
          <pre style={{ fontSize: '10.5px', fontFamily: 'JetBrains Mono, monospace', overflow: 'auto', padding: '6px 8px', borderRadius: '6px', background: 'rgba(0,0,0,0.3)', color: 'var(--success)', whiteSpace: 'pre-wrap', margin: 0 }}>
            + {suggestedFix.after || suggestedFix}
          </pre>
          {improvedCode && (
            <button
              onClick={() => { updateCode(improvedCode); toast.success('Improved code applied to editor'); }}
              className="btn btn-sm"
              style={{ marginTop: '8px', background: 'rgba(16,185,129,0.2)', color: 'var(--success)', border: '1px solid rgba(16,185,129,0.4)' }}
            >
              <Check size={11} /> Apply Improved Code
            </button>
          )}
        </div>
      )}

      {/* Similar bugs */}
      <div style={{ borderRadius: '8px', padding: '12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-default)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', flexWrap: 'wrap' }}>
          <Database size={13} style={{ color: 'var(--warning)' }} />
          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)' }}>Similar Bug Patterns</span>
          {retrievalMode && (
            <span style={{ marginLeft: 'auto', fontSize: '9px', fontWeight: 600, padding: '1px 6px', borderRadius: '999px', background: 'var(--bg-elevated)', color: retrievalMode === 'chromadb' ? 'var(--success)' : 'var(--text-muted)', border: '1px solid var(--border-default)' }}>
              {retrievalMode === 'chromadb' ? 'ChromaDB Vector' : 'In-Memory Match'}
            </span>
          )}
        </div>
        {loadingBugs ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '12px' }}>
            <InlineLoader label="Searching similar bugs..." />
          </div>
        ) : similarBugs.length === 0 ? (
          <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>No similar historical bug patterns found.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {similarBugs.map((match, i) => (
              <div key={i} style={{ padding: '8px', borderRadius: '6px', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '10px', fontFamily: 'monospace', color: 'var(--text-muted)' }}>{match.bugId}</span>
                  <span style={{ fontSize: '10px', fontWeight: 600, color: match.similarityScore > 70 ? 'var(--success)' : match.similarityScore > 40 ? 'var(--warning)' : 'var(--text-muted)' }}>
                    {match.similarityScore}% match
                  </span>
                </div>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  {match.description}
                </p>
                {match.solution && (
                  <p style={{ fontSize: '11px', color: 'var(--success)' }}>
                    <span style={{ fontWeight: 600 }}>Fix: </span>{match.solution}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ChatMessage (with syntax-fenced code blocks & Copy Code) ────────────────
function CodeBlockWithCopy({ code, lang }) {
  const [copied, setCopied] = React.useState(false);
  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => { });
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div style={{ margin: '6px 0', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--border-default)', background: 'var(--terminal-bg)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 8px', borderBottom: '1px solid var(--border-subtle)', fontSize: '10px', color: 'var(--text-muted)' }}>
        <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{lang || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied ? 'var(--success)' : 'var(--text-secondary)', fontSize: '10px', fontWeight: 500 }}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre style={{ margin: 0, padding: '8px', fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', color: 'var(--text-primary)', overflowX: 'auto', whiteSpace: 'pre-wrap' }}>
        {code}
      </pre>
    </div>
  );
}

function renderChatContent(content) {
  const parts = String(content || '').split(/(```[\s\S]*?```)/g);
  return parts.map((part, idx) => {
    const fence = part.match(/^```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```$/);
    if (fence) {
      return <CodeBlockWithCopy key={idx} lang={fence[1]} code={fence[2].replace(/\n$/, '')} />;
    }
    if (!part) return null;
    return <span key={idx} style={{ whiteSpace: 'pre-wrap' }}>{part}</span>;
  });
}

function ChatMessage({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start', marginBottom: '12px' }}>
      <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '3px', letterSpacing: '0.02em' }}>
        {isUser ? 'You' : 'Inspectra'}
      </span>
      <div style={{ maxWidth: '94%', width: isUser ? 'auto' : '100%' }}>
        <div style={{
          padding: '8px 11px', borderRadius: '6px',
          background: isUser ? 'var(--accent-dim)' : 'var(--bg-tertiary)',
          border: `1px solid ${isUser ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
          fontSize: '12px', lineHeight: '1.55', color: 'var(--text-primary)',
          wordBreak: 'break-word',
        }}>
          {isUser ? msg.content : renderChatContent(msg.content)}
        </div>
        {!isUser && msg.provider && (
          <div style={{ marginTop: '4px' }}>
            <ProviderBadge provider={msg.provider} model={msg.model} isFallback={msg.isFallback} />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── AiChat ───────────────────────────────────────────────────────────────────
function AiChat() {
  const [messages, setMessages] = React.useState([
    { role: 'assistant', content: 'Hi! Ask me anything about your code, security risks, or the latest review findings.' },
  ]);
  const [input, setInput] = React.useState('');
  const [sending, setSending] = React.useState(false);
  const bottomRef = useRef(null);
  const { editorCode, editorLanguage, project, files, activeFileId, analysis } = useWorkspaceStore();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || sending) return;

    const userMsg = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const activeFile = files.find((f) => (f.id || f._id) === activeFileId);
      const apiMessages = [...messages.slice(1), userMsg].map((m) => ({ role: m.role, content: m.content }));
      const response = await aiService.chat({
        messages: apiMessages,
        workspaceContext: {
          code: editorCode,
          language: editorLanguage,
          projectName: project?.name,
          fileName: activeFile?.path || activeFile?.name,
          findings: analysis ? {
            score: analysis.score,
            bugs: (analysis.bugs || []).map((b) => ({ severity: b.severity, category: b.category, line: b.line, title: b.title || b.text })),
          } : undefined,
        },
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: response.message || 'No response received.',
          provider: response.provider,
          model: response.model,
          isFallback: response.isFallback,
        },
      ]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Failed to get a response. Please ensure the AI service is running.' }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
        {messages.map((msg, i) => <ChatMessage key={i} msg={msg} />)}
        {sending && (
          <div style={{ marginBottom: '12px' }}>
            <ChatTypingIndicator label="Inspectra is drafting a response..." />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div style={{ padding: '8px 12px', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: '6px' }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
          placeholder="Ask about your code or findings…"
          disabled={sending}
          style={{
            flex: 1, padding: '7px 10px', fontSize: '12px',
            background: 'var(--bg-tertiary)', border: '1px solid var(--border-default)',
            borderRadius: '8px', color: 'var(--text-primary)', outline: 'none',
          }}
        />
        <button
          onClick={sendMessage}
          disabled={!input.trim() || sending}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0,
            background: input.trim() && !sending ? 'var(--accent)' : 'var(--bg-elevated)',
            color: input.trim() && !sending ? 'white' : 'var(--text-muted)',
            border: 'none', cursor: input.trim() && !sending ? 'pointer' : 'not-allowed',
          }}
        >
          {sending ? <ButtonLoader size={13} /> : <Send size={13} />}
        </button>
      </div>
    </div>
  );
}

// ─── History tab ──────────────────────────────────────────────────────────────
function HistoryTab({ projectId }) {
  const [history, setHistory] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const { setAnalysis } = useWorkspaceStore();
  const { setAiTab } = useUIStore();

  React.useEffect(() => {
    if (!projectId) return;
    setLoading(true);
    aiService.getAnalyses(projectId)
      .then(setHistory)
      .catch(() => { })
      .finally(() => setLoading(false));
  }, [projectId]);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '32px' }}>
      <InlineLoader label="Loading history..." />
    </div>
  );

  if (history.length === 0) return (
    <div style={{ textAlign: 'center', padding: '40px 16px' }}>
      <HistoryIcon size={28} style={{ color: 'var(--text-muted)', margin: '0 auto 8px' }} />
      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>No AI analyses yet</p>
      <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Run AI Analyze on a file to see history here</p>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {history.map((record) => {
        const score = record.analysis?.score || 0;
        const scoreColor = score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--error)';
        return (
          <div
            key={record._id || record.id}
            style={{ padding: '10px 12px', borderRadius: '8px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)', cursor: 'pointer' }}
            onClick={() => { setAnalysis(record.analysis); setAiTab('analysis'); }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                {new Date(record.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </span>
              <span style={{ fontSize: '10px', fontWeight: 700, color: scoreColor }}>Score: {score}</span>
            </div>
            <span style={{ fontSize: '11px', fontFamily: 'monospace', color: 'var(--text-secondary)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {record.code?.substring(0, 50)}…
            </span>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                {record.language} · {record.analysis?.bugs?.length || 0} issue(s)
              </span>
              {record.analysis?.provider && (
                <span style={{ fontSize: '9px', color: record.analysis.isFallback ? 'var(--warning)' : 'var(--success)' }}>
                  {record.analysis.isFallback ? 'fallback' : record.analysis.provider}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main AiPanel ─────────────────────────────────────────────────────────────
export default function AiPanel({ onAnalyze }) {
  const { analysis, debugSession, isAnalyzing, project } = useWorkspaceStore();
  const { aiTab, setAiTab } = useUIStore();
  const projectId = project?._id || project?.id;

  const TABS = [
    { id: 'analysis', label: 'Analysis', icon: Zap },
    { id: 'debug', label: 'Debug', icon: Bug },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'history', label: 'History', icon: HistoryIcon },
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg-secondary)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', flexShrink: 0, borderBottom: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sparkles size={13} style={{ color: 'var(--accent-light)' }} />
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>AI Intelligence</span>
        </div>
        {isAnalyzing && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10px', color: 'var(--accent-light)' }}>
            <ButtonLoader size={11} />
            Analyzing…
          </div>
        )}
      </div>

      {/* Tab bar */}
      <div style={{ display: 'flex', flexShrink: 0, borderBottom: '1px solid var(--border-subtle)' }}>
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = aiTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setAiTab(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '4px',
                padding: '7px 10px', fontSize: '11px', fontFamily: 'inherit',
                background: 'transparent', border: 'none', cursor: 'pointer',
                color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
                transition: 'all 0.15s', flex: 1, justifyContent: 'center',
              }}
            >
              <Icon size={11} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: aiTab === 'chat' ? 'hidden' : 'auto', display: 'flex', flexDirection: 'column' }}>
        {aiTab === 'analysis' && (
          <div style={{ padding: '12px' }}>
            {isAnalyzing ? (
              <div style={{ padding: '24px 8px' }}>
                <AnalysisLoader label="Analyzing code..." sublabel="Checking defects, security, and maintainability" />
              </div>
            ) : !analysis ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 16px', gap: '12px', textAlign: 'center' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--accent-dim)' }}>
                  <Zap size={22} style={{ color: 'var(--accent-light)' }} />
                </div>
                <div>
                  <p style={{ fontSize: '14px', fontWeight: 500, marginBottom: '4px' }}>No analysis yet</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Click AI Analyze to inspect your code</p>
                </div>
                <button onClick={onAnalyze} className="btn btn-primary btn-sm">
                  <Zap size={13} /> Analyze Now
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ borderRadius: '8px', padding: '12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-default)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)' }}>Code Quality Score</span>
                    <span style={{
                      fontSize: '24px', fontWeight: 700, fontFamily: 'Outfit, sans-serif',
                      color: analysis.score >= 80 ? 'var(--success)' : analysis.score >= 50 ? 'var(--warning)' : 'var(--error)',
                    }}>
                      {analysis.score}<span style={{ fontSize: '12px', fontWeight: 400, color: 'var(--text-muted)' }}>/100</span>
                    </span>
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <ProviderBadge
                      provider={analysis.provider}
                      model={analysis.model}
                      isFallback={analysis.isFallback}
                      fallbackReason={analysis.fallbackReason}
                    />
                  </div>
                  {analysis.explanation && (
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.5' }}>{analysis.explanation}</p>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                    <button
                      onClick={onAnalyze}
                      style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <RefreshCw size={10} /> Re-analyze
                    </button>
                  </div>
                </div>

                {analysis.bugs?.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: '11px', fontWeight: 600, color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '8px' }}>
                      <Bug size={12} /> Issues ({analysis.bugs.length})
                    </h3>
                    {analysis.bugs.map((bug, i) => (
                      <IssueCard key={i} issue={typeof bug === 'string' ? { text: bug } : bug} type="bug" />
                    ))}
                  </div>
                )}

                {analysis.optimizations?.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: '11px', fontWeight: 600, color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '8px' }}>
                      <Zap size={12} /> Suggestions ({analysis.optimizations.length})
                    </h3>
                    {analysis.optimizations.map((opt, i) => (
                      <IssueCard key={i} issue={typeof opt === 'string' ? { text: opt } : opt} type="optimization" />
                    ))}
                  </div>
                )}

                {analysis.bugs?.length === 0 && analysis.optimizations?.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '24px' }}>
                    <CheckCircle2 size={28} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
                    <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--success)' }}>No issues detected!</p>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Clean review result</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {aiTab === 'debug' && (
          <div style={{ padding: '12px' }}>
            {!debugSession ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 16px', gap: '12px', textAlign: 'center' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(239,68,68,0.1)' }}>
                  <Bug size={22} style={{ color: 'var(--error)' }} />
                </div>
                <div>
                  <p style={{ fontSize: '14px', fontWeight: 500, marginBottom: '4px' }}>No debug session</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    Run code that fails — Inspectra will diagnose the error automatically here
                  </p>
                </div>
              </div>
            ) : (
              <DebugSessionView session={debugSession} />
            )}
          </div>
        )}

        {aiTab === 'chat' && <AiChat />}

        {aiTab === 'history' && (
          <div style={{ padding: '12px' }}>
            <HistoryTab projectId={projectId} />
          </div>
        )}
      </div>
    </div>
  );
}
