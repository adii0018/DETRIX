import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(SplitText, ScrollTrigger);
}

export interface SplitHeadlineProps {
  children: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  triggerOnScroll?: boolean;
  delay?: number;
  stagger?: number;
}

export const SplitHeadline: React.FC<SplitHeadlineProps> = ({
  children,
  as: Component = 'h1',
  className = '',
  triggerOnScroll = false,
  delay = 0.05,
  stagger = 0.015,
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);

  useEffect(() => {
    const el = headingRef.current;
    if (!el || prefersReducedMotion) return;

    let split: SplitText | null = null;
    let anim: gsap.core.Tween | null = null;

    try {
      split = new SplitText(el, {
        type: 'chars,words',
        charsClass: 'inline-block will-change-transform',
      });

      const config: gsap.TweenVars = {
        y: '100%',
        opacity: 0,
        rotateX: -45,
        transformOrigin: '50% 50% -20px',
        duration: 1.0,
        stagger,
        delay,
        ease: 'power4.out',
      };

      if (triggerOnScroll) {
        config.scrollTrigger = {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none',
          once: true,
        };
      }

      anim = gsap.from(split.chars, config);
    } catch (err) {
      console.warn('SplitText animation skipped:', err);
    }

    return () => {
      anim?.kill();
      split?.revert();
    };
  }, [children, triggerOnScroll, delay, stagger, prefersReducedMotion]);

  return (
    <Component
      ref={headingRef}
      aria-label={children}
      style={{ perspective: 1000 }}
      className={`font-display font-bold tracking-tight ${className}`}
    >
      {children}
    </Component>
  );
};
