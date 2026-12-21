'use client';

import React from 'react';

interface MaisonLoaderProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  tone?: 'dark' | 'light';
  label?: string;
  loop?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: { width: 42, height: 16, stroke: 3.4 },
  sm: { width: 64, height: 24, stroke: 2.8 },
  md: { width: 132, height: 48, stroke: 2.2 },
  lg: { width: 220, height: 78, stroke: 2.0 },
} as const;

/**
 * Hand-drawn monoline signature paths for uppercase handwritten "NOVEQ".
 * Drawn sequentially left-to-right with natural stroke-dashoffset timing.
 */
const SIGNATURE_STROKES = [
  // N — left stem up, diagonal down, right stem up
  {
    d: 'M 14 58 C 15 44, 17 27, 21 15 C 24 27, 30 44, 37 56 C 41 42, 45 27, 50 15',
    length: 148,
    delay: '0ms',
    dur: '280ms',
  },
  // O — natural single calligraphic loop
  {
    d: 'M 77 16 C 63 16, 56 30, 56 43 C 56 54, 63 60, 74 59 C 87 58, 96 45, 95 31 C 94 20, 87 15, 75 16',
    length: 146,
    delay: '220ms',
    dur: '260ms',
  },
  // V — sweeping down-stroke and crisp return up-stroke
  {
    d: 'M 105 16 C 109 32, 113 47, 117 58 C 124 44, 132 29, 139 15',
    length: 108,
    delay: '420ms',
    dur: '220ms',
  },
  // E — spine, top curve, middle bar, base sweep
  {
    d: 'M 171 16 C 161 15, 151 16, 145 18 C 144 31, 143 45, 142 57 C 152 58, 162 58, 171 56',
    length: 112,
    delay: '590ms',
    dur: '230ms',
  },
  {
    d: 'M 145 36 C 153 35.5, 161 35, 167 35',
    length: 34,
    delay: '720ms',
    dur: '120ms',
  },
  // Q — rounded bowl + signature sweeping tail
  {
    d: 'M 202 16 C 188 16, 181 30, 181 43 C 181 54, 188 60, 199 59 C 212 58, 220 45, 219 31 C 218 20, 211 15, 200 16',
    length: 142,
    delay: '790ms',
    dur: '240ms',
  },
  {
    d: 'M 203 48 C 211 55, 220 63, 232 67',
    length: 44,
    delay: '960ms',
    dur: '150ms',
  },
] as const;

export function MaisonRibbonLoader({
  size = 'md',
  tone = 'dark',
  label,
  loop = true,
  className = '',
}: MaisonLoaderProps) {
  const dimensions = SIZE_MAP[size];
  const isLight = tone === 'light';
  const strokeColor = isLight ? '#F7F6F3' : '#111110';
  const guideColor = isLight ? 'rgba(247,246,243,0.16)' : 'rgba(17,17,16,0.10)';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label || 'Loading NOVEQ'}
      className={`inline-flex flex-col items-center justify-center select-none ${className}`}
    >
      <svg
        width={dimensions.width}
        height={dimensions.height}
        viewBox="0 0 244 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="overflow-visible shrink-0"
      >
        {/* Whisper-faint ink guide so the form feels anchored from frame 1 */}
        {SIGNATURE_STROKES.map((s, idx) => (
          <path
            key={`guide-${idx}`}
            d={s.d}
            stroke={guideColor}
            strokeWidth={dimensions.stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {/* Animated handwritten pen strokes */}
        {SIGNATURE_STROKES.map((s, idx) => (
          <path
            key={`ink-${idx}`}
            d={s.d}
            stroke={strokeColor}
            strokeWidth={dimensions.stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={
              {
                strokeDasharray: s.length,
                strokeDashoffset: s.length,
                '--nvq-len': `${s.length}`,
                animationDelay: s.delay,
                animationDuration: s.dur,
              } as React.CSSProperties
            }
            className={loop ? 'nvq-sig-stroke-loop' : 'nvq-sig-stroke-once'}
          />
        ))}
      </svg>

      {label ? (
        <span
          className={`mt-3 text-xs font-normal tracking-wide ${
            isLight ? 'text-bone/85' : 'text-muted-taupe'
          }`}
        >
          {label}
        </span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  );
}

export const MaisonCharmLoader = MaisonRibbonLoader;
