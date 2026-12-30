import React from 'react';
import { createPortal } from 'react-dom';

/**
 * InspectraLoader — Precision Aperture Loading Mark.
 * Uses the four chamfered blades of the official Inspectra symbol with
 * restrained expansion motion, a soft mint scan pass through the negative-space 'I',
 * and a pulsing core. Strictly honors prefers-reduced-motion.
 */
export function InspectraLoader({ size = 'md', label = '', sublabel = '' }) {
  const px = size === 'sm' ? 22 : size === 'lg' ? 52 : 36;

  return (
    <div
      className="inline-flex flex-col items-center justify-center gap-3 select-none"
      role="status"
      aria-live="polite"
      aria-label={label || 'Loading'}
    >
      <div className="inspectra-loader-mark" style={{ width: px, height: px }}>
        <svg
          width={px}
          height={px}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect
            x="0.75"
            y="0.75"
            width="30.5"
            height="30.5"
            rx="7"
            fill="var(--bg-elevated)"
            stroke="var(--border-default)"
            strokeWidth="1.15"
          />
          <g transform="translate(3.2, 3.2) scale(0.8)">
            {/* Animated Precision Aperture Blades */}
            <path className="pa-blade pa-tl" d="M4 10L10 4H14V8.5H10.5L8.5 10.5V14.5H4V10Z" fill="var(--text-primary)" />
            <path className="pa-blade pa-tr" d="M28 10L22 4H18V8.5H21.5L23.5 10.5V14.5H28V10Z" fill="var(--accent)" />
            <path className="pa-blade pa-bl" d="M4 22L10 28H14V23.5H10.5L8.5 21.5V17.5H4V22Z" fill="var(--accent)" />
            <path className="pa-blade pa-br" d="M28 22L22 28H18V23.5H21.5L23.5 21.5V17.5H28V22Z" fill="var(--text-primary)" />
            {/* Soft horizontal scan pass through the negative-space 'I' */}
            <rect className="pa-scan" x="4" y="15.1" width="24" height="1.8" rx="0.9" fill="var(--accent)" />
            {/* Central precision core */}
            <rect className="inspectra-core-pulse" x="14.2" y="14.2" width="3.6" height="3.6" rx="0.8" fill="var(--accent-strong)" />
          </g>
        </svg>
      </div>
      {(label || sublabel) && (
        <div className="text-center">
          {label && (
            <div className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
              {label}
            </div>
          )}
          {sublabel && (
            <div className="text-[11px] mt-0.5 mono" style={{ color: 'var(--text-muted)' }}>
              {sublabel}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Full-viewport fixed portal overlay mounted on document.body */
export function LoadingOverlay({ label = 'Initializing Inspectra', sublabel = 'Preparing workspace...' }) {
  const overlay = (
    <div
      data-testid="inspectra-loading-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        background: 'var(--bg-primary)',
        padding: '24px',
        boxSizing: 'border-box',
      }}
    >
      <div
        data-testid="inspectra-loader-group"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          maxWidth: '100%',
        }}
      >
        <InspectraLoader size="lg" label={label} sublabel={sublabel} />
        <div style={{ width: '176px', maxWidth: '100%' }}>
          <ProgressIndicator />
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(overlay, document.body) : overlay;
}

/** Full-viewport centered route loader portaled to document.body */
export function PageLoader({ label = 'Loading view...' }) {
  const overlay = (
    <div
      data-testid="inspectra-page-loader"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9990,
        background: 'var(--bg-primary)',
        padding: '24px',
        boxSizing: 'border-box',
      }}
    >
      <div
        data-testid="inspectra-page-loader-group"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '14px',
          maxWidth: '100%',
        }}
      >
        <InspectraLoader size="md" label={label} />
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(overlay, document.body) : overlay;
}

/** Compact inline loader for toolbars, panels, and metadata rows */
export function InlineLoader({ label = 'Loading...' }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }} role="status">
      <InspectraLoader size="sm" />
      <span>{label}</span>
    </span>
  );
}

/** Compact button-safe indicator that preserves button dimensions */
export function ButtonLoader({ size = 14 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <g className="inspectra-reticle-spin">
        <path d="M5 9L9 5H11V8H9.2L8 9.2V11H5V9Z" fill="currentColor" fillOpacity="0.9" />
        <path d="M19 9L15 5H13V8H14.8L16 9.2V11H19V9Z" fill="currentColor" fillOpacity="0.45" />
        <path d="M5 15L9 19H11V16H9.2L8 14.8V13H5V15Z" fill="currentColor" fillOpacity="0.45" />
        <path d="M19 15L15 19H13V16H14.8L16 14.8V13H19V15Z" fill="currentColor" fillOpacity="0.9" />
      </g>
    </svg>
  );
}

/** Surface skeleton block */
export function Skeleton({ className = '', style = {} }) {
  return <div className={`skeleton rounded-md ${className}`} style={style} aria-hidden="true" />;
}
export const SkeletonLoader = Skeleton;

/** Indeterminate linear Arctic Mint progress rail (never fakes percentages) */
export function ProgressIndicator({ label = '' }) {
  return (
    <div className="w-full" role="progressbar" aria-label={label || 'In progress'}>
      {label && (
        <div className="text-[11px] mb-1.5 flex items-center justify-between" style={{ color: 'var(--text-muted)' }}>
          <span>{label}</span>
        </div>
      )}
      <div
        className="w-full h-[2px] rounded-full overflow-hidden relative"
        style={{ background: 'var(--border-default)' }}
      >
        <div className="inspectra-progress-bar h-full rounded-full" style={{ background: 'var(--accent)' }} />
      </div>
    </div>
  );
}

/** Contextual loader for AI static analysis, debugging, and autofix */
export function AnalysisLoader({ label = 'Analyzing code...', sublabel = 'Evaluating structure, security, and defects' }) {
  return (
    <div
      data-testid="analysis-loader"
      className="rounded-lg p-5 flex flex-col items-center justify-center gap-3 text-center"
      style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)' }}
    >
      <InspectraLoader size="md" label={label} sublabel={sublabel} />
      <div className="w-full max-w-[200px]">
        <ProgressIndicator />
      </div>
    </div>
  );
}

/** Unified AI thinking indicator for analysis, debug, autofix, and chat */
export function AIThinkingIndicator({ label = 'Inspectra is analyzing...' }) {
  return (
    <div
      data-testid="ai-thinking-indicator"
      className="inline-flex items-center gap-2.5 px-3 py-2 rounded-md text-xs"
      style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
      role="status"
    >
      <InspectraLoader size="sm" />
      <span>{label}</span>
    </div>
  );
}

/** Contextual loader for isolated Docker execution */
export function ExecutionLoader({ status = 'running', label = 'Running in container...', sublabel = 'Isolated sandbox execution' }) {
  const color =
    status === 'failed'
      ? 'var(--error)'
      : status === 'completed'
      ? 'var(--success)'
      : 'var(--text-primary)';

  return (
    <div data-testid="execution-loader" className="flex items-center gap-3 py-2 text-xs mono" style={{ color: 'var(--text-secondary)' }} role="status">
      <InspectraLoader size="sm" />
      <div className="min-w-0">
        <div style={{ color }}>{label}</div>
        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{sublabel}</div>
      </div>
    </div>
  );
}

/** Minimalist Precision Aperture typing indicator for AI Chat */
export const ChatTypingIndicator = AIThinkingIndicator;

export default InspectraLoader;
