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
  spotlightColor = 'rgba(255, 74, 28, 0.08)',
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
        'group relative rounded-xl border border-[#121110] bg-[#FAF7F0] p-6 overflow-hidden transition-all duration-250',
        tactile && 'shadow-[4px_4px_0px_#121110] hover:shadow-[6px_6px_0px_#FF4A1C] hover:-translate-x-[1px] hover:-translate-y-[1px]',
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

      {/* Cybernetic Corner Crosshairs */}
      {cornerCrosshairs && (
        <>
          <span className="pointer-events-none absolute top-2 left-2 font-mono text-[9px] text-[#121110]/25 select-none leading-none z-10">
            +
          </span>
          <span className="pointer-events-none absolute top-2 right-2 font-mono text-[9px] text-[#121110]/25 select-none leading-none z-10">
            +
          </span>
          <span className="pointer-events-none absolute bottom-2 left-2 font-mono text-[9px] text-[#121110]/25 select-none leading-none z-10">
            +
          </span>
          <span className="pointer-events-none absolute bottom-2 right-2 font-mono text-[9px] text-[#121110]/25 select-none leading-none z-10">
            +
          </span>
        </>
      )}

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
