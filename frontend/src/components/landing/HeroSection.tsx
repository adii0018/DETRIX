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
      className="relative bg-[#FAFAF8] border-b border-[#E4E4E7] pt-12 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Subtle architectural grid accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'radial-gradient(#D4D4D8 1px, transparent 1px)',
          backgroundSize: '28px 28px',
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#E4E4E7] shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#FF4A1C]" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#18181B] font-medium">
                {siteConfig.hero.eyebrow}
              </span>
            </div>

            {/* Editorial Headline (Single H1 per view) */}
            <h1
              className="font-sans font-semibold tracking-[-0.03em] text-[#18181B] leading-[1.03]"
              style={{ fontSize: 'clamp(2.5rem, 5.2vw, 5.25rem)' }}
            >
              {siteConfig.hero.titlePrefix}{' '}
              <span
                className="italic font-normal text-[#FF4A1C]"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {siteConfig.hero.titleEmphasis}
              </span>
            </h1>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg text-[#71717A] max-w-2xl leading-relaxed font-normal">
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
                  className="rounded-full px-6 text-sm font-medium border-[#E4E4E7] bg-[#FFFFFF] text-[#18181B] hover:bg-[#F4F4F5]"
                >
                  <span>{siteConfig.hero.secondaryCTA.label}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#71717A]" />
                </Button>
              </Link>
            </div>

            {/* Key Architectural Metrics */}
            <div className="pt-6 border-t border-[#E4E4E7] grid grid-cols-3 gap-4 sm:gap-8 max-w-xl">
              {siteConfig.hero.metrics.map((metric) => (
                <div key={metric.label} className="space-y-0.5">
                  <div className="font-sans font-semibold text-xl sm:text-2xl text-[#18181B] tracking-tight">
                    {metric.value}
                  </div>
                  <div className="font-mono text-[11px] text-[#71717A]">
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
            <div className="rounded-2xl bg-[#FFFFFF] border border-[#E4E4E7] shadow-[0_12px_40px_-12px_rgba(24,24,27,0.08)] overflow-hidden">
              {/* Top Window Bar */}
              <div className="px-4 py-3 bg-[#F4F4F5]/70 border-b border-[#E4E4E7] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Radar className="w-4 h-4 text-[#FF4A1C]" />
                  <span className="font-mono text-[11px] font-medium text-[#18181B]">
                    TOPOLOGY_RADAR // LIVE_CORE
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white border border-[#E4E4E7] font-mono text-[10px] text-[#71717A]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  GSQL v4.1
                </span>
              </div>

              {/* Interactive Visual Area */}
              <div className="p-5 space-y-5">
                {/* Score & Target Header */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-[#FAFAF8] border border-[#E4E4E7]">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#71717A] block">
                      Target Cluster
                    </span>
                    <span className="font-mono text-sm font-semibold text-[#18181B]">
                      ACC-84920 • Apex Liquidity
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#71717A] block">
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
                <div className="p-4 rounded-xl bg-[#18181B] text-[#FAFAF8] font-mono text-xs space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-[#FF4A1C]" />
                      gsql_trace.stream
                    </span>
                    <span>{simStep === 'idle' ? 'STANDBY' : `STAGE: ${simStep.toUpperCase()}`}</span>
                  </div>

                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between py-1 border-b border-zinc-800">
                      <span className="text-zinc-300">ACC-84920 &rarr; ACC-10294</span>
                      <span className={simStep !== 'idle' ? 'text-[#FF4A1C]' : 'text-zinc-500'}>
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
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#71717A] block">
                    Interactive Signal Trace
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => runSimulation('ring')}
                      className={`px-3 py-2 rounded-lg border text-xs font-mono text-left transition-all cursor-pointer flex items-center gap-1.5 ${
                        simStep === 'ring'
                          ? 'bg-[#18181B] text-white border-[#18181B]'
                          : 'bg-[#FAFAF8] text-[#18181B] border-[#E4E4E7] hover:bg-[#F4F4F5]'
                      }`}
                    >
                      <GitBranch className="w-3.5 h-3.5 text-[#FF4A1C] shrink-0" />
                      <span>Simulate Sybil Ring</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runSimulation('hops')}
                      className={`px-3 py-2 rounded-lg border text-xs font-mono text-left transition-all cursor-pointer flex items-center gap-1.5 ${
                        simStep === 'hops'
                          ? 'bg-[#18181B] text-white border-[#18181B]'
                          : 'bg-[#FAFAF8] text-[#18181B] border-[#E4E4E7] hover:bg-[#F4F4F5]'
                      }`}
                    >
                      <Radar className="w-3.5 h-3.5 text-[#FF4A1C] shrink-0" />
                      <span>4-Hop Traversal</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => runSimulation('noisy')}
                      className={`px-3 py-2 rounded-lg border text-xs font-mono text-left transition-all cursor-pointer flex items-center gap-1.5 ${
                        simStep === 'noisy'
                          ? 'bg-[#18181B] text-white border-[#18181B]'
                          : 'bg-[#FAFAF8] text-[#18181B] border-[#E4E4E7] hover:bg-[#F4F4F5]'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#FF4A1C] shrink-0" />
                      <span>Compute Noisy-OR</span>
                    </button>
                    <button
                      type="button"
                      onClick={resetSimulation}
                      className="px-3 py-2 rounded-lg border border-[#E4E4E7] bg-white text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F5] text-xs font-mono text-left transition-all cursor-pointer flex items-center gap-1.5"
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
