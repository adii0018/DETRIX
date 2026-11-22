import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';

/**
 * Custom Ember Dot Cursor matching pratyakshyamishra-portfolio.vercel.app
 * - 12px solid #FF4A1C (Ember) dot with 1.5px #121110 ring border
 * - Smooth lerped tracking with GSAP quickTo
 * - Expands and displays contextual action text on hover
 */
export const AwwwardsCursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const [cursorText, setCursorText] = useState<string>('');
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const cursor = cursorRef.current;
    if (!cursor) return;

    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.12, ease: 'power2.out' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.12, ease: 'power2.out' });

    let activeHover = false;

    const handlePointerMove = (e: PointerEvent) => {
      setIsVisible(true);
      xTo(e.clientX);
      yTo(e.clientY);

      const target = e.target as HTMLElement | null;
      const interactiveEl = target?.closest(
        'button, a, [data-cursor], [data-magnetic], input, select, textarea, .editorial-card'
      ) as HTMLElement | null;

      if (interactiveEl) {
        if (!activeHover) {
          activeHover = true;
          const text = interactiveEl.getAttribute('data-cursor-text') || '';
          setCursorText(text);

          gsap.to(cursor, {
            scale: text ? 5.2 : 2.0,
            backgroundColor: '#FF4A1C',
            duration: 0.28,
            ease: 'back.out(1.5)',
          });
        }
      } else {
        if (activeHover) {
          activeHover = false;
          setCursorText('');

          gsap.to(cursor, {
            scale: 1,
            backgroundColor: '#FF4A1C',
            duration: 0.25,
            ease: 'power2.out',
          });
        }
      }
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <div
      ref={cursorRef}
      className={`fixed top-0 left-0 w-3.5 h-3.5 rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-opacity duration-200 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        backgroundColor: '#FF4A1C',
        boxShadow: '0 0 0 1.5px #121110',
      }}
      aria-hidden="true"
    >
      {cursorText && (
        <span
          ref={textRef}
          className="text-[9px] font-mono font-black text-[#121110] uppercase tracking-wider select-none leading-none px-0.5 text-center"
        >
          {cursorText}
        </span>
      )}
    </div>
  );
};
