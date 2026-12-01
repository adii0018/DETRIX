import React from 'react';
import { motion } from 'motion/react';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';
import { Database, Fingerprint, RefreshCw, BrainCircuit } from 'lucide-react';

const FAILURE_MODES = [
  {
    number: '01',
    title: 'Fragmented Relational Tables',
    problem:
      'Legacy RDBMS architectures scatter accounts, devices, and wire transfers across normalized tables. Multi-hop fraud detection triggers exponential JOIN timeouts.',
    solution:
      'DETRIX maps entities into native TigerGraph vertices and directed edges, traversing 4+ hops in milliseconds.',
    icon: Database,
  },
  {
    number: '02',
    title: 'Shared Entity Camouflage',
    problem:
      'Coordinated mule networks rotate beneficiary names while quietly reusing the same hardware MAC fingerprint, subnet proxy, or recovery phone.',
    solution:
      'Automated entity-resolution GSQL queries surface hidden hardware and identity overlap across disparate accounts.',
    icon: Fingerprint,
  },
  {
    number: '03',
    title: 'A → B → C → A Velocity Loops',
    problem:
      'Synthetic layering rings split illicit funds across shell entities within minutes to evade static single-transaction threshold rules.',
    solution:
      'Temporal cycle detection isolates sub-hour circular flows and computes exact velocity concentration.',
    icon: RefreshCw,
  },
  {
    number: '04',
    title: 'The Black-Box Hallucination Trap',
    problem:
      'Handing raw risk scoring to probabilistic LLMs produces unexplainable scores that fail regulatory audits and model-risk governance.',
    solution:
      'DETRIX separates orchestration from math: Python Noisy-OR computes every probability deterministically.',
    icon: BrainCircuit,
  },
];

export const ProblemSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);

  return (
    <section
      id="intelligence"
      aria-label="Problem and Solution"
      className="bg-[#F7F3EA] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-b border-[#DDD6C8] scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto space-y-14">
        {/* Editorial Split Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3">
            <span className="font-mono text-xs uppercase tracking-widest text-[#D9563B] font-medium block">
              01 / Problem &amp; Solution
            </span>
            <h2
              className="font-sans font-semibold tracking-[-0.025em] text-[#26362E] leading-[1.08]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}
            >
              Fraud is a connected{' '}
              <span className="italic font-normal" style={{ fontFamily: 'var(--font-serif)' }}>
                graph.
              </span>{' '}
              Legacy rules see isolated rows.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-[#6F7368] leading-relaxed">
              Point-in-time SQL checks cannot detect coordinated syndicates operating across shared devices and rapid multi-hop transfers. DETRIX replaces brittle thresholds with topology-first forensics.
            </p>
          </div>
        </div>

        {/* 4 Failure Modes -> Solutions Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FAILURE_MODES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.number}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="p-7 rounded-2xl bg-[#FFFCF6] border border-[#DDD6C8] hover:border-zinc-300 transition-all shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#EEE8DC] border border-[#DDD6C8] flex items-center justify-center text-[#26362E]">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs text-[#6F7368] font-medium">
                      {item.number}
                    </span>
                  </div>

                  <h3 className="font-sans font-semibold text-xl sm:text-2xl text-[#26362E] tracking-tight">
                    {item.title}
                  </h3>

                  <p className="text-sm sm:text-base text-[#6F7368] leading-relaxed">
                    {item.problem}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#DDD6C8]">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#D9563B] font-semibold block mb-1">
                    DETRIX Resolution
                  </span>
                  <p className="text-sm text-[#26362E] font-medium leading-relaxed">
                    {item.solution}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
