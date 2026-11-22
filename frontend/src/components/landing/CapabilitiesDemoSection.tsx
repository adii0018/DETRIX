import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { MockBanner } from '@/components/ui/MockBanner';
import { ScrambleText } from '@/components/typography/ScrambleText';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';
import { ShieldAlert, Lock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface CaseFixture {
  id: string;
  name: string;
  entityType: string;
  confidence: number;
  riskTier: 'critical' | 'warning' | 'cleared';
  prior: number;
  recommendation: string;
  policyRef: string;
  gsqlRef: string;
  evidence: Array<{
    name: string;
    weight: number;
    present: boolean;
    contribution: number;
  }>;
}

const FIXTURES: Record<string, CaseFixture> = {
  'ACC-84920': {
    id: 'ACC-84920',
    name: 'Apex Liquidity Services Ltd',
    entityType: 'Account (Commercial)',
    confidence: 0.894,
    riskTier: 'critical',
    prior: 0.05,
    recommendation: 'FREEZE_ACCOUNT_AND_ESCALATE_L2',
    policyRef: 'AML-POLICY-702: Coordinated multi-entity circular flow triggers mandatory temporary hold.',
    gsqlRef: 'detect_cycles(depth=4, account="ACC-84920", window="24h")',
    evidence: [
      { name: 'shared_device_fingerprint', weight: 0.45, present: true, contribution: 0.38 },
      { name: 'circular_laundering_loop', weight: 0.60, present: true, contribution: 0.48 },
      { name: 'high_velocity_fan_out', weight: 0.30, present: false, contribution: 0.00 },
      { name: 'vpn_proxy_anomalous_ip', weight: 0.25, present: true, contribution: 0.18 },
    ],
  },
  'ACC-10294': {
    id: 'ACC-10294',
    name: 'Vortex Global Remittance',
    entityType: 'Account (Personal)',
    confidence: 0.628,
    riskTier: 'warning',
    prior: 0.05,
    recommendation: 'REQUEST_KYC_VERIFICATION_STEP_UP',
    policyRef: 'KYC-POLICY-301: Uncharacteristic velocity fan-in mandates identity re-verification.',
    gsqlRef: 'detect_mules(account="ACC-10294", fan_in_threshold=8)',
    evidence: [
      { name: 'mule_fan_in_velocity', weight: 0.40, present: true, contribution: 0.35 },
      { name: 'shared_device_fingerprint', weight: 0.45, present: false, contribution: 0.00 },
      { name: 'dormant_reactivation', weight: 0.35, present: true, contribution: 0.28 },
    ],
  },
  'ACC-39481': {
    id: 'ACC-39481',
    name: 'Beacon Retail Supplies',
    entityType: 'Account (Merchant)',
    confidence: 0.082,
    riskTier: 'cleared',
    prior: 0.05,
    recommendation: 'CLEARED_RESUME_STANDARD_MONITORING',
    policyRef: 'MONITOR-STD-101: Baseline operating pattern within 99th percentile normality.',
    gsqlRef: 'neighborhood(account="ACC-39481", depth=2)',
    evidence: [
      { name: 'shared_device_fingerprint', weight: 0.45, present: false, contribution: 0.00 },
      { name: 'circular_laundering_loop', weight: 0.60, present: false, contribution: 0.00 },
      { name: 'verified_kyc_history', weight: -0.20, present: true, contribution: -0.08 },
    ],
  },
};

const DEFAULT_CASE: CaseFixture = FIXTURES['ACC-84920']!;

export const CapabilitiesDemoSection: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('ACC-84920');
  const currentCase: CaseFixture = FIXTURES[selectedId] ?? DEFAULT_CASE;
  const gaugeRef = useRef<SVGCircleElement | null>(null);
  const percentTextRef = useRef<HTMLSpanElement | null>(null);
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);

  // Animate SVG Radial Gauge with GSAP on case change
  useEffect(() => {
    if (prefersReducedMotion) return;

    const circle = gaugeRef.current;
    if (!circle) return;

    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const targetOffset = circumference * (1 - currentCase.confidence);

    gsap.fromTo(
      circle,
      { strokeDashoffset: circumference },
      { strokeDashoffset: targetOffset, duration: 1.0, ease: 'power3.out' }
    );

    const counter = { val: 0 };
    gsap.to(counter, {
      val: currentCase.confidence * 100,
      duration: 1.0,
      ease: 'power3.out',
      onUpdate: () => {
        if (percentTextRef.current) {
          percentTextRef.current.textContent = `${counter.val.toFixed(1)}%`;
        }
      },
    });
  }, [currentCase, prefersReducedMotion]);

  return (
    <section
      id="technology"
      aria-label="Interactive Platform Capability Preview"
      className="relative py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10"
      data-reveal="capabilities"
    >
      {/* Synthetic Data Label Banner */}
      <MockBanner text="Product preview — synthetic data for demonstration" alwaysShow={true} />

      {/* Section Header */}
      <div className="max-w-4xl mb-12 text-left">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full bg-[#FF4A1C]" />
          <span className="text-xs font-mono text-[#FF4A1C] tracking-widest uppercase font-bold">
            <ScrambleText text="// 03 / INTERACTIVE WORKBENCH: DETERMINISTIC TRANSPARENCY" />
          </span>
        </div>
        <h2 className="text-4xl sm:text-6xl lg:text-7xl font-display uppercase tracking-tight text-[#121110] mb-6 leading-[0.92]">
          Deterministic Mathematical Transparency.
        </h2>
        <p className="text-base sm:text-xl text-[#57534E] leading-relaxed max-w-2xl font-normal">
          Inspect how DETRIX bridges multi-hop graph queries, deterministic Python probability engines,
          and human approvals. No black boxes. No hallucinated confidence numbers.
        </p>
      </div>

      {/* Case Selector Buttons */}
      <div className="flex flex-wrap items-center gap-3 mb-10 select-none">
        <span className="text-xs font-mono uppercase text-[#57534E] mr-2 tracking-wider font-bold">Select Target:</span>
        {Object.values(FIXTURES).map((fixture) => (
          <button
            key={fixture.id}
            type="button"
            onClick={() => setSelectedId(fixture.id)}
            className={`px-4 py-2 text-xs font-mono border-1.5 transition-all cursor-pointer flex items-center gap-3 ${
              selectedId === fixture.id
                ? 'bg-[#121110] text-[#FAF7F0] border-[#121110] shadow-[3px_3px_0px_#FF4A1C] -translate-y-0.5 font-bold'
                : 'bg-[#FAF7F0] border-[#121110] text-[#121110] shadow-[2px_2px_0px_#121110] hover:shadow-[4px_4px_0px_#FF4A1C]'
            }`}
            data-cursor-text="INSPECT"
          >
            <span>{fixture.id}</span>
            <span
              className={`px-2 py-0.5 text-[10px] font-bold ${
                fixture.riskTier === 'critical'
                  ? 'bg-[#FF4A1C] text-white'
                  : fixture.riskTier === 'warning'
                  ? 'bg-[#d97706] text-white'
                  : 'bg-[#121110] text-white'
              }`}
            >
              {(fixture.confidence * 100).toFixed(1)}%
            </span>
          </button>
        ))}
      </div>

      {/* Interactive Workbench Card */}
      <div className="border-1.5 border-[#121110] bg-[#FAF7F0] shadow-[6px_6px_0px_#121110] p-6 lg:p-10 relative overflow-hidden text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Entity Metadata & Radial Confidence Meter */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-mono text-[#57534E] uppercase tracking-widest font-bold">
                INVESTIGATION TARGET
              </span>
              <h3 className="text-2xl sm:text-3xl font-display uppercase text-[#121110] mt-1">
                {currentCase.name}
              </h3>
              <p className="text-xs font-mono text-[#FF4A1C] mt-1.5 font-bold">
                {currentCase.id} • {currentCase.entityType}
              </p>
            </div>

            {/* Radial SVG Gauge & Calculated Confidence */}
            <div className="p-6 bg-[#F1EDE2] border-1.5 border-[#121110] flex items-center gap-6">
              <div className="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke="#121110"
                    strokeWidth="8"
                    opacity="0.15"
                  />
                  <circle
                    ref={gaugeRef}
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke={
                      currentCase.riskTier === 'critical'
                        ? '#FF4A1C'
                        : currentCase.riskTier === 'warning'
                        ? '#d97706'
                        : '#121110'
                    }
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 54}
                    strokeDashoffset={2 * Math.PI * 54 * (1 - currentCase.confidence)}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span
                    ref={percentTextRef}
                    className="font-display text-2xl font-normal text-[#121110]"
                  >
                    {(currentCase.confidence * 100).toFixed(1)}%
                  </span>
                  <span className="text-[10px] font-mono text-[#57534E] font-bold">P(fraud)</span>
                </div>
              </div>

              <div>
                <span
                  className={`inline-block px-2.5 py-1 text-xs font-mono font-bold mb-2 ${
                    currentCase.riskTier === 'critical'
                      ? 'bg-[#FF4A1C] text-[#FAF7F0]'
                      : currentCase.riskTier === 'warning'
                      ? 'bg-[#d97706] text-[#FAF7F0]'
                      : 'bg-[#121110] text-[#FAF7F0]'
                  }`}
                >
                  {currentCase.riskTier.toUpperCase()} RISK
                </span>
                <div className="text-xs font-mono text-[#57534E] space-y-1">
                  <div>Prior: p0 = {currentCase.prior.toFixed(2)}</div>
                  <div className="text-[#121110] font-bold">Noisy-OR Formula</div>
                  <div className="text-[11px] text-[#57534E]">100% Deterministic</div>
                </div>
              </div>
            </div>

            {/* Recommended Action */}
            <div className="p-5 bg-[#E7E2D5] border-1.5 border-[#121110]">
              <div className="flex items-center gap-2 mb-2 text-xs font-mono text-[#121110] uppercase tracking-wider font-bold">
                <ShieldAlert className="w-4 h-4 text-[#FF4A1C]" aria-hidden="true" />
                <span>RECOMMENDED ACTION</span>
              </div>
              <div className="font-mono text-xs font-bold text-[#121110] break-all bg-[#FAF7F0] p-3 border-1.5 border-[#121110]">
                {currentCase.recommendation}
              </div>
            </div>

            {/* Regulatory Policy Reference */}
            <div className="p-4 bg-[#FAF7F0] border border-[#121110]/20 font-mono text-xs text-[#57534E]">
              <div className="font-bold text-[#121110] mb-1">MANDATED AUDIT POLICY:</div>
              <p>{currentCase.policyRef}</p>
            </div>
          </div>

          {/* Right Column: Noisy-OR Evidence Decomposition Table */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="text-xs font-mono text-[#57534E] uppercase tracking-widest font-bold">
                PROBABILISTIC EVIDENCE BREAKDOWN
              </span>
              <h4 className="text-xl sm:text-2xl font-display uppercase text-[#121110] mt-1">
                Deterministic Bayesian Decomposition
              </h4>
              <p className="text-xs font-mono text-[#2A3CFF] mt-1 font-bold">
                GSQL Query: {currentCase.gsqlRef}
              </p>
            </div>

            {/* Evidence Factor Rows */}
            <div className="border-1.5 border-[#121110] divide-y-1.5 divide-[#121110] bg-[#FAF7F0]">
              {currentCase.evidence.map((factor, idx) => (
                <div key={idx} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-3 h-3 border ${
                        factor.present
                          ? 'bg-[#FF4A1C] border-[#121110]'
                          : 'bg-[#E7E2D5] border-[#121110]/30'
                      }`}
                    />
                    <div>
                      <div className="font-mono text-xs font-bold text-[#121110]">
                        {factor.name}
                      </div>
                      <div className="text-[11px] font-mono text-[#57534E]">
                        Weight: w = {factor.weight.toFixed(2)} • Present: {factor.present ? 'TRUE (1)' : 'FALSE (0)'}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-mono text-xs font-bold text-[#121110]">
                      +{(factor.contribution * 100).toFixed(1)}% Impact
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Cryptographic Ledger Verification Stamp */}
            <div className="p-5 bg-[#121110] text-[#FAF7F0] border-1.5 border-[#121110] shadow-[4px_4px_0px_#FF4A1C] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-[#FF4A1C]" />
                <div>
                  <div className="font-mono text-xs font-bold tracking-wider">
                    CRYPTOGRAPHIC AUDIT PROOF
                  </div>
                  <div className="text-[10px] font-mono text-stone-400">
                    SHA-256: 0x9f3a...c84e • Nonce: 849204 • Sealed
                  </div>
                </div>
              </div>

              <Link to="/login" data-cursor-text="OPEN">
                <button
                  type="button"
                  className="px-3.5 py-1.5 bg-[#FF4A1C] hover:bg-[#e03d12] text-[#FAF7F0] font-mono text-xs uppercase font-bold flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span>Verify in App</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
