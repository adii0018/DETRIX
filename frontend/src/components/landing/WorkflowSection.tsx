import React, { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrambleText } from '@/components/typography/ScrambleText';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';
import {
  Radio,
  Brain,
  Network,
  Calculator,
  FileCheck,
  CheckCircle2,
  Terminal,
  ShieldAlert,
} from 'lucide-react';

const STATIONS = [
  {
    step: '01',
    tag: 'ALERT BEACON',
    title: 'Multi-Modal Ingestion',
    tech: 'Alert ID • Account • Raw Query',
    description:
      'Live alerts, suspicious accounts, or natural language prompts enter the platform and are mapped to canonical graph anchor nodes.',
    code: `// Station 01: Canonical Vertex Ingestion
POST /api/v1/investigations/ingest
Payload: {
  "anchor_id": "ACC-84920",
  "source": "KAFKA_TX_STREAM",
  "anomaly_score": 0.82
}`,
    icon: Radio,
    color: '#FF4A1C',
  },
  {
    step: '02',
    tag: 'AGENT NODE',
    title: 'LangGraph Autonomous Planner',
    tech: 'LangGraph • Agnostic LLM Interface',
    description:
      'The LLM acts purely as a plan synthesizer: decomposing questions into targeted 2-to-4-hop graph query strategies without inventing numbers.',
    code: `// Station 02: LangGraph Query Decomposition
StateGraph:
  1. parse_intent(query) -> target="ACC-84920"
  2. select_tools -> [gsql_detect_cycles, gsql_detect_mules]
  3. emit_execution_plan(max_depth=4)`,
    icon: Brain,
    color: '#2A3CFF',
  },
  {
    step: '03',
    tag: 'GRAPH SCANNER',
    title: 'TigerGraph Savanna GSQL Engine',
    tech: 'TigerGraph GSQL • Microsecond Traversal',
    description:
      'Runs installed parameterized queries: detect_shared_entities, detect_cycles, detect_mules, and detect_rings across millions of vertices.',
    code: `// Station 03: Parameterized GSQL Execution
INTERPRET QUERY detect_cycles(VERTEX<Account> src, INT depth) {
  Start = {src};
  Hops = SELECT t FROM Start:s -(TRANSFERRED>:e)- Account:t;
  PRINT Hops.size() as cycle_members;
}`,
    icon: Network,
    color: '#FF4A1C',
  },
  {
    step: '04',
    tag: 'BELIEF GAUGE',
    title: 'Deterministic Python Noisy-OR',
    tech: 'Python 3.11+ • Strict Math Engine',
    description:
      'Calculates mathematically sound fraud probability: P(fraud) = 1 - (1 - p0) * ∏(1 - w_i * e_i). Zero LLM hallucinations; every score traces to real GSQL refs.',
    code: `# Station 04: Deterministic Bayesian Noisy-OR
def compute_noisy_or(prior=0.05, evidence=[(0.60, 1), (0.45, 1)]):
    unleak = 1.0 - prior
    for w_i, e_i in evidence:
        unleak *= (1.0 - (w_i * e_i))
    return 1.0 - unleak  # -> 0.8942 (Exact)`,
    icon: Calculator,
    color: '#121110',
  },
  {
    step: '05',
    tag: 'DECISION GATE',
    title: 'Policy RAG & Recommendation',
    tech: 'ChromaDB • Compliance Retrieval',
    description:
      'Queries compliance policies for threshold context (e.g. SAR filing, regulatory freeze) and formulates an explainable next-best-action recommendation.',
    code: `// Station 05: Semantic Policy Retrieval
Query: "Multi-entity circular cycle confidence > 0.85"
Matched Policy: AML-POLICY-702
Recommendation: FREEZE_ACCOUNT_AND_ESCALATE_L2
Rationale: Mandatory SAR hold required within 24h`,
    icon: FileCheck,
    color: '#FF4A1C',
  },
  {
    step: '06',
    tag: 'FEEDBACK RING',
    title: 'Human Approval & Hash-Chain Audit',
    tech: 'FastAPI RBAC • SHA-256 Tamper Evident',
    description:
      'L1/L2 analyst reviews, approves, or overrides the action. Every decision appends to a cryptographically sealed SHA-256 hash chain and updates weights.',
    code: `// Station 06: Tamper-Evident SHA-256 Seal
Block #14092
PrevHash: 0a9f82d...
Decision: APPROVED_FREEZE by investigator_02
Timestamp: 2026-11-22T16:40:12Z
BlockHash: e4d8c91... (VERIFIED_IMMUTABLE)`,
    icon: CheckCircle2,
    color: '#2A3CFF',
  },
];

