import React from 'react';
import { motion } from 'motion/react';
import { siteConfig } from '@/config/siteConfig';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';

export const WorkflowSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);

  if (!siteConfig.sections.howItWorks) return null;

  return (
    <section
      id="how-it-works"
      aria-label="Pipeline Architecture and How It Works"
      className="bg-[#FFFFFF] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-b border-[#E4E4E7]"
    >
      <div className="max-w-[1320px] mx-auto space-y-16">
        {/* Section Heading */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3">
            <span className="font-mono text-xs uppercase tracking-widest text-[#FF4A1C] font-medium block">
              04 / Pipeline Architecture
            </span>
            <h2
              className="font-sans font-semibold tracking-[-0.025em] text-[#18181B] leading-[1.08]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}
            >
              From raw alert to{' '}
              <span className="italic font-normal" style={{ fontFamily: 'var(--font-serif)' }}>
                sealed audit trail.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-[#71717A] leading-relaxed">
              Six deterministic stages bridge real-time transaction ingestion, graph traversal, Bayesian scoring, and human-authorized enforcement.
            </p>
          </div>
        </div>

        {/* 6-Station Numbered Process Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative">
          {siteConfig.workflow.map((station, idx) => (
            <motion.div
              key={station.step}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="p-6 rounded-2xl bg-[#FAFAF8] border border-[#E4E4E7] hover:border-zinc-300 transition-all flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#18181B] text-white font-mono text-xs font-semibold">
                    {station.step}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#71717A] px-2.5 py-0.5 rounded-full bg-white border border-[#E4E4E7]">
                    {station.tech}
                  </span>
                </div>

                <div>
                  <h3 className="font-sans font-semibold text-lg sm:text-xl text-[#18181B] tracking-tight">
                    {station.title}
                  </h3>
                  <span className="font-mono text-[11px] text-[#FF4A1C] font-medium">
                    {station.subtitle}
                  </span>
                </div>

                <p className="text-sm text-[#71717A] leading-relaxed">
                  {station.description}
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-[#FFFFFF] border border-[#E4E4E7] font-mono text-[11px] text-[#18181B] truncate">
                {station.codePreview}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
