import React, { useId } from 'react';

interface UzbekGirihPatternProps {
  className?: string;
  variant?: 'hero' | 'ambient';
}

/**
 * Samarkand / Bukhara inspired 8-pointed Uzbek Girih geometric architecture
 * layered over an obsidian precision grid and Registon turquoise-emerald dome aura.
 */
export const UzbekGirihPattern: React.FC<UzbekGirihPatternProps> = ({
  className = '',
  variant = 'hero',
}) => {
  const uid = useId().replace(/:/g, '');
  const girihPatternId = `uzbek-girih-${uid}`;
  const gridPatternId = `micro-grid-${uid}`;
  const ribbonGradId = `girih-ribbon-${uid}`;

  const isHero = variant === 'hero';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* 1. Top Architectural Specular Horizon Line */}
      <div
        className="absolute inset-x-0 top-0 h-px opacity-75"
        style={{
          background:
            'linear-gradient(90deg, transparent 5%, rgba(52, 211, 153, 0.25) 28%, rgba(255, 255, 255, 0.42) 50%, rgba(56, 189, 248, 0.25) 72%, transparent 95%)',
        }}
      />

      {/* 2. Registon Turquoise & Emerald Ambient Dome Aura */}
      <div
        className={`animate-girih-dome absolute left-1/2 -top-24 w-full max-w-6xl ${
          isHero ? 'h-[620px]' : 'h-[480px]'
        }`}
        style={{
          background: isHero
            ? 'radial-gradient(ellipse 68% 54% at 50% 22%, rgba(16, 185, 129, 0.14) 0%, rgba(56, 189, 248, 0.085) 36%, rgba(255, 255, 255, 0.025) 62%, transparent 82%)'
            : 'radial-gradient(ellipse 65% 50% at 50% 18%, rgba(16, 185, 129, 0.085) 0%, rgba(56, 189, 248, 0.045) 40%, transparent 78%)',
        }}
      />

      {/* Secondary asymmetric side light orbs for depth */}
      <div
        className="animate-girih-orb absolute -left-32 top-36 h-[380px] w-[380px] rounded-full blur-3xl"
        style={{
          background: isHero
            ? 'radial-gradient(circle, rgba(16, 185, 129, 0.07) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(16, 185, 129, 0.04) 0%, transparent 70%)',
        }}
      />
      <div
        className="animate-girih-orb absolute -right-32 top-52 h-[420px] w-[420px] rounded-full blur-3xl"
        style={{
          animationDelay: '-7s',
          background: isHero
            ? 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, rgba(56, 189, 248, 0.04) 45%, transparent 72%)'
            : 'radial-gradient(circle, rgba(99, 102, 241, 0.045) 0%, transparent 72%)',
        }}
      />

      {/* 3. Precision Architectural Micro-Grid */}
      <svg
        className={`absolute inset-0 h-full w-full ${isHero ? 'opacity-[0.045]' : 'opacity-[0.03]'}`}
        style={{
          maskImage:
            'radial-gradient(ellipse 92% 72% at 50% 24%, black 35%, transparent 94%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 72% at 50% 24%, black 35%, transparent 94%)',
        }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={gridPatternId}
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="#A1A1AA"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${gridPatternId})`} />
      </svg>

      {/* 4. Rich Two-Tone Samarkand 8-Fold Girih Star Lattice */}
      <svg
        className={`absolute inset-0 h-full w-full ${
          isHero ? 'opacity-[0.145]' : 'opacity-[0.085]'
        }`}
        style={{
          maskImage: isHero
            ? 'radial-gradient(ellipse 94% 76% at 50% 26%, black 42%, rgba(0,0,0,0.45) 72%, transparent 98%)'
            : 'radial-gradient(ellipse 90% 70% at 50% 20%, black 30%, transparent 92%)',
          WebkitMaskImage: isHero
            ? 'radial-gradient(ellipse 94% 76% at 50% 26%, black 42%, rgba(0,0,0,0.45) 72%, transparent 98%)'
            : 'radial-gradient(ellipse 90% 70% at 50% 20%, black 30%, transparent 92%)',
        }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={ribbonGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#34D399" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#E2E8F0" stopOpacity="0.9" />
          </linearGradient>

          <pattern
            id={girihPatternId}
            width="160"
            height="160"
            patternUnits="userSpaceOnUse"
          >
            {/* Outer Architectural Framing Diamonds */}
            <g
              fill="none"
              stroke="#7DD3FC"
              strokeOpacity="0.45"
              strokeWidth="0.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="80,0 120,40 80,80 40,40" />
              <polygon points="80,80 120,120 80,160 40,120" />
              <polygon points="0,80 40,40 80,80 40,120" />
              <polygon points="80,80 120,40 160,80 120,120" />
              <circle cx="80" cy="80" r="56" strokeDasharray="2 4" strokeOpacity="0.35" />
            </g>

            {/* Primary Seamless 8-Fold Girih Star & Interlace */}
            <g
              fill="none"
              stroke={`url(#${ribbonGradId})`}
              strokeWidth="0.95"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Central 8-pointed Star (Rub el Hizb Girih Motif — two rotated squares + star arms) */}
              <rect x="56" y="56" width="48" height="48" rx="1" strokeOpacity="0.55" />
              <rect
                x="56"
                y="56"
                width="48"
                height="48"
                rx="1"
                transform="rotate(45 80 80)"
                strokeOpacity="0.55"
              />

              {/* Crisp Outer 10-vertex / 8-fold Star Silhouette */}
              <polygon
                points="80,40 89,65 118,65 94,83 103,112 80,94 57,112 66,83 42,65 71,65"
                strokeWidth="1.05"
              />

              {/* Inner Rosette Octagon */}
              <polygon
                points="80,54 98,62 106,80 98,98 80,106 62,98 54,80 62,62"
                strokeWidth="0.7"
                strokeDasharray="2 2.5"
              />

              {/* Radiating Girih Interlace Arms (Cardinals & Diagonals) */}
              <line x1="80" y1="0" x2="80" y2="40" />
              <line x1="80" y1="120" x2="80" y2="160" />
              <line x1="0" y1="80" x2="40" y2="80" />
              <line x1="120" y1="80" x2="160" y2="80" />

              <line x1="0" y1="0" x2="58" y2="58" />
              <line x1="160" y1="0" x2="102" y2="58" />
              <line x1="0" y1="160" x2="58" y2="102" />
              <line x1="160" y1="160" x2="102" y2="102" />

              {/* Seamless Corner Star Quartiles */}
              <path d="M 0,38 L 16,16 L 38,0 M 0,24 L 24,0" />
              <path d="M 160,38 L 144,16 L 122,0 M 160,24 L 136,0" />
              <path d="M 0,122 L 16,144 L 38,160 M 0,136 L 24,160" />
              <path d="M 160,122 L 144,144 L 122,160 M 160,136 L 136,160" />
            </g>

            {/* Inlaid Gold & Emerald Geometric Vertices */}
            <g>
              <circle cx="80" cy="80" r="2.2" fill="#34D399" fillOpacity="0.9" />
              <circle cx="80" cy="80" r="6" fill="none" stroke="#34D399" strokeOpacity="0.5" strokeWidth="0.6" />
              <circle cx="0" cy="0" r="2" fill="#FDE68A" fillOpacity="0.75" />
              <circle cx="160" cy="0" r="2" fill="#FDE68A" fillOpacity="0.75" />
              <circle cx="0" cy="160" r="2" fill="#FDE68A" fillOpacity="0.75" />
              <circle cx="160" cy="160" r="2" fill="#FDE68A" fillOpacity="0.75" />
              <circle cx="80" cy="40" r="1.4" fill="#BAE6FD" fillOpacity="0.85" />
              <circle cx="80" cy="120" r="1.4" fill="#BAE6FD" fillOpacity="0.85" />
              <circle cx="40" cy="80" r="1.4" fill="#BAE6FD" fillOpacity="0.85" />
              <circle cx="120" cy="80" r="1.4" fill="#BAE6FD" fillOpacity="0.85" />
            </g>
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill={`url(#${girihPatternId})`} />
      </svg>

      {/* 5. Bottom Seamless Horizon Fade to Pure Obsidian */}
      <div
        className="absolute inset-x-0 bottom-0 h-40"
        style={{
          background: 'linear-gradient(to top, #000000 10%, transparent 100%)',
        }}
      />
    </div>
  );
};
