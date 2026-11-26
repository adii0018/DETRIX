import React, { useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  spotlightColor?: string;
  tactile?: boolean;
  cornerCrosshairs?: boolean;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className,
  spotlightColor = 'rgba(255, 74, 28, 0.06)',
  tactile = true,
  cornerCrosshairs = true,
  ...props
}) => {
  const divRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState<number>(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setOpacity(1);
  };

  const handleMouseLeave = () => {
    setOpacity(0);
  };

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'group relative rounded-xl border border-stone-200/90 bg-white p-6 overflow-hidden transition-all duration-200',
        tactile && 'shadow-[0_1px_3px_rgba(0,0,0,0.03),0_6px_16px_rgba(0,0,0,0.02)] hover:border-stone-300 hover:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.06)] hover:-translate-y-0.5',
        className
      )}
      {...props}
    >
      {/* Dynamic Cursor Spotlight Radial */}
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300 z-0"
        style={{
          opacity,
          background: `radial-gradient(350px circle at ${position.x}px ${position.y}px, ${spotlightColor}, transparent 80%)`,
        }}
        aria-hidden="true"
      />

      {/* Technical Corner Crosshairs */}
      {cornerCrosshairs && (
        <>
          <span className="pointer-events-none absolute top-2.5 left-2.5 font-mono text-[9px] text-stone-300 select-none leading-none z-10">
            +
          </span>
          <span className="pointer-events-none absolute top-2.5 right-2.5 font-mono text-[9px] text-stone-300 select-none leading-none z-10">
            +
          </span>
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 font-mono text-[9px] text-stone-300 select-none leading-none z-10">
            +
          </span>
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 font-mono text-[9px] text-stone-300 select-none leading-none z-10">
            +
          </span>
        </>
      )}

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
