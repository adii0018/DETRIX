import React from 'react';
import { ScrambleText } from '@/components/typography/ScrambleText';
import {
  Network,
  RefreshCw,
  HelpCircle,
  Layers,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

const BEATS = [
  {
    id: 'beat-01',
    kicker: '01 / SILOED BLINDSPOTS',
    title: 'Fragmented Relational Tables',
    description:
      'Legacy fraud engines evaluate accounts in isolated rows. When transactions cross multi-hop entities, table scans choke and coordinated rings slip through undetected.',
    icon: Layers,
    badgeText: 'TABLE FAILURE',
    stat: '94% of fraud rings cross >3 entities',
    impact: 'Compounding Unidentified Exposure',
  },
  {
    id: 'beat-02',
    kicker: '02 / SYNTHETIC NETWORKS',
    title: 'Shared Entity Camouflage',
    description:
      'Coordinated syndicates share fingerprint hashes, rotating proxy subnets, and burner SIM cards across hundreds of dormant accounts to distribute chargeback risk.',
    icon: Network,
    badgeText: 'DEVICE & IP COLLUSION',
    stat: 'Shared Device: DEV-f3a9 (14 accounts)',
    impact: 'Sybil Ring Laundering Multiplier',
  },
  {
    id: 'beat-03',
    kicker: '03 / CIRCULAR TOPOLOGY',
    title: 'A → B → C → A Velocity Loops',
    description:
      'Rapid circular capital dispersion evades standard velocity limits by bouncing funds through intermediary mule accounts within sub-second intervals before cashing out.',
    icon: RefreshCw,
    badgeText: 'CRITICAL CYCLE PULSE',
    stat: 'Cycle Depth: 4 hops • Velocity: 0.8s',
    impact: 'Sub-Second Capital Evaporation',
  },
  {
    id: 'beat-04',
    kicker: '04 / AUDIT BREAKDOWN',
    title: 'The Black-Box Hallucination Trap',
    description:
      'Black-box neural nets and ungrounded LLMs produce confident yet unprovable conclusions. When regulators audit, fabricated reasoning triggers immediate compliance failures.',
    icon: HelpCircle,
    badgeText: 'COMPLIANCE RISK',
    stat: 'Zero audit trail • Non-reproducible',
    impact: 'Severe Regulatory Fine Exposure',
  },
];

export const ProblemSection: React.FC = () => {
  return (
    <section
      id="intelligence"
      aria-label="The Fraud Topology Problem"
      className="relative py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10"
      data-reveal="problem"
    >
      {/* Section Header */}
      <div className="max-w-4xl mb-16 text-left">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full bg-[#FF4A1C]" />
          <span className="text-xs font-mono text-[#FF4A1C] font-bold tracking-widest uppercase">
            <ScrambleText text="// 01 / PROBLEM SPACE: THE TOPOLOGICAL REALITY" />
          </span>
        </div>
        <h2 className="text-4xl sm:text-6xl lg:text-7xl font-display uppercase tracking-tight text-[#121110] mb-6 leading-[0.92]">
          Fraud is a Connected Graph. <br />
          <span className="text-[#57534E]">Legacy Systems See Isolated Points.</span>
        </h2>
        <p className="text-base sm:text-xl text-[#57534E] leading-relaxed max-w-2xl font-normal">
          Modern financial crime operates through distributed topologies. When fraudsters coordinate,
          siloed relational tables and hallucinating neural black boxes leave institutions vulnerable to compounding losses.
        </p>
      </div>

      {/* Interactive Visual Comparison: Relational vs Graph Architecture */}
      <div className="mb-16 border-1.5 border-[#121110] bg-[#FAF7F0] shadow-[6px_6px_0px_#121110] p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between pb-5 border-b-1.5 border-[#121110] mb-6 gap-2">
          <div>
            <span className="text-xs font-mono text-[#FF4A1C] font-bold uppercase tracking-widest">
              PARADIGM CONFRONTATION
            </span>
            <h3 className="text-xl sm:text-2xl font-display uppercase text-[#121110] mt-1">
              Relational SQL Blindness vs. DETRIX Graph Sentinel
            </h3>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-[#E7E2D5] border border-[#121110]/30 font-mono text-xs text-[#121110] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4A1C]" />
            <span>REAL-TIME ANALYSIS</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Legacy Relational DB Failure */}
          <div className="p-6 bg-[#F1EDE2] border-1.5 border-[#121110] shadow-[3px_3px_0px_#121110] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-[#121110] font-black uppercase tracking-wider flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-[#FF4A1C]" />
                  Legacy Relational SQL (RDBMS)
                </span>
                <span className="text-[10px] font-mono text-[#FAF7F0] bg-[#121110] px-2 py-0.5 font-bold uppercase">
                  O(N^K) JOIN EXPLOSION
                </span>
              </div>
              <p className="text-sm text-[#57534E] leading-relaxed mb-6 font-normal">
                Evaluating a 4-hop circular laundering loop requires cascading self-joins across millions of rows.
                Queries time out after 30+ seconds, leaving velocity rings invisible until post-settlement chargebacks arrive.
              </p>
            </div>
            <div className="space-y-2.5 pt-4 border-t border-[#121110]/20 font-mono text-xs text-[#57534E]">
              <div className="flex justify-between">
                <span>Multi-hop ring visibility:</span>
                <span className="text-[#FF4A1C] font-bold">Blind (&gt;2 hops)</span>
              </div>
              <div className="flex justify-between">
                <span>Latency under load:</span>
                <span className="text-[#FF4A1C] font-bold">&gt;15,000ms</span>
              </div>
              <div className="flex justify-between">
                <span>Reasoning auditability:</span>
                <span className="text-[#121110] font-bold">Heuristic rules</span>
              </div>
            </div>
          </div>

          {/* DETRIX Graph Native Sentinel */}
          <div className="p-6 bg-[#FAF7F0] border-1.5 border-[#121110] shadow-[3px_3px_0px_#121110] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-[#121110] font-black uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2A3CFF]" />
                  DETRIX Sentinel (TigerGraph Savanna)
                </span>
                <span className="text-[10px] font-mono text-[#FAF7F0] bg-[#2A3CFF] px-2 py-0.5 font-bold uppercase">
                  SUB-40MS TRAVERSAL
                </span>
              </div>
              <p className="text-sm text-[#57534E] leading-relaxed mb-6 font-normal">
                Native graph indices traverse pointer-based vertices in microseconds. Coordinated rings, shared device fingerprints,
                and circular mule routes are flagged in real time before funds ever clear.
              </p>
            </div>
            <div className="space-y-2.5 pt-4 border-t border-[#121110]/20 font-mono text-xs text-[#57534E]">
              <div className="flex justify-between">
                <span>Multi-hop ring visibility:</span>
                <span className="text-[#2A3CFF] font-bold">Up to 8 hops instant</span>
              </div>
              <div className="flex justify-between">
                <span>Latency under load:</span>
                <span className="text-[#2A3CFF] font-bold">38ms (Deterministic)</span>
              </div>
              <div className="flex justify-between">
                <span>Reasoning auditability:</span>
                <span className="text-[#121110] font-bold">SHA-256 Math Sealed</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Story Beats Grid styled with Pratyakshya's Craft Bento Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 text-left">
        {BEATS.map((beat) => {
          const Icon = beat.icon;
          return (
            <div
              key={beat.id}
              data-cursor-text="INSPECT"
              className="p-8 flex flex-col justify-between border-1.5 border-[#121110] bg-[#FAF7F0] shadow-[4px_4px_0px_#121110] hover:shadow-[6px_6px_0px_#FF4A1C] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all group"
            >
              <div>
                {/* Header & Badges */}
                <div className="flex items-center justify-between gap-4 mb-6">
                  <span className="text-xs font-mono text-[#57534E] font-bold tracking-wider">
                    {beat.kicker}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#121110]/30 bg-[#E7E2D5] text-[#121110] font-mono text-[10px] font-bold uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF4A1C]" />
                    {beat.badgeText}
                  </span>
                </div>

                {/* Icon & Title */}
                <div className="flex items-center gap-3.5 mb-4">
                  <div className="p-3 bg-[#F1EDE2] border-1.5 border-[#121110] text-[#121110] group-hover:bg-[#FF4A1C] group-hover:text-white transition-colors">
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-display uppercase text-[#121110] tracking-tight">
                    {beat.title}
                  </h3>
                </div>

                {/* Description */}
                <p className="text-sm sm:text-base text-[#57534E] leading-relaxed mb-6 font-normal">
                  {beat.description}
                </p>
              </div>

              {/* Forensic Footer */}
              <div className="pt-6 border-t-1.5 border-[#121110] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[#FF4A1C] font-bold">{beat.stat}</span>
                <span className="text-[#57534E] font-medium">{beat.impact}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
