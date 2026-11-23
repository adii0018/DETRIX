import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Lock, CheckCircle, Terminal, Play, Zap } from 'lucide-react';

export const FinalCtaSection: React.FC = () => {
  const [quickQuery, setQuickQuery] = useState('find_cycles(account="ACC-84920", max_depth=4)');
  const [hasTested, setHasTested] = useState(false);

  return (
    <section
      id="access"
      aria-label="Deploy DETRIX Sentinel"
      className="relative py-32 px-4 sm:px-6 lg:px-8 text-center overflow-hidden z-10"
      data-reveal="cta"
    >
      <div className="relative max-w-4xl mx-auto flex flex-col items-center">
        {/* Shield Icon Badge */}
        <div className="mb-6 p-4 bg-[#FAF7F0] border-2 border-[#121110] shadow-[4px_4px_0px_#121110] rounded-2xl">
          <ShieldCheck className="w-10 h-10 text-[#FF4A1C]" aria-hidden="true" />
        </div>

        {/* Section Kicker */}
        <div className="mb-4 text-xs font-mono text-[#FF4A1C] tracking-widest uppercase font-black">
          // 04 / VERIFIED RESOLUTION // IMMUTABLE SHIELD
        </div>

        {/* Monumental Headline */}
        <h2 className="font-display uppercase text-4xl sm:text-6xl lg:text-7xl mb-6 text-[#121110] leading-[0.92] max-w-3xl">
          Secure Your Financial Topology
        </h2>

        {/* Paragraph */}
        <p className="font-body text-base sm:text-xl text-[#57534E] max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          Unite graph-native multi-hop investigation with mathematically bounded probabilistic engines.
          Eliminate black boxes, defeat synthetic identity syndicates, and satisfy every regulatory audit.
        </p>

        {/* Interactive Interactive Query Simulator Bar */}
        <div className="w-full max-w-xl mb-12 p-3 bg-[#FAF7F0] border-2 border-[#121110] rounded-2xl shadow-[6px_6px_0px_#121110] text-left">
          <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-[#121110]/20 font-mono text-[10px] text-text-muted">
            <span className="flex items-center gap-1.5 font-bold text-[#121110]">
              <Zap className="w-3.5 h-3.5 text-[#FF4A1C]" />
              INSTANT GSQL SANDBOX TRIGGER
            </span>
            <span className="text-[#16A34A] font-bold">LATENCY ~14MS</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-black text-[#FF4A1C] pl-2">&gt;</span>
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none font-mono text-xs text-[#121110] font-bold"
              placeholder="Enter GSQL query trigger..."
            />
            <Link to="/app/investigation/CASE-84920">
              <button
                type="button"
                onClick={() => setHasTested(true)}
                className="px-3 py-1.5 rounded-lg bg-[#FF4A1C] text-white border border-[#121110] font-mono text-xs font-bold shadow-[2px_2px_0px_#121110] hover:bg-[#E03A0F] transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Run</span>
              </button>
            </Link>
          </div>
          {hasTested && (
            <div className="mt-2 pt-2 border-t border-[#121110]/20 font-mono text-[11px] text-[#16A34A] flex items-center gap-1.5 px-2">
              <CheckCircle className="w-3 h-3" />
              <span>GSQL execution verified: 3-hop circular cluster detected. Launching workspace...</span>
            </div>
          )}
        </div>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-5 mb-16">
          <Link to="/register" data-cursor-text="DEPLOY">
            <button
              type="button"
              className="group bg-[#121110] hover:bg-[#FF4A1C] text-[#FAF7F0] font-mono text-xs sm:text-sm uppercase font-bold px-9 py-4 rounded-xl border-2 border-[#121110] shadow-[4px_4px_0px_#121110] hover:shadow-[6px_6px_0px_#121110] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-all cursor-pointer flex items-center gap-3"
            >
              <span>Deploy DETRIX Sentinel</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </button>
          </Link>

          <Link to="/login" data-cursor-text="PORTAL">
            <button
              type="button"
              className="bg-[#FAF7F0] hover:bg-[#E7E2D5] text-[#121110] font-mono text-xs sm:text-sm uppercase font-bold px-8 py-4 rounded-xl border-2 border-[#121110] shadow-[4px_4px_0px_#121110] hover:shadow-[6px_6px_0px_#FF4A1C] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-all cursor-pointer flex items-center gap-2"
            >
              <Terminal className="w-4 h-4 text-[#FF4A1C]" aria-hidden="true" />
              <span>Analyst Portal</span>
            </button>
          </Link>
        </div>

        {/* Compliance & Trust Badges */}
        <div className="pt-8 border-t-2 border-[#121110] w-full flex flex-wrap items-center justify-center gap-8 text-xs font-mono text-[#57534E]">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#FF4A1C]" aria-hidden="true" />
            <span className="text-[#121110] font-bold">SOC2 Type II Aligned</span>
          </div>
          <span className="text-[#121110]">•</span>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#2A3CFF]" aria-hidden="true" />
            <span className="text-[#121110] font-bold">Zero Synthetic Hallucinations</span>
          </div>
          <span className="text-[#121110]">•</span>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#FF4A1C]" aria-hidden="true" />
            <span className="text-[#121110] font-bold">SHA-256 Tamper-Evident Chain</span>
          </div>
        </div>
      </div>
    </section>
  );
};
