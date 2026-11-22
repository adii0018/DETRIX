import React from 'react';

/**
 * Editorial Parchment & Architectural Hairline Blueprint Grid
 * Inspired by pratyakshyamishra-portfolio.vercel.app:
 * - Rich tactile analog grain texture overlay
 * - Subtle technical registration marks (+) and architectural hairline coordinate rulings
 * - Zero floating dots or particle balls
 */
export const KineticBackground: React.FC = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* 1. Base Warm Parchment Color */}
      <div className="absolute inset-0 bg-[#F1EDE2]" />

      {/* 2. Tactile Paper / Analog Film Grain Overlay */}
      <div className="bg-grain" />

      {/* 3. Architectural Hairline Coordinate Grid & Rules */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.06]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="editorial-blueprint-grid"
            width="120"
            height="120"
            patternUnits="userSpaceOnUse"
          >
            {/* Fine hairline grid lines */}
            <path
              d="M 120 0 L 0 0 0 120"
              fill="none"
              stroke="#121110"
              strokeWidth="0.8"
            />
            {/* Tiny intersection crosshair (+) */}
            <path
              d="M 58 60 L 62 60 M 60 58 L 60 62"
              fill="none"
              stroke="#121110"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#editorial-blueprint-grid)" />
      </svg>

      {/* 4. Peripheral Blueprint Frame Guidelines */}
      <div className="absolute top-0 left-8 right-8 h-[1px] bg-[#121110]/10 hidden lg:block" />
      <div className="absolute bottom-0 left-8 right-8 h-[1px] bg-[#121110]/10 hidden lg:block" />
      <div className="absolute top-8 bottom-8 left-8 w-[1px] bg-[#121110]/10 hidden lg:block" />
      <div className="absolute top-8 bottom-8 right-8 w-[1px] bg-[#121110]/10 hidden lg:block" />
    </div>
  );
};
