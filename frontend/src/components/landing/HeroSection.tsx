import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { siteConfig } from '@/config/siteConfig';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';
import {
  ArrowRight,
  ArrowUpRight,
  GitBranch,
  Radar,
  ShieldCheck,
  Terminal,
  RotateCcw,
} from 'lucide-react';

export const HeroSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);
  const [simStep, setSimStep] = useState<'idle' | 'ring' | 'hops' | 'noisy'>('idle');
  const [score, setScore] = useState(8.2);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const runSimulation = (mode: 'ring' | 'hops' | 'noisy') => {
    setSimStep(mode);
    if (mode === 'ring') setScore(46.8);
    if (mode === 'hops') setScore(72.5);
    if (mode === 'noisy') setScore(89.4);
  };

  const resetSimulation = () => {
    setSimStep('idle');
    setScore(8.2);
  };

  return (
    <section
      aria-label="Hero"
      className="relative bg-[#F7F3EA] border-b border-[#DDD6C8] pt-12 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Subtle architectural grid accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'radial-gradient(#D8CEBC 1px, transparent 1px), radial-gradient(ellipse at 82% 42%, rgba(217, 86, 59, 0.12), transparent 34%), radial-gradient(ellipse at 15% 12%, rgba(72, 107, 83, 0.1), transparent 28%)',
          backgroundSize: '28px 28px, auto, auto',
        }}
      />

      <div className="max-w-[1320px] mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Column (7 cols) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            {/* Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFCF6] border border-[#DDD6C8] shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#D9563B]" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#26362E] font-medium">
                {siteConfig.hero.eyebrow}
              </span>
            </div>

            {/* Editorial Headline (Single H1 per view) */}
            <h1
              className="font-sans font-semibold tracking-[-0.03em] text-[#26362E] leading-[1.03]"
              style={{ fontSize: 'clamp(2.5rem, 5.2vw, 5.25rem)' }}
            >
              {siteConfig.hero.titlePrefix}{' '}
              <span
                className="italic font-normal text-[#D9563B] hand-drawn-underline"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {siteConfig.hero.titleEmphasis}
              </span>
            </h1>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg text-[#6F7368] max-w-2xl leading-relaxed font-normal">
              {siteConfig.hero.description}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link to={siteConfig.hero.primaryCTA.href}>
                <Button
                  variant="primary"
                  size="lg"
                  className="rounded-full px-6 text-sm font-medium group"
                >
                  <span>{siteConfig.hero.primaryCTA.label}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>

              <Link to={siteConfig.hero.secondaryCTA.href}>
                <Button
                  variant="secondary"
                  size="lg"
                  className="rounded-full px-6 text-sm font-medium border-[#DDD6C8] bg-[#FFFCF6] text-[#26362E] hover:bg-[#EEE8DC]"
                >
                  <span>{siteConfig.hero.secondaryCTA.label}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#6F7368]" />
                </Button>
              </Link>
            </div>

            {/* Key Architectural Metrics */}
            <div className="pt-6 border-t border-[#DDD6C8] grid grid-cols-3 gap-4 sm:gap-8 max-w-xl">
              {siteConfig.hero.metrics.map((metric) => (
                <div key={metric.label} className="space-y-0.5">
                  <div className="font-sans font-semibold text-xl sm:text-2xl text-[#26362E] tracking-tight">
                    {metric.value}
                  </div>
                  <div className="font-mono text-[11px] text-[#6F7368]">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Product Visual / Interactive Radar Card (5 cols) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl bg-[#FFFCF6] border-2 border-[#DDD6C8] shadow-[0_18px_48px_-16px_rgba(38,54,46,0.16),8px_8px_0_rgba(217,86,59,0.08)] overflow-hidden">
              {/* Top Window Bar */}
              <div className="px-4 py-3 bg-[#EEE8DC]/70 border-b border-[#DDD6C8] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Radar className="w-4 h-4 text-[#D9563B]" />
                  <span className="font-mono text-[11px] font-medium text-[#26362E]">
                    TOPOLOGY_RADAR // LIVE_CORE
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#FFFCF6] border border-[#DDD6C8] font-mono text-[10px] text-[#6F7368]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  GSQL v4.1
                </span>
              </div>

              {/* Interactive Visual Area */}
              <div className="p-5 space-y-5">
                {/* Score & Target Header */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-[#F7F3EA] border border-[#DDD6C8]">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#6F7368] block">
                      Target Cluster
                    </span>
                    <span className="font-mono text-sm font-semibold text-[#26362E]">
                      ACC-84920 • Apex Liquidity
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#6F7368] block">
                      Noisy-OR Risk
                    </span>
                    <span
                      className={`font-sans font-semibold text-2xl tracking-tight ${
                        score >= 75
                          ? 'text-red-600'
                          : score >= 40
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {score.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Topological Ring Preview */}
                <div className="p-4 rounded-xl bg-[#26362E] text-[#F7F3EA] font-mono text-xs space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-[#D9563B]" />
                      gsql_trace.stream
                    </span>
                    <span>{simStep === 'idle' ? 'STANDBY' : `STAGE: ${simStep.toUpperCase()}`}</span>
                  </div>

                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between py-1 border-b border-zinc-800">
                      <span className="text-zinc-300">ACC-84920 &rarr; ACC-10294</span>
                      <span className={simStep !== 'idle' ? 'text-[#D9563B]' : 'text-zinc-500'}>
                        $450,000 • 12m
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1 border-b border-zinc-800">
                      <span className="text-zinc-300">DEV-f3a9 shared MAC overlap</span>
                      <span className={simStep === 'hops' || simStep === 'noisy' ? 'text-amber-400' : 'text-zinc-500'}>
                        3 entities linked
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1">
                      <span className="text-zinc-300">Python Noisy-OR Posterior</span>
                      <span className={simStep === 'noisy' ? 'text-emerald-400 font-semibold' : 'text-zinc-500'}>
                        {score.toFixed(1)}% ({simStep === 'noisy' ? 'ESCALATE_L2' : 'MONITOR'})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Simulation Interactive Controls */}
                <div className="space-y-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#6F7368] block">
                    Interactive Signal Trace
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => runSimulation('ring')}
                      className={`px-3 py-2 rounded-lg border text-xs font-mono text-left transition-all cursor-pointer flex items-center gap-1.5 ${
                        simStep === 'ring'
                          ? 'bg-[#26362E] text-white border-[#26362E]'
                          : 'bg-[#F7F3EA] text-[#26362E] border-[#DDD6C8] hover:bg-[#EEE8DC]'
                      }`}
                    >
                      <GitBranch className="w-3.5 h-3.5 text-[#D9563B] shrink-0" />
                      <span>Simulate Sybil Ring</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runSimulation('hops')}
                      className={`px-3 py-2 rounded-lg border text-xs font-mono text-left transition-all cursor-pointer flex items-center gap-1.5 ${
                        simStep === 'hops'
                          ? 'bg-[#26362E] text-white border-[#26362E]'
                          : 'bg-[#F7F3EA] text-[#26362E] border-[#DDD6C8] hover:bg-[#EEE8DC]'
                      }`}
                    >
                      <Radar className="w-3.5 h-3.5 text-[#D9563B] shrink-0" />
                      <span>4-Hop Traversal</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runSimulation('noisy')}
                      className={`px-3 py-2 rounded-lg border text-xs font-mono text-left transition-all cursor-pointer flex items-center gap-1.5 ${
                        simStep === 'noisy'
                          ? 'bg-[#26362E] text-white border-[#26362E]'
                          : 'bg-[#F7F3EA] text-[#26362E] border-[#DDD6C8] hover:bg-[#EEE8DC]'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#D9563B] shrink-0" />
                      <span>Compute Noisy-OR</span>
                    </button>
                    <button
                      type="button"
                      onClick={resetSimulation}
                      className="px-3 py-2 rounded-lg border border-[#DDD6C8] bg-[#FFFCF6] text-[#6F7368] hover:text-[#26362E] hover:bg-[#EEE8DC] text-xs font-mono text-left transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                      <span>Reset simulation</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
