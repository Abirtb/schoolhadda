import React from 'react';

/** Astronomy/space theme: deep teal background, static stars (lightweight). */
export const AstronomyBackground: React.FC<{ className?: string }> = ({ className = '' }) => {
  const stars = [
    [12, 8], [88, 15], [5, 45], [92, 55], [15, 85], [85, 90], [50, 25], [70, 70], [25, 60], [95, 35], [8, 75], [78, 12],
  ];
  return (
    <div
      className={`absolute inset-0 -z-10 overflow-hidden ${className}`}
      style={{
        background: 'linear-gradient(180deg, #0f2027 0%, #1a3a47 35%, #0d2832 70%, #0a1f28 100%)',
      }}
    >
      {stars.map(([left, top], i) => (
        <div
          key={i}
          className="absolute rounded-full bg-white opacity-70 star-twinkle"
          style={{
            width: 2,
            height: 2,
            left: `${left}%`,
            top: `${top}%`,
            animationDelay: `${i * 0.3}s`,
          }}
        />
      ))}
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% 40%, rgba(168, 216, 234, 0.15) 0%, transparent 60%)',
        }}
      />
    </div>
  );
};

/** Simple planet blob for decoration (static, no animation). */
export function Planet({
  size = 48,
  color = '#7EC8E3',
  x = '10%',
  y = '20%',
}: {
  size?: number;
  color?: string;
  x?: string;
  y?: string;
  delay?: number;
}) {
  return (
    <div
      className="absolute rounded-full border-2 border-white/20 pointer-events-none"
      style={{
        width: size,
        height: size,
        left: x,
        top: y,
        background: `radial-gradient(circle at 30% 30%, ${color}, ${color}99)`,
        boxShadow: `inset -4px -4px 8px rgba(0,0,0,0.3), 0 0 20px ${color}40`,
      }}
    >
      <div className="absolute rounded-full bg-black/20" style={{ width: '25%', height: '25%', top: '20%', left: '30%' }} />
      <div className="absolute rounded-full bg-black/15" style={{ width: '15%', height: '15%', top: '55%', left: '60%' }} />
    </div>
  );
}
