import React from 'react';

export const PosterFallback: React.FC = () => {
  return (
    <div
      id="scene-canvas-container"
      className="fixed inset-0 h-[100lvh] z-0 pointer-events-none overflow-hidden bg-deep-space flex items-center justify-center select-none"
      aria-label="Sentinel Core Poster Visual (Static)"
      aria-hidden="true"
    >
      <img
        src="/poster-hero.svg"
        alt="DETRIX Sentinel Core Static Poster"
        className="w-full h-full object-cover opacity-80"
      />
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-deep-space/50 to-deep-space" />
    </div>
  );
};