export const WorkflowSection: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const stageCardRef = useRef<HTMLDivElement | null>(null);
  const progressLineRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);

  const currentStation = STATIONS[activeStep - 1]!;

  // Animate stage card on step change with GSAP
  useEffect(() => {
    if (prefersReducedMotion || !stageCardRef.current) return;

    gsap.fromTo(
      stageCardRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }
    );
  }, [activeStep, prefersReducedMotion]);

  // Update progress bar width with GSAP
  useEffect(() => {
    if (prefersReducedMotion || !progressLineRef.current) return;

    const percent = ((activeStep - 1) / (STATIONS.length - 1)) * 100;
    gsap.to(progressLineRef.current, {
      width: `${percent}%`,
      duration: 0.4,
      ease: 'power2.out',
    });
  }, [activeStep, prefersReducedMotion]);

  return (
    <section
      id="how-it-works"
      aria-label="Workflow Architecture"
      className="relative py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10"
      data-reveal="workflow"
    >
      {/* Section Header */}
      <div className="max-w-4xl mb-16 text-left">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full bg-[#FF4A1C]" />
          <span className="text-xs font-mono text-[#FF4A1C] font-bold tracking-widest uppercase">
            <ScrambleText text="// 02 / PIPELINE ARCHITECTURE: 06 FORENSIC STATIONS" />
          </span>
        </div>
        <h2 className="text-4xl sm:text-6xl lg:text-7xl font-display uppercase tracking-tight text-[#121110] mb-6 leading-[0.92]">
          From Raw Alert to Sealed Audit Trail.
        </h2>
        <p className="text-base sm:text-xl text-[#57534E] leading-relaxed max-w-2xl font-normal">
          Six synchronized operational stations unite graph topology, deterministic probabilistic
          reasoning, and authorized human judgment.
        </p>
      </div>

      {/* Interactive Milestone Progress Track */}
      <div className="relative mb-14 select-none">
        {/* Background Track Rail */}
        <div className="absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2 bg-[#121110]" />

        {/* Animated Active Laser Progress Line */}
        <div
          ref={progressLineRef}
          className="absolute top-1/2 left-0 h-[3px] -translate-y-1/2 bg-[#FF4A1C]"
          style={{ width: `${((activeStep - 1) / 5) * 100}%` }}
        />

        {/* Station Selector Buttons */}
        <div className="relative z-10 flex justify-between">
          {STATIONS.map((station, idx) => {
            const num = idx + 1;
            const isActive = activeStep === num;
            const isCompleted = activeStep > num;
            const Icon = station.icon;

            return (
              <button
                key={station.step}
                type="button"
                onClick={() => setActiveStep(num)}
                className="flex flex-col items-center group cursor-pointer focus:outline-none"
                data-cursor-text={`STATION ${station.step}`}
              >
                <div
                  className={`w-11 h-11 sm:w-14 sm:h-14 flex items-center justify-center border-1.5 transition-all duration-200 ${
                    isActive
                      ? 'bg-[#121110] text-[#FAF7F0] border-[#121110] shadow-[3px_3px_0px_#FF4A1C] -translate-y-1'
                      : isCompleted
                      ? 'bg-[#FAF7F0] border-[#121110] text-[#FF4A1C] shadow-[2px_2px_0px_#121110]'
                      : 'bg-[#FAF7F0] border-[#121110]/40 text-[#57534E] hover:border-[#121110] hover:text-[#121110]'
                  }`}
                >
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <span
                  className={`mt-2 font-mono text-[11px] font-bold tracking-wider transition-colors hidden sm:block ${
                    isActive ? 'text-[#FF4A1C]' : 'text-[#57534E]'
                  }`}
                >
                  {station.step}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Station Stage Card */}
      <div
        ref={stageCardRef}
        className="border-1.5 border-[#121110] bg-[#FAF7F0] shadow-[6px_6px_0px_#121110] p-6 lg:p-10 mb-14 relative overflow-hidden text-left"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Station Specs & Description */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-4xl sm:text-5xl font-display text-[#FF4A1C]">
                  {currentStation.step}
                </span>
                <span className="px-3 py-1 bg-[#E7E2D5] border border-[#121110]/30 font-mono text-xs text-[#121110] uppercase tracking-widest font-bold">
                  {currentStation.tag}
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-display uppercase text-[#121110] mb-2">
                Operational Architecture
              </h3>

              <div className="font-mono text-xs text-[#2A3CFF] font-bold mb-6 tracking-wide uppercase">
                {currentStation.tech}
              </div>

              <p className="text-base sm:text-lg text-[#57534E] leading-relaxed mb-8 font-normal">
                {currentStation.description}
              </p>
            </div>

            <div className="flex items-center gap-4 pt-6 border-t-1.5 border-[#121110]">
              <div className="flex items-center gap-2 text-xs font-mono text-[#121110] font-bold">
                <CheckCircle2 className="w-4 h-4 text-[#FF4A1C]" />
                <span>Zero Synthetic Hallucinations</span>
              </div>
              <span className="text-[#121110]">•</span>
              <div className="flex items-center gap-2 text-xs font-mono text-[#121110] font-bold">
                <ShieldAlert className="w-4 h-4 text-[#2A3CFF]" />
                <span>Deterministic Bounded</span>
              </div>
            </div>
          </div>

          {/* Right: Code & Forensic Payload View */}
          <div className="lg:col-span-6">
            <div className="bg-[#121110] border-1.5 border-[#121110] shadow-[4px_4px_0px_#121110] overflow-hidden font-mono text-xs">
              <div className="px-4 py-3 bg-white/5 border-b border-white/10 flex items-center justify-between text-stone-300">
                <div className="flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-[#FF4A1C]" />
                  <span className="text-[11px] tracking-wider uppercase font-bold text-[#FAF7F0]">
                    STATION_{currentStation.step}_EXECUTION_KERNEL
                  </span>
                </div>
                <span className="text-[10px] text-stone-400">RUNTIME // LINUX_X86</span>
              </div>
              <pre className="p-5 text-[#FAF7F0] overflow-x-auto leading-relaxed">
                <code>{currentStation.code}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Station Quick Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
        {STATIONS.map((station, idx) => {
          const Icon = station.icon;
          const isActive = activeStep === idx + 1;
          return (
            <div
              key={station.step}
              onClick={() => setActiveStep(idx + 1)}
              className={`p-6 border-1.5 border-[#121110] transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#FAF7F0] shadow-[5px_5px_0px_#FF4A1C] -translate-x-0.5 -translate-y-0.5'
                  : 'bg-[#FAF7F0] shadow-[3px_3px_0px_#121110] hover:shadow-[5px_5px_0px_#FF4A1C] hover:-translate-x-0.5 hover:-translate-y-0.5'
              }`}
              data-cursor-text={`VIEW ${station.step}`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="font-display text-2xl font-normal text-[#121110]">
                  {station.step}
                </span>
                <Icon className={`w-5 h-5 ${isActive ? 'text-[#FF4A1C]' : 'text-[#121110]'}`} />
              </div>
              <h4 className="font-display uppercase text-lg text-[#121110] mb-1">
                {station.title}
              </h4>
              <p className="font-mono text-xs text-[#2A3CFF] font-bold mb-3">{station.tag}</p>
              <p className="text-xs text-[#57534E] leading-relaxed line-clamp-2 font-normal">
                {station.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
