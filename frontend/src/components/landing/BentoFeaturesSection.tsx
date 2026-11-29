import React from 'react';
import { motion } from 'motion/react';
import { siteConfig } from '@/config/siteConfig';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';
import { Network, Scale, BookOpen, ShieldCheck, Hash } from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  'gsql-traversal': Network,
  'noisy-or': Scale,
  'policy-rag': BookOpen,
  'human-governance': ShieldCheck,
  'sha256-ledger': Hash,
};

export const BentoFeaturesSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);

  if (!siteConfig.sections.features) return null;

  return (
    <section
      id="features"
      aria-label="Core Platform Capabilities"
      className="bg-[#FFFFFF] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-b border-[#E4E4E7]"
    >
      <div className="max-w-[1320px] mx-auto space-y-14">
        <div className="max-w-3xl space-y-3">
          <span className="font-mono text-xs uppercase tracking-widest text-[#FF4A1C] font-medium block">
            02 / Capabilities
          </span>
          <h2
            className="font-sans font-semibold tracking-[-0.025em] text-[#18181B] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}
          >
            Built for{' '}
            <span className="italic font-normal" style={{ fontFamily: 'var(--font-serif)' }}>
              forensic precision
            </span>{' '}
            at institutional scale.
          </h2>
          <p className="text-base text-[#71717A] leading-relaxed">
            Every layer of DETRIX is engineered around deterministic math, verifiable graph provenance, and strict human-in-the-loop governance.
          </p>
        </div>

        {/* 12-Col Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5">
          {siteConfig.bentoFeatures.map((feat, idx) => {
            const Icon = ICON_MAP[feat.id] || Network;
            const spanClasses =
              feat.span === 'wide'
                ? 'md:col-span-6 lg:col-span-6'
                : feat.span === 'tall'
                ? 'md:col-span-6 lg:col-span-6'
                : 'md:col-span-3 lg:col-span-3';

            return (
              <motion.div
                key={feat.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className={`${spanClasses} p-7 rounded-2xl bg-[#FAFAF8] border border-[#E4E4E7] hover:border-zinc-300 hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-6`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] shadow-2xs">
                      <Icon className="w-5 h-5 text-[#FF4A1C]" aria-hidden="true" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFFFFF] border border-[#E4E4E7] font-mono text-[10px] text-[#71717A] font-medium">
                      {feat.badge}
                    </span>
                  </div>

                  <h3 className="font-sans font-semibold text-xl sm:text-2xl text-[#18181B] tracking-tight">
                    {feat.title}
                  </h3>

                  <p className="text-sm text-[#71717A] leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                {feat.metric && (
                  <div className="pt-4 border-t border-[#E4E4E7] flex items-baseline justify-between">
                    <span className="font-sans font-semibold text-2xl text-[#18181B]">
                      {feat.metric}
                    </span>
                    <span className="font-mono text-[11px] text-[#71717A]">
                      {feat.metricLabel}
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
