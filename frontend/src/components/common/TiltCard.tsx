import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  dataCursorText?: string;
}

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  maxTilt = 7,
  dataCursorText,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const card = cardRef.current;
    const glare = glareRef.current;
    if (!card || !glare) return;

    const setRotateX = gsap.quickTo(card, 'rotateX', { duration: 0.35, ease: 'power2.out' });
    const setRotateY = gsap.quickTo(card, 'rotateY', { duration: 0.35, ease: 'power2.out' });
    const setScale = gsap.quickTo(card, 'scale', { duration: 0.35, ease: 'power2.out' });

    const handleMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const normX = (x / rect.width) * 2 - 1;
      const normY = (y / rect.height) * 2 - 1;

      setRotateX(-normY * maxTilt);
      setRotateY(normX * maxTilt);
      setScale(1.015);

      glare.style.opacity = '1';
      glare.style.transform = `translate(${x - 120}px, ${y - 120}px)`;
    };

    const handleMouseLeave = () => {
      setRotateX(0);
      setRotateY(0);
      setScale(1);
      glare.style.opacity = '0';
    };

    card.addEventListener('mousemove', handleMouseMove);
    card.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      card.removeEventListener('mousemove', handleMouseMove);
      card.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [maxTilt, prefersReducedMotion]);

  return (
    <div
      style={{ perspective: 1200 }}
      className="h-full"
      data-cursor-text={dataCursorText}
    >
      <div
        ref={cardRef}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative h-full rounded-2xl cream-card overflow-hidden transition-colors will-change-transform ${className}`}
      >
        {/* Specular Warm Glare Follower */}
        <div
          ref={glareRef}
          className="absolute top-0 left-0 w-60 h-60 rounded-full pointer-events-none opacity-0 transition-opacity duration-300 blur-xl"
          style={{
            background: 'radial-gradient(circle, rgba(235, 222, 200, 0.45) 0%, transparent 70%)',
          }}
        />

        {/* Content */}
        <div className="relative z-10 h-full">{children}</div>
      </div>
    </div>
  );
};
