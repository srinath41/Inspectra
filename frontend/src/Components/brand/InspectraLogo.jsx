import React from 'react';

/**
 * InspectraLogo — Precision Aperture Brand Mark.
 * Four chamfered geometric blades frame a central negative-space 'I'
 * with an Arctic Mint precision core. Sharp and distinctive down to 16×16 px.
 */
export default function InspectraLogo({ size = 28, showWordmark = false, monochrome = false }) {
  const frameFill = monochrome ? 'none' : 'var(--bg-elevated)';
  const frameStroke = monochrome ? 'currentColor' : 'var(--border-default)';
  const bladePrimary = monochrome ? 'currentColor' : 'var(--text-primary)';
  const bladeAccent = monochrome ? 'currentColor' : 'var(--accent)';
  const coreColor = monochrome ? 'currentColor' : 'var(--accent-strong)';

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
          strokeWidth="1.15"
        />
        <g transform="translate(3.2, 3.2) scale(0.8)">
          <path d="M4 10L10 4H14V8.5H10.5L8.5 10.5V14.5H4V10Z" fill={bladePrimary} />
          <path d="M28 10L22 4H18V8.5H21.5L23.5 10.5V14.5H28V10Z" fill={bladeAccent} fillOpacity={monochrome ? 0.72 : 1} />
          <path d="M4 22L10 28H14V23.5H10.5L8.5 21.5V17.5H4V22Z" fill={bladeAccent} fillOpacity={monochrome ? 0.72 : 1} />
          <path d="M28 22L22 28H18V23.5H21.5L23.5 21.5V17.5H28V22Z" fill={bladePrimary} />
          <rect x="14.2" y="14.2" width="3.6" height="3.6" rx="0.8" fill={coreColor} />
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
