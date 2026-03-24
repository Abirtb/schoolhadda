import React from 'react';
import { motion } from 'framer-motion';

/** Kawaii/chibi mascot: big head, simple shapes, dot eyes, blush. */
export interface KawaiiMascotProps {
  /** Size in pixels (width/height of SVG). */
  size?: number;
  /** Optional CSS class. */
  className?: string;
  /** Whether to animate (gentle bounce). */
  animate?: boolean;
  /** Variant: default (owl), wave (one arm up), book (holding book). */
  variant?: 'default' | 'wave' | 'book';
}

const BLUSH = '#FFB5C5';
const BODY = '#A8D8EA';
const BELLY = '#E8F6FA';
const EYE = '#2D3748';
const HIGHLIGHT = '#FFFFFF';
const BEAK = '#FFB347';
const BOOK_COVER = '#6BCB77';
const BOOK_PAGES = '#FEF9E7';

export const KawaiiMascot: React.FC<KawaiiMascotProps> = ({
  size = 200,
  className = '',
  animate = true,
  variant = 'default',
}) => {
  const Wrapper = animate ? motion.svg : 'svg';

  return (
    <Wrapper
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      {...(animate && {
        animate: { y: [0, -6, 0], rotate: [0, 2, -2, 0] },
        transition: { duration: 2.5, repeat: Infinity, ease: 'easeInOut' },
      })}
      style={{ overflow: 'visible' }}
    >
      {/* Shadow under body */}
      <ellipse cx="100" cy="178" rx="42" ry="8" fill="rgba(0,0,0,0.08)" />

      {/* Tiny body (chibi: small below head) */}
      <ellipse cx="100" cy="138" rx="38" ry="32" fill={BODY} stroke="#8BC4D9" strokeWidth="2" />
      <ellipse cx="100" cy="132" rx="28" ry="18" fill={BELLY} />

      {/* Big head (most of the character) */}
      <circle cx="100" cy="88" r="58" fill={BODY} stroke="#8BC4D9" strokeWidth="2" />

      {/* Ears / feather tufts (simple rounded triangles) */}
      <path d="M 52 50 Q 40 30 55 45 Q 58 42 52 50" fill={BODY} stroke="#8BC4D9" strokeWidth="1.5" />
      <path d="M 148 50 Q 160 30 145 45 Q 142 42 148 50" fill={BODY} stroke="#8BC4D9" strokeWidth="1.5" />

      {/* Blush (kawaii cheeks) */}
      <ellipse cx="58" cy="92" rx="12" ry="8" fill={BLUSH} opacity="0.9" />
      <ellipse cx="142" cy="92" rx="12" ry="8" fill={BLUSH} opacity="0.9" />

      {/* Big kawaii eyes: left */}
      <ellipse cx="78" cy="82" rx="14" ry="18" fill={EYE} />
      <ellipse cx="80" cy="78" rx="5" ry="6" fill={HIGHLIGHT} />
      {/* Right */}
      <ellipse cx="122" cy="82" rx="14" ry="18" fill={EYE} />
      <ellipse cx="124" cy="78" rx="5" ry="6" fill={HIGHLIGHT} />

      {/* Beak (small triangle) */}
      <path d="M 100 98 L 92 108 L 108 108 Z" fill={BEAK} stroke="#E09B5C" strokeWidth="1" />

      {/* Smile (simple curve) */}
      <path d="M 82 112 Q 100 120 118 112" stroke="#2D3748" strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* Arms / props by variant */}
      {variant === 'wave' && (
        <>
          <ellipse cx="62" cy="128" rx="14" ry="10" fill={BODY} stroke="#8BC4D9" strokeWidth="1.5" transform="rotate(-25 62 128)" />
          <ellipse cx="148" cy="122" rx="12" ry="14" fill={BODY} stroke="#8BC4D9" strokeWidth="1.5" transform="rotate(20 148 122)" />
        </>
      )}
      {variant === 'book' && (
        <>
          <rect x="128" y="118" width="24" height="28" rx="4" fill={BOOK_COVER} stroke="#5AB56A" strokeWidth="1.5" transform="rotate(15 140 132)" />
          <rect x="130" y="120" width="18" height="24" rx="2" fill={BOOK_PAGES} transform="rotate(15 139 132)" />
          <ellipse cx="62" cy="128" rx="14" ry="10" fill={BODY} stroke="#8BC4D9" strokeWidth="1.5" transform="rotate(-25 62 128)" />
        </>
      )}
      {variant === 'default' && (
        <>
          <ellipse cx="62" cy="128" rx="14" ry="10" fill={BODY} stroke="#8BC4D9" strokeWidth="1.5" transform="rotate(-15 62 128)" />
          <ellipse cx="138" cy="128" rx="14" ry="10" fill={BODY} stroke="#8BC4D9" strokeWidth="1.5" transform="rotate(15 138 128)" />
        </>
      )}
    </Wrapper>
  );
};

export default KawaiiMascot;
