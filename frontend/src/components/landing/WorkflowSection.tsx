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
      aria-label="How DETRIX works"
      className="bg-[#FFFCF6] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-b border-[#DDD6C8] scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto space-y-16">
        {/* Section Heading */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3">
            <span className="font-mono text-xs uppercase tracking-widest text-[#D9563B] font-medium block">
              04 / How it works
            </span>
            <h2
              className="font-sans font-semibold tracking-[-0.025em] text-[#26362E] leading-[1.08]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}
            >
              From a new alert to{' '}
              <span className="italic font-normal" style={{ fontFamily: 'var(--font-serif)' }}>
                a clear next step.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-[#6F7368] leading-relaxed">
              Four simple steps help your team review activity and record a decision.
            </p>
          </div>
        </div>

        {/* Review steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative">
          {siteConfig.workflow.map((station, idx) => (
            <motion.div
              key={station.step}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="p-6 rounded-2xl bg-[#F7F3EA] border border-[#DDD6C8] hover:border-zinc-300 transition-all flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#26362E] text-white font-mono text-xs font-semibold">
                    {station.step}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#6F7368] px-2.5 py-0.5 rounded-full bg-[#FFFCF6] border border-[#DDD6C8]">
                    Step {station.step}
                  </span>
                </div>

                <div>
                  <h3 className="font-sans font-semibold text-lg sm:text-xl text-[#26362E] tracking-tight">
                    {station.title}
                  </h3>
                  <span className="font-mono text-[11px] text-[#D9563B] font-medium">
                    {station.subtitle}
                  </span>
                </div>

                <p className="text-sm text-[#6F7368] leading-relaxed">
                  {station.description}
                </p>
              </div>

            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
