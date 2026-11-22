import React, { useRef, useState } from 'react';
import { motion, useSpring } from 'motion/react';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';

export interface MagnetProps {
  children: React.ReactNode;
  magnetStrength?: number; // 0 to 1, default 0.35
  activeRadius?: number; // distance in px, default 100
  className?: string;
}

export const Magnet: React.FC<MagnetProps> = ({
  children,
  magnetStrength = 0.35,
  activeRadius = 100,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);

  const [isHovered, setIsHovered] = useState(false);

  // Smooth springs for x and y pull
  const x = useSpring(0, { stiffness: 150, damping: 15, mass: 0.1 });
  const y = useSpring(0, { stiffness: 150, damping: 15, mass: 0.1 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const distanceX = e.clientX - centerX;
    const distanceY = e.clientY - centerY;
    const distance = Math.hypot(distanceX, distanceY);

    if (distance < activeRadius) {
      x.set(distanceX * magnetStrength);
      y.set(distanceY * magnetStrength);
      setIsHovered(true);
    } else {
      reset();
    }
  };

  const reset = () => {
    x.set(0);
    y.set(0);
    setIsHovered(false);
  };

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={reset}
      style={{ x, y }}
      className={`inline-block ${className} ${isHovered ? 'cursor-pointer' : ''}`}
    >
      {children}
    </motion.div>
  );
};
