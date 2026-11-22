import React from 'react';

export interface GridBackdropProps {
  className?: string;
  gridSize?: number;
  opacity?: number;
  glowColor?: string;
}

export const GridBackdrop: React.FC<GridBackdropProps> = ({
  className = '',
  gridSize = 40,
  opacity = 0.15,
  glowColor = 'rgba(0, 229, 255, 0.12)',
}) => {
  return (
    <div
      className={`absolute inset-0 pointer-events-none overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      {/* Background SVG Grid */}
      <svg
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        style={{ opacity }}
      >
        <defs>
          <pattern
            id="cyber-grid-pattern"
            width={gridSize}
            height={gridSize}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${gridSize} 0 L 0 0 0 ${gridSize}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="0.75"
              className="text-border-dark"
            />
          </pattern>
          <radialGradient id="cyber-grid-mask" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff" stopOpacity="1" />
            <stop offset="60%" stopColor="#fff" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="radial-mask">
            <rect width="100%" height="100%" fill="url(#cyber-grid-mask)" />
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="url(#cyber-grid-pattern)"
          mask="url(#radial-mask)"
        />
      </svg>

      {/* Ambient Radial Cyber Glow */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 40%, ${glowColor} 0%, transparent 70%)`,
        }}
      />
    </div>
  );
};
