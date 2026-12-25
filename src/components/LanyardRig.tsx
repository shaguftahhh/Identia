/**
 * LanyardRig.tsx
 * Woven matte lanyard strap, brushed-metal crimp clamp, swivel ring,
 * and J-hook seated cleanly inside the card's die-cut slot punch.
 */

import type { DesignPalette } from '../utils/studioLogic.ts';

interface LanyardRigProps {
  palette: DesignPalette;
  strapHeight?: number;
}

export function LanyardRig({ palette, strapHeight = 96 }: LanyardRigProps) {
  return (
    <div
      className="relative flex flex-col items-center select-none pointer-events-none"
      style={{ marginBottom: '-18px', zIndex: 12 }}
      aria-hidden="true"
    >
      {/* Woven matte strap with subtle diagonal weave and stitched accent edges */}
      <div
        style={{
          width: '26px',
          height: `${strapHeight}px`,
          backgroundColor: palette.lanyardColor,
          backgroundImage: `
            repeating-linear-gradient(
              45deg,
              rgba(255, 255, 255, 0.05) 0px,
              rgba(255, 255, 255, 0.05) 2px,
              transparent 2px,
              transparent 6px
            ),
            repeating-linear-gradient(
              -45deg,
              rgba(0, 0, 0, 0.18) 0px,
              rgba(0, 0, 0, 0.18) 2px,
              transparent 2px,
              transparent 6px
            )
          `,
          borderLeft: `1.5px solid ${palette.lanyardEdge}55`,
          borderRight: `1.5px solid ${palette.lanyardEdge}55`,
          boxShadow: '0 10px 24px rgba(2, 6, 18, 0.55)',
          position: 'relative',
        }}
      >
        {/* Subtle vertical center seam stitch */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: '50%',
            width: '1px',
            transform: 'translateX(-50%)',
            background: `linear-gradient(180deg, transparent 0%, ${palette.lanyardEdge}40 45%, ${palette.lanyardEdge}80 100%)`,
          }}
        />
      </div>

      {/* Brushed-metal crimp collar + swivel ring + J-hook */}
      <svg
        width="44"
        height="48"
        viewBox="0 0 44 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          marginTop: '-2px',
          filter: 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.55))',
        }}
      >
        <defs>
          <linearGradient id="identia-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E6ECF5" />
            <stop offset="35%" stopColor="#8E9CB3" />
            <stop offset="68%" stopColor="#F0F4FA" />
            <stop offset="100%" stopColor="#5C687D" />
          </linearGradient>
          <linearGradient id="identia-metal-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B8C4D8" />
            <stop offset="100%" stopColor="#465166" />
          </linearGradient>
        </defs>

        {/* Strap crimp clamp */}
        <rect
          x="8"
          y="0"
          width="28"
          height="13"
          rx="3"
          fill="url(#identia-metal)"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="0.8"
        />
        <line x1="11" y1="4.5" x2="33" y2="4.5" stroke="rgba(20,30,50,0.35)" strokeWidth="1" />
        <line x1="11" y1="8.5" x2="33" y2="8.5" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />

        {/* Swivel barrel */}
        <rect x="17" y="12.5" width="10" height="8" rx="3" fill="url(#identia-metal-dark)" />
        <circle cx="22" cy="16.5" r="2" fill="#E9EFF8" opacity="0.8" />

        {/* Keyring / split ring */}
        <circle
          cx="22"
          cy="24.5"
          r="5"
          stroke="url(#identia-metal)"
          strokeWidth="2.8"
          fill="none"
        />

        {/* J-hook clasp seated into the die-cut slot */}
        <path
          d="M22 29.5 V39 C22 42.5 18.8 44 17.5 41.5 C16.5 39.5 17.8 37.2 20 37.2"
          stroke="url(#identia-metal)"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M22 29.5 V39 C22 42.5 18.8 44 17.5 41.5"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="0.9"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </div>
  );
}
