import React, { Suspense, lazy } from 'react';
import { createPortal } from 'react-dom';

// Lazy-load Three.js 3D scene so small bundles stay lightweight
const LazyBinaryScene = lazy(() => import('./BinaryIntelligenceScene'));

/** Compact static binary mark for fallback / small inline contexts (avoids multiple WebGL contexts) */
function CompactBinaryMark({ px = 22 }) {
  return (
    <svg width={px} height={px} viewBox="0 0 32 32" fill="none" aria-hidden="true" className="shrink-0">
      <g className="inspectra-reticle-spin">
        <circle cx="16" cy="16" r="12" stroke="var(--border-strong)" strokeWidth="1.6" strokeDasharray="5.5 3.5" />
        <ellipse cx="16" cy="16" rx="11.5" ry="4.8" transform="rotate(-32 16 16)" stroke="var(--accent)" strokeWidth="1.6" />
        <circle cx="16" cy="16" r="4.8" stroke="var(--text-primary)" strokeWidth="1.9" />
        <rect x="14.9" y="11.6" width="2.2" height="8.8" rx="0.7" fill="var(--accent)" />
      </g>
    </svg>
  );
}

/**
 * InspectraLoader — Unified Binary Intelligence Loader.
 * Uses the real Three.js WebGL 3D Binary Kinetic Sculpture for md/lg contexts
 * and a lightweight SVG mark for compact inline contexts (avoids spawning many WebGL contexts).
 */
export function InspectraLoader({ size = 'md', label = '', sublabel = '' }) {
  const px = size === 'sm' ? 22 : size === 'lg' ? 156 : 84;
  const use3D = size !== 'sm';

  return (
    <div
      className="inline-flex flex-col items-center justify-center gap-3 select-none"
      role="status"
      aria-live="polite"
      aria-label={label || 'Loading'}
    >
      {use3D ? (
        <Suspense fallback={<CompactBinaryMark px={Math.min(px, 54)} />}>
          <LazyBinaryScene px={px} />
        </Suspense>
      ) : (
        <CompactBinaryMark px={px} />
      )}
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
          gap: '14px',
          maxWidth: '100%',
        }}
      >
        <InspectraLoader size="lg" label={label} sublabel={sublabel} />
        <div style={{ width: '188px', maxWidth: '100%' }}>
          <ProgressIndicator />
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(overlay, document.body) : overlay;
}

export const AppBootstrapLoader = LoadingOverlay;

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

export const RouteLoader = PageLoader;

/** Compact inline loader for toolbars, panels, and metadata rows */
export function InlineLoader({ label = 'Loading...' }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }} role="status">
      <InspectraLoader size="sm" />
      <span>{label}</span>
    </span>
  );
}

export const PanelLoader = InlineLoader;

/** Compact button-safe binary loader preserving button dimensions */
export function ButtonLoader({ size = 14 }) {
  return <CompactBinaryMark px={size} />;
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

export const AIProcessingLoader = AnalysisLoader;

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

export const ChatTypingIndicator = AIThinkingIndicator;

export default InspectraLoader;
