import React from 'react';

/**
 * InspectraLogo — Binary Intelligence Symbol.
 * Interlocking geometric 0-rings and 1-monoliths forming a precision
 * astrolabe around a binary core. Zero text inside the symbol.
 */
export default function InspectraLogo({ size = 28, showWordmark = false, monochrome = false }) {
  const frameFill = monochrome ? 'none' : 'var(--bg-elevated)';
  const frameStroke = monochrome ? 'currentColor' : 'var(--border-default)';
  const trackOuter = monochrome ? 'currentColor' : 'var(--border-strong)';
  const orbitA = monochrome ? 'currentColor' : 'var(--accent)';
  const orbitB = monochrome ? 'currentColor' : 'var(--accent-strong)';
  const primary = monochrome ? 'currentColor' : 'var(--text-primary)';
  const nodeFill = monochrome ? 'none' : 'var(--bg-primary)';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Inspectra"
        style={{ flexShrink: 0, display: 'block' }}
      >
        <rect
          x="0.75"
          y="0.75"
          width="30.5"
          height="30.5"
          rx="7"
          fill={frameFill}
          stroke={frameStroke}
          strokeWidth="1.05"
        />
        <g transform="translate(2.4, 2.4) scale(0.85)">
          <circle cx="16" cy="16" r="12.5" stroke={trackOuter} strokeOpacity={monochrome ? 0.45 : 1} strokeWidth="1.35" strokeDasharray="4.5 2.4" />
          <ellipse cx="16" cy="16" rx="12.2" ry="5.1" transform="rotate(-32 16 16)" stroke={orbitA} strokeWidth="1.45" />
          <ellipse cx="16" cy="16" rx="12.2" ry="5.1" transform="rotate(32 16 16)" stroke={orbitB} strokeWidth="1.25" strokeOpacity={monochrome ? 0.7 : 0.85} />
          {/* Cardinal 1-monolith bars */}
          <rect x="15.05" y="1.6" width="1.9" height="4.2" rx="0.6" fill={primary} />
          <rect x="15.05" y="26.2" width="1.9" height="4.2" rx="0.6" fill={primary} />
          {/* Lateral 0-ring nodes */}
          <circle cx="4.2" cy="16" r="2.1" fill={nodeFill} stroke={orbitA} strokeWidth="1.35" />
          <circle cx="27.8" cy="16" r="2.1" fill={nodeFill} stroke={orbitA} strokeWidth="1.35" />
          {/* Central binary core: hollow '0' intersected by vertical '1' */}
          <circle cx="16" cy="16" r="5" fill={nodeFill} stroke={primary} strokeWidth="1.95" />
          <rect x="14.9" y="11.7" width="2.2" height="8.6" rx="0.7" fill={orbitA} />
        </g>
      </svg>
      {showWordmark && (
        <span
          style={{
            fontSize: Math.max(12, Math.round(size * 0.52)),
            fontWeight: 600,
            letterSpacing: '0.13em',
            color: 'var(--text-primary)',
            lineHeight: 1,
          }}
        >
          INSPECTRA
        </span>
      )}
    </span>
  );
}
