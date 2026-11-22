import React, { useRef, useEffect } from 'react';
import SplitType from 'split-type';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export interface SplitParagraphProps {
  children: string;
  as?: 'p' | 'div' | 'span';
  className?: string;
  stagger?: number;
  duration?: number;
  triggerOnScroll?: boolean;
}

export const SplitParagraph: React.FC<SplitParagraphProps> = ({
  children,
  as: Component = 'p',
  className = '',
  stagger = 0.012,
  duration = 0.6,
  triggerOnScroll = true,
}) => {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion) return;

    let split: SplitType | null = null;
    let anim: gsap.core.Tween | null = null;

    try {
      split = new SplitType(el, { types: 'lines,words' });

      if (split.words && split.words.length > 0) {
        const config: gsap.TweenVars = {
          y: '60%',
          opacity: 0,
          duration,
          stagger,
          ease: 'power2.out',
        };

        if (triggerOnScroll) {
          config.scrollTrigger = {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
            once: true,
          };
        }

        anim = gsap.from(split.words, config);
      }
    } catch (err) {
      console.warn('SplitType animation skipped:', err);
    }

    return () => {
      anim?.kill();
      split?.revert();
    };
  }, [children, stagger, duration, triggerOnScroll, prefersReducedMotion]);

  return (
    <Component
      ref={containerRef as any}
      className={`leading-relaxed text-text-muted ${className}`}
    >
      {children}
    </Component>
  );
};
