import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ArrowRight, ShieldCheck, Lock, FileCheck2 } from 'lucide-react';

export const FinalCtaSection: React.FC = () => {
  return (
    <section
      aria-label="Final Call to Action"
      className="bg-[#FAFAF8] py-20 sm:py-28 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-[1120px] mx-auto rounded-3xl bg-[#18181B] text-[#FAFAF8] p-8 sm:p-14 lg:p-16 text-center space-y-8 shadow-[0_24px_64px_-20px_rgba(24,24,27,0.25)]">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 font-mono text-[11px] text-zinc-200">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF4A1C]" />
          <span>READY FOR SUPERVISED DEPLOYMENT</span>
        </div>

        <h2
          className="font-sans font-semibold tracking-[-0.03em] text-white leading-[1.08] max-w-3xl mx-auto"
          style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)' }}
        >
          Secure Your Financial Topology
        </h2>

        <p className="text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          Launch the DETRIX graph investigation console with deterministic Bayesian scoring, ChromaDB statutory citations, and cryptographic auditability.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link to="/register">
            <Button
              variant="primary"
              size="lg"
              className="rounded-full px-7 text-sm font-medium group"
            >
              <span>Deploy DETRIX Sentinel</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>

          <Link to="/login">
            <Button
              variant="secondary"
              size="lg"
              className="rounded-full px-7 text-sm font-medium bg-zinc-900 text-white border-zinc-700 hover:bg-zinc-800"
            >
              Analyst Portal
            </Button>
          </Link>
        </div>

        {/* Trust & Governance Badges */}
        <div className="pt-8 border-t border-zinc-800 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-mono text-xs text-zinc-400">
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#FF4A1C]" />
            SOC2 Type II Aligned
          </span>
          <span className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#FF4A1C]" />
            Zero Synthetic Hallucinations
          </span>
          <span className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#FF4A1C]" />
            SHA-256 Tamper-Evident Chain
          </span>
        </div>
      </div>
    </section>
  );
};
