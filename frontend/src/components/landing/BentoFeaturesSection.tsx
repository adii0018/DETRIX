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

const CARD_BACKGROUNDS: Record<string, string> = {
  'gsql-traversal': 'bg-[#EEE8DC]',
  'noisy-or': 'bg-[#E8EEE7]',
  'policy-rag': 'bg-[#F3E3DA]',
  'human-governance': 'bg-[#E7EAE0]',
  'sha256-ledger': 'bg-[#F0E6CE]',
};

export const BentoFeaturesSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);

  if (!siteConfig.sections.features) return null;

  return (
    <section
      id="features"
      aria-label="How DETRIX helps"
      className="bg-[#FFFCF6] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-b border-[#DDD6C8] scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto space-y-14">
        <div className="max-w-3xl space-y-3">
          <span className="font-mono text-xs uppercase tracking-widest text-[#D9563B] font-medium block">
            02 / What it helps you do
          </span>
          <h2
            className="font-sans font-semibold tracking-[-0.025em] text-[#26362E] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}
          >
            Find the relationships behind{' '}
            <span className="italic font-normal" style={{ fontFamily: 'var(--font-serif)' }}>
              suspicious activity
            </span>{' '}
            in one clear view.
          </h2>
          <p className="text-base text-[#6F7368] leading-relaxed">
            Bring connected activity, clear evidence, relevant guidance, and human review together in one place.
          </p>
        </div>

        {/* 12-Col Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5">
          {siteConfig.bentoFeatures.map((feat, idx) => {
            const Icon = ICON_MAP[feat.id] || Network;
            const cardBackground = CARD_BACKGROUNDS[feat.id] || 'bg-[#F7F3EA]';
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
                className={`${spanClasses} ${cardBackground} p-7 rounded-2xl border border-[#DDD6C8] hover:border-[#D9563B]/60 hover:-translate-y-1 hover:shadow-[0_12px_28px_-18px_rgba(38,54,46,0.35)] transition-all duration-300 flex flex-col justify-between gap-6`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#FFFCF6] border border-[#DDD6C8] flex items-center justify-center text-[#26362E] shadow-2xs">
                      <Icon className="w-5 h-5 text-[#D9563B]" aria-hidden="true" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFFCF6] border border-[#DDD6C8] font-mono text-[10px] text-[#6F7368] font-medium">
                      {feat.badge}
                    </span>
                  </div>

                  <h3 className="font-sans font-semibold text-xl sm:text-2xl text-[#26362E] tracking-tight">
                    {feat.title}
                  </h3>

                  <p className="text-sm text-[#6F7368] leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                {feat.metric && (
                  <div className="pt-4 border-t border-[#DDD6C8] flex items-baseline justify-between">
                    <span className="font-sans font-semibold text-2xl text-[#26362E]">
                      {feat.metric}
                    </span>
                    <span className="font-mono text-[11px] text-[#6F7368]">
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
