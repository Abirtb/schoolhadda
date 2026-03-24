import React from 'react';
import { motion } from 'framer-motion';

/** Kawaii star: simple 4-point rounded star. */
export function KawaiiStar({ size = 48, className = '' }: { size?: number; className?: string }) {
  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.1, 1] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path
        d="M12 2 L13.5 8.5 L20 10 L14.5 14 L15.5 20 L12 17 L8.5 20 L9.5 14 L4 10 L10.5 8.5 Z"
        fill="#FFE66D"
        stroke="#F5D547"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}

/** Kawaii cloud: simple rounded blob. */
export function KawaiiCloud({ size = 56, className = '' }: { size?: number; className?: string }) {
  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 56 32"
      width={size}
      height={(size * 32) / 56}
      className={className}
      animate={{ x: [0, 6, 0], opacity: [0.8, 1, 0.8] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
    >
      <ellipse cx="18" cy="20" rx="14" ry="10" fill="white" opacity="0.95" />
      <ellipse cx="38" cy="18" rx="16" ry="11" fill="white" opacity="0.95" />
      <ellipse cx="28" cy="14" rx="12" ry="10" fill="white" opacity="0.95" />
    </motion.svg>
  );
}

/** Kawaii heart (simple rounded blob). */
export function KawaiiHeart({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      animate={{ scale: [1, 1.15, 1] }}
      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path
        d="M12 21c-.3 0-.6-.1-.8-.3C6.2 16.2 2 12.4 2 8.5 2 5.5 4.5 3 7.5 3c1.7 0 3.3.8 4.3 2 .9-1.2 2.5-2 4.2-2 3 0 5.5 2.5 5.5 5.5 0 3.9-4.2 7.7-9.2 11.2-.2.2-.5.3-.8.3z"
        fill="#FFB5C5"
        stroke="#F09BA8"
        strokeWidth="0.5"
      />
    </motion.svg>
  );
}
