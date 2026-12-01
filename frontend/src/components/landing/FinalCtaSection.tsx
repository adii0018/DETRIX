import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ArrowRight, ShieldCheck, Lock, FileCheck2 } from 'lucide-react';

export const FinalCtaSection: React.FC = () => {
  return (
    <section
      aria-label="Final Call to Action"
      className="bg-[#F7F3EA] py-20 sm:py-28 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-[1120px] mx-auto rounded-3xl bg-[#26362E] text-[#F7F3EA] p-8 sm:p-14 lg:p-16 text-center space-y-8 shadow-[0_24px_64px_-20px_rgba(24,24,27,0.25)]">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#354A3E] border border-[#526457] font-mono text-[11px] text-[#E8EEE7]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D9563B]" />
          <span>READY FOR SUPERVISED DEPLOYMENT</span>
        </div>

        <h2
          className="font-sans font-semibold tracking-[-0.03em] text-white leading-[1.08] max-w-3xl mx-auto"
          style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)' }}
        >
          Secure Your Financial Topology
        </h2>

        <p className="text-base sm:text-lg text-[#D2D7CF] max-w-2xl mx-auto leading-relaxed">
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
              className="rounded-full px-7 text-sm font-medium bg-[#354A3E] text-[#F7F3EA] border-[#526457] hover:bg-[#41594B]"
            >
              Analyst Portal
            </Button>
          </Link>
        </div>

        {/* Trust & Governance Badges */}
        <div className="pt-8 border-t border-[#486B53] flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-mono text-xs text-[#CFD6CB]">
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#D9563B]" />
            SOC2 Type II Aligned
          </span>
          <span className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#D9563B]" />
            Zero Synthetic Hallucinations
          </span>
          <span className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#D9563B]" />
            SHA-256 Tamper-Evident Chain
          </span>
        </div>
      </div>
    </section>
  );
};
