import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';
import {
  ArrowUpRight,
  Database,
  ShieldAlert,
  Terminal,
  CheckCircle2,
} from 'lucide-react';

interface DemoAccount {
  id: string;
  name: string;
  score: number;
  recommendation: string;
  tier: 'CRITICAL' | 'WARNING';
  evidences: { label: string; query: string; weight: string; detail: string }[];
  policy: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'ACC-84920',
    name: 'Apex Liquidity Services Ltd',
    score: 89.4,
    recommendation: 'FREEZE_ACCOUNT_AND_ESCALATE_L2',
    tier: 'CRITICAL',
    policy: 'AML-RULE-2026-SEC4 • 31 CFR § 1010.311',
    evidences: [
      {
        label: '3-Hop Circular Fund Flow',
        query: 'find_cycles_v2',
        weight: '+42.0%',
        detail: 'Apex → Vortex → Krona → Apex ($450,000 within 48 mins)',
      },
      {
        label: 'Shared Hardware Fingerprint',
        query: 'shared_device_fingerprint',
        weight: '+24.1%',
        detail: 'Device DEV-f3a9 active on 3 ostensibly unrelated corporate accounts',
      },
      {
        label: 'VPN / Proxy Gateway Masking',
        query: 'ip_threat_intelligence',
        weight: '+11.8%',
        detail: 'Autonomous System AS13335 exit node 198.51.100.44',
      },
    ],
  },
  {
    id: 'ACC-10294',
    name: 'Vortex Global Remittance',
    score: 62.8,
    recommendation: 'REQUEST_KYC_AND_ESCALATE_L2',
    tier: 'WARNING',
    policy: 'FATF-REC-16 • Travel Rule Intermediary Check',
    evidences: [
      {
        label: 'High-Fan-In Mule Corridor',
        query: 'mule_fan_in_corridor',
        weight: '+34.2%',
        detail: '14 distinct retail originators funneling into single treasury node',
      },
      {
        label: 'Cross-Border Velocity Spike',
        query: 'velocity_burst_check',
        weight: '+21.4%',
        detail: '$182,400 cleared within 90-minute settlement window',
      },
    ],
  },
  {
    id: 'ACC-39481',
    name: 'Krona Merchant Vault',
    score: 77.8,
    recommendation: 'ESCALATE_TO_L2_INVESTIGATOR',
    tier: 'WARNING',
    policy: 'FINCEN-SAR-31CFR • 31 U.S.C. 5318(g)',
    evidences: [
      {
        label: 'Sub-Second Rapid Structuring',
        query: 'structuring_split_v1',
        weight: '+39.0%',
        detail: '31 transfers structured just below $10,000 reporting threshold',
      },
      {
        label: 'Shared Recovery Phone Link',
        query: 'shared_device_fingerprint',
        weight: '+26.5%',
        detail: 'Phone +1-555-0194 linked across 2 shell merchant entities',
      },
    ],
  },
];

export const CapabilitiesDemoSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);
  const [selectedId, setSelectedId] = useState<string>('ACC-84920');
  const active: DemoAccount = DEMO_ACCOUNTS.find((a) => a.id === selectedId) ?? DEMO_ACCOUNTS[0]!;

  return (
    <section
      id="technology"
      aria-label="Product Showcase and Interactive Workbench"
      className="bg-[#F7F3EA] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-b border-[#DDD6C8] scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="font-mono text-xs uppercase tracking-widest text-[#D9563B] font-medium block">
              03 / Product Showcase
            </span>
            <h2
              className="font-sans font-semibold tracking-[-0.025em] text-[#26362E] leading-[1.08]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}
            >
              Deterministic mathematical{' '}
              <span className="italic font-normal" style={{ fontFamily: 'var(--font-serif)' }}>
                transparency.
              </span>
            </h2>
            <p className="text-base text-[#6F7368] leading-relaxed">
              Inspect how DETRIX decomposes a suspect entity into verifiable GSQL evidence items, Noisy-OR probability weights, and statutory policy citations.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-mono text-[11px] self-start lg:self-auto">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>Product preview — synthetic data for demonstration</span>
          </div>
        </div>

        {/* Browser Mockup Frame */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl bg-[#FFFCF6] border border-[#DDD6C8] shadow-[0_16px_48px_-16px_rgba(24,24,27,0.1)] overflow-hidden"
        >
          {/* Mockup Top Chrome */}
          <div className="px-4 py-3 bg-[#EEE8DC] border-b border-[#DDD6C8] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
              <span className="ml-2 font-mono text-[11px] text-[#6F7368]">
                detrix.workspace / investigation / {active.id}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => setSelectedId(acc.id)}
                  className={`px-3 py-1 rounded-full font-mono text-[11px] font-medium transition-all cursor-pointer ${
                    selectedId === acc.id
                      ? 'bg-[#26362E] text-white shadow-2xs'
                      : 'bg-[#FFFCF6] text-[#6F7368] border border-[#DDD6C8] hover:text-[#26362E]'
                  }`}
                >
                  {acc.id}
                </button>
              ))}
            </div>
          </div>

          {/* Showcase Split Body */}
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#DDD6C8]">
            {/* Left: Risk Summary & Recommendation (5 cols) */}
            <div className="lg:col-span-5 p-6 sm:p-8 space-y-6 bg-[#F7F3EA]/50">
              <div className="space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#6F7368]">
                  Target Legal Entity
                </span>
                <h3 className="font-sans font-semibold text-2xl text-[#26362E]">
                  {active.name}
                </h3>
                <span className="font-mono text-xs text-[#6F7368] block">{active.id}</span>
              </div>

              <div className="p-5 rounded-xl bg-[#FFFCF6] border border-[#DDD6C8] flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#6F7368] block">
                    Python Noisy-OR Score
                  </span>
                  <span
                    className={`font-sans font-semibold text-4xl tracking-tight ${
                      active.tier === 'CRITICAL' ? 'text-red-600' : 'text-amber-600'
                    }`}
                  >
                    {active.score.toFixed(1)}%
                  </span>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold border ${
                    active.tier === 'CRITICAL'
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {active.tier}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#FFFCF6] border border-[#DDD6C8] space-y-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#6F7368] block">
                  Recommended Governance Action (Rule 5)
                </span>
                <div className="font-mono text-xs font-semibold text-[#D9563B] break-all">
                  {active.recommendation}
                </div>
                <div className="text-xs text-[#6F7368] flex items-center gap-1.5 pt-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{active.policy}</span>
                </div>
              </div>

              <Link to="/app/investigation/CASE-84920" className="block">
                <Button variant="primary" className="w-full justify-center rounded-xl gap-2">
                  <span>Open Live Graph Console</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>

            {/* Right: GSQL Provenance Decomposition (7 cols) */}
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#DDD6C8]">
                <span className="font-mono text-xs font-semibold text-[#26362E] flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#D9563B]" />
                  <span>Correlated GSQL Evidence Provenance</span>
                </span>
                <span className="font-mono text-[11px] text-[#6F7368]">
                  {active.evidences.length} verified signals
                </span>
              </div>

              <div className="space-y-3">
                {active.evidences.map((ev) => (
                  <div
                    key={ev.label}
                    className="p-4 rounded-xl bg-[#F7F3EA] border border-[#DDD6C8] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-sans font-semibold text-sm text-[#26362E]">
                        {ev.label}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#D9563B]">
                        {ev.weight}
                      </span>
                    </div>
                    <p className="text-xs text-[#6F7368] leading-relaxed">{ev.detail}</p>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#26362E] pt-1">
                      <Database className="w-3 h-3 text-[#6F7368]" />
                      <span>gsql: {ev.query}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
