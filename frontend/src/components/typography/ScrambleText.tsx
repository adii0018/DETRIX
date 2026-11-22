import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrambleTextPlugin, ScrollTrigger);
}

export interface ScrambleTextProps {
  text: string;
  className?: string;
  chars?: string;
  duration?: number;
  speed?: number;
  revealDelay?: number;
  triggerOnScroll?: boolean;
  onComplete?: () => void;
}

export const ScrambleText: React.FC<ScrambleTextProps> = ({
  text,
  className = '',
  chars = '0123456789ABCDEF!@#$%',
  duration = 1.0,
  speed = 0.4,
  revealDelay = 0.1,
  triggerOnScroll = true,
  onComplete,
}) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);

  useEffect(() => {
    const el = spanRef.current;
    if (!el || prefersReducedMotion) {
      if (el) el.textContent = text;
      return;
    }

    let tween: gsap.core.Tween | null = null;

    if (triggerOnScroll) {
      tween = gsap.to(el, {
        duration,
        scrambleText: {
          text,
          chars,
          speed,
          revealDelay,
        },
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          toggleActions: 'play none none none',
          once: true,
        },
        onComplete,
      });
    } else {
      tween = gsap.to(el, {
        duration,
        scrambleText: {
          text,
          chars,
          speed,
          revealDelay,
        },
        onComplete,
      });
    }

    return () => {
      tween?.kill();
    };
  }, [text, chars, duration, speed, revealDelay, triggerOnScroll, prefersReducedMotion, onComplete]);

  return (
    <span
      ref={spanRef}
      className={`font-mono tracking-wider ${className}`}
      data-scramble={text}
    >
      {text}
    </span>
  );
};
