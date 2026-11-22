import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';

const TOKENS_LANE_1 = [
  'TIGERGRAPH SAVANNA GSQL',
  'DETERMINISTIC PYTHON NOISY-OR',
  'SUB-40MS MULTI-HOP TRAVERSAL',
  'ZERO BLACK-BOX HALLUCINATION',
  'SHA-256 IMMUTABLE AUDIT CHAIN',
  'LANGGRAPH AGENTIC PLANNER',
  'ENTERPRISE SOC2 TYPE II ALIGNED',
];

const TOKENS_LANE_2 = [
  '99.98% CYCLICAL RING DETECTION',
  '1.28M EVENTS / SEC INGESTION',
  'STRICT HUMAN-IN-THE-LOOP RBAC',
  'CHROMA VECTOR POLICY RAG',
  'TAMPER-PROOF SAR GENERATION',
  'REAL-TIME TOPOLOGY RADAR',
  'EXPONENTIAL SYBIL RESISTANCE',
];

export const KineticMarquee: React.FC = () => {
  const lane1Ref = useRef<HTMLDivElement | null>(null);
  const lane2Ref = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const lane1 = lane1Ref.current;
    const lane2 = lane2Ref.current;
    if (!lane1 || !lane2) return;

    const tween1 = gsap.to(lane1, {
      xPercent: -50,
      ease: 'none',
      duration: 28,
      repeat: -1,
    });

    const tween2 = gsap.fromTo(
      lane2,
      { xPercent: -50 },
      {
        xPercent: 0,
        ease: 'none',
        duration: 32,
        repeat: -1,
      }
    );

    const container = containerRef.current;
    if (container) {
      const handleEnter = () => {
        gsap.to([tween1, tween2], { timeScale: 0.2, duration: 0.6, ease: 'power2.out' });
      };
      const handleLeave = () => {
        gsap.to([tween1, tween2], { timeScale: 1, duration: 0.6, ease: 'power2.in' });
      };

      container.addEventListener('mouseenter', handleEnter);
      container.addEventListener('mouseleave', handleLeave);

      return () => {
        container.removeEventListener('mouseenter', handleEnter);
        container.removeEventListener('mouseleave', handleLeave);
        tween1.kill();
        tween2.kill();
      };
    }

    return () => {
      tween1.kill();
      tween2.kill();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      className="relative w-full py-6 overflow-hidden border-y-2 border-[#121110] bg-[#FAF7F0] select-none group cursor-pointer"
      data-cursor-text="SLOW"
    >
      {/* Side gradient paper blend masks */}
      <div className="absolute top-0 bottom-0 left-0 w-24 sm:w-40 bg-gradient-to-r from-[#FAF7F0] to-transparent z-10 pointer-events-none" />
      <div className="absolute top-0 bottom-0 right-0 w-24 sm:w-40 bg-gradient-to-l from-[#FAF7F0] to-transparent z-10 pointer-events-none" />

      {/* Lane 1: Leftward running ticker */}
      <div className="flex whitespace-nowrap mb-2">
        <div ref={lane1Ref} className="flex gap-8 items-center flex-shrink-0">
          {[...TOKENS_LANE_1, ...TOKENS_LANE_1].map((text, idx) => (
            <div key={`lane1-${idx}`} className="flex items-center gap-6">
              <span className="font-display font-normal text-2xl sm:text-3xl uppercase tracking-wider text-[#121110] hover:text-[#FF4A1C] transition-colors">
                {text}
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF4A1C]" />
            </div>
          ))}
        </div>
      </div>

      {/* Lane 2: Rightward running ticker */}
      <div className="flex whitespace-nowrap">
        <div ref={lane2Ref} className="flex gap-8 items-center flex-shrink-0">
          {[...TOKENS_LANE_2, ...TOKENS_LANE_2].map((text, idx) => (
            <div key={`lane2-${idx}`} className="flex items-center gap-6">
              <span className="font-mono text-sm sm:text-base uppercase tracking-widest text-[#57534E] font-bold">
                {text}
              </span>
              <span className="text-[#FF4A1C] font-mono text-base font-black">✦</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
