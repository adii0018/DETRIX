import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrambleText } from '@/components/typography/ScrambleText';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';
import {
  ArrowRight,
  Cpu,
  GitFork,
  Activity,
  RotateCcw,
  AlertOctagon,
} from 'lucide-react';

export const HeroSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);
  const radarSweepRef = useRef<SVGGElement | null>(null);
  const confidenceRef = useRef<HTMLDivElement | null>(null);
  const latencyRef = useRef<HTMLDivElement | null>(null);

  // Interactive Simulator State
  const [activeScenario, setActiveScenario] = useState<'idle' | 'attack' | 'traversal' | 'noisyor'>('idle');
  const [logs, setLogs] = useState<string[]>([
    'INIT: Sentinel kernel online // Savanna GSQL v4.1 connected',
    'MONITOR: Ingesting high-velocity stream (1.28M tx/s)',
    'STATUS: Baseline topological normal // 0 active rings detected',
  ]);
  const [isSimulating, setIsSimulating] = useState(false);

  // GSAP continuous radar sweep
  useEffect(() => {
    if (prefersReducedMotion || !radarSweepRef.current) return;

    const sweepTween = gsap.to(radarSweepRef.current, {
      rotation: 360,
      transformOrigin: 'center center',
      repeat: -1,
      ease: 'none',
      duration: 5.5,
    });

    return () => {
      sweepTween.kill();
    };
  }, [prefersReducedMotion]);

  // Run Scenario with Masterful GSAP Timeline
  const runScenario = (scenario: 'attack' | 'traversal' | 'noisyor') => {
    if (isSimulating) return;
    setIsSimulating(true);
    setActiveScenario(scenario);

    const tl = gsap.timeline({
      onComplete: () => setIsSimulating(false),
    });

    if (scenario === 'attack') {
      setLogs((prev) => [
        ...prev.slice(-3),
        '⚠️ ALERT: Coordinated Sybil burst detected on DEV-f3a9',
        'GSQL: Triggering parameterized cycle & mule scan (depth=4)',
      ]);

      const counter = { val: 8.2 };
      tl.to(counter, {
        val: 94.8,
        duration: 1.8,
        ease: 'power3.out',
        onUpdate: () => {
          if (confidenceRef.current) {
            confidenceRef.current.textContent = `${counter.val.toFixed(1)}%`;
          }
        },
      });

      const latObj = { val: 0.012 };
      tl.to(
        latObj,
        {
          val: 0.038,
          duration: 1.2,
          ease: 'power2.out',
          onUpdate: () => {
            if (latencyRef.current) {
              latencyRef.current.textContent = `${latObj.val.toFixed(3)}s`;
            }
          },
        },
        0
      );

      tl.add(() => {
        setLogs((prev) => [
          ...prev.slice(-3),
          'EVIDENCE: 4 accounts share device fingerprint DEV-f3a9',
          'DECISION: FREEZE_AND_ESCALATE_L2 // Confidence 94.8%',
        ]);
      }, '+=0.2');
    } else if (scenario === 'traversal') {
      setLogs((prev) => [
        ...prev.slice(-3),
        'SAVANNA: Executing detect_cycles(depth=4, window=24h)',
        'TRAVERSAL: Visited 142,800 edge relationships in 38ms',
      ]);

      const counter = { val: 94.8 };
      tl.to(counter, {
        val: 68.4,
        duration: 1.4,
        ease: 'power2.inOut',
        onUpdate: () => {
          if (confidenceRef.current) {
            confidenceRef.current.textContent = `${counter.val.toFixed(1)}%`;
          }
        },
      });

      tl.add(() => {
        setLogs((prev) => [
          ...prev.slice(-3),
          'TOPOLOGY: Closed loop identified ACC-84920 → ACC-10294 → ACC-84920',
          'STATUS: Topological cycle verified with zero LLM hallucination',
        ]);
      }, '+=0.2');
    } else if (scenario === 'noisyor') {
      setLogs((prev) => [
        ...prev.slice(-3),
        'MATH: Computing P(fraud) = 1 - (1 - p0) * ∏(1 - w_i * e_i)',
        'WEIGHTS: w_cycle=0.60, w_device=0.45, w_velocity=0.30',
      ]);

      const counter = { val: 68.4 };
      tl.to(counter, {
        val: 89.4,
        duration: 1.5,
        ease: 'power3.out',
        onUpdate: () => {
          if (confidenceRef.current) {
            confidenceRef.current.textContent = `${counter.val.toFixed(1)}%`;
          }
        },
      });

      tl.add(() => {
        setLogs((prev) => [
          ...prev.slice(-3),
          'RESULT: Deterministic probability P(fraud) = 0.8942',
          'AUDIT: Cryptographic proof sealed to SHA-256 ledger',
        ]);
      }, '+=0.2');
    }
  };

  const resetSimulation = () => {
    setActiveScenario('idle');
    if (confidenceRef.current) confidenceRef.current.textContent = '8.2%';
    if (latencyRef.current) latencyRef.current.textContent = '0.040s';
    setLogs([
      'RESET: Sentinel telemetry reset to baseline state',
      'MONITOR: Ingesting high-velocity stream (1.28M tx/s)',
      'STATUS: Baseline topological normal // 0 active rings detected',
    ]);
  };

  return (
    <section
      id="hero"
      aria-label="Hero - DETRIX Intelligence"
      className="relative min-h-[96lvh] flex flex-col justify-center items-center text-center px-4 sm:px-6 lg:px-8 pt-24 pb-20 z-10"
      data-reveal="hero"
    >
      <div className="max-w-6xl mx-auto flex flex-col items-center w-full">
        {/* Editorial Top Metadata Strip */}
        <div className="w-full flex flex-wrap items-center justify-between gap-2 border-b-1.5 border-[#121110] pb-3 mb-10 font-mono text-xs uppercase tracking-wider text-[#57534E]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FF4A1C] animate-pulse" />
            <span className="text-[#121110] font-bold">SYSTEM '26</span>
            <span>//</span>
            <span>AUTONOMOUS GRAPH INTELLIGENCE</span>
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <span>SAVANNA GSQL v4.1</span>
            <span>•</span>
            <span className="text-[#121110] font-bold">ZERO HALLUCINATION</span>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="px-2 py-0.5 bg-[#FAF7F0] border border-[#121110]/30 text-[#121110] font-bold">
              INDIA • 23:05 IST
            </span>
          </div>
        </div>

        {/* Primary Page Headline (Single semantic h1) with Monumental Anton & Hand-drawn Ember Loop */}
        <h1 className="font-display uppercase text-5xl sm:text-7xl md:text-8xl lg:text-[7.2rem] xl:text-[8.5rem] tracking-tight leading-[0.88] text-[#121110] max-w-5xl mb-8">
          The Living Network of{' '}
          <span className="relative inline-block text-[#121110]">
            <span className="relative z-10">Fraud Intelligence</span>
            {/* Hand-drawn Ember SVG Sketch Oval matching pratyakshyamishra portfolio */}
            <svg
              className="absolute -inset-x-4 -inset-y-2 sm:-inset-x-6 sm:-inset-y-3 w-[calc(100%+32px)] sm:w-[calc(100%+48px)] h-[calc(100%+16px)] sm:h-[calc(100%+24px)] pointer-events-none z-0"
              viewBox="0 0 460 110"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 20 55 C 20 22, 110 10, 230 10 C 350 10, 440 25, 440 55 C 440 85, 345 100, 225 100 C 105 100, 12 82, 25 45"
                stroke="#FF4A1C"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </h1>

        {/* Tagline & Subheading */}
        <div className="max-w-3xl mx-auto mb-10 space-y-3">
          <p className="font-mono text-sm sm:text-base text-[#FF4A1C] font-bold tracking-widest uppercase">
            Investigate. Connect. Prevent.
          </p>
          <p className="font-body text-base sm:text-xl text-[#57534E] max-w-2xl mx-auto leading-relaxed font-normal">
            Autonomous multi-hop graph planning on TigerGraph Savanna, deterministic Python Noisy-OR
            confidence calculations, and strict human-in-the-loop audit governance.
          </p>
        </div>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-5 mb-14">
          <Link to="/register" data-cursor-text="JOIN">
            <button
              type="button"
              className="group bg-[#121110] hover:bg-[#FF4A1C] text-[#FAF7F0] font-mono text-xs sm:text-sm uppercase font-bold px-8 py-4 border-1.5 border-[#121110] shadow-[4px_4px_0px_#121110] hover:shadow-[4px_4px_0px_#121110] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-all cursor-pointer flex items-center gap-3"
            >
              <span>Request Access</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </button>
          </Link>

          <a href="#intelligence" data-cursor-text="VIEW">
            <button
              type="button"
              className="bg-[#FAF7F0] hover:bg-[#E7E2D5] text-[#121110] font-mono text-xs sm:text-sm uppercase font-bold px-8 py-4 border-1.5 border-[#121110] shadow-[4px_4px_0px_#121110] hover:shadow-[4px_4px_0px_#121110] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-all cursor-pointer"
            >
              <span>Explore Architecture</span>
            </button>
          </a>
        </div>

        {/* Live Metrics Editorial Strip */}
        <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-0 border-1.5 border-[#121110] bg-[#FAF7F0] shadow-[4px_4px_0px_#121110] mb-14 text-left divide-y md:divide-y-0 md:divide-x-1.5 divide-[#121110]">
          <div className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#FF4A1C] mb-2">
              <span className="font-mono text-[10px] text-[#57534E] font-bold uppercase tracking-wider">01 / VELOCITY</span>
              <Activity className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="font-display font-normal text-3xl sm:text-4xl text-[#121110] tracking-tight">
              <ScrambleText text="1.28M+" duration={1.2} />
            </div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#57534E] mt-1 font-bold">
              Tx / Sec Monitored
            </div>
          </div>

          <div className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#2A3CFF] mb-2">
              <span className="font-mono text-[10px] text-[#57534E] font-bold uppercase tracking-wider">02 / LATENCY</span>
              <GitFork className="w-4 h-4" aria-hidden="true" />
            </div>
            <div ref={latencyRef} className="font-display font-normal text-3xl sm:text-4xl text-[#121110] tracking-tight">
              0.040s
            </div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#57534E] mt-1 font-bold">
              Graph Query Latency
            </div>
          </div>

          <div className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#FF4A1C] mb-2">
              <span className="font-mono text-[10px] text-[#57534E] font-bold uppercase tracking-wider">03 / INFERENCE</span>
              <Cpu className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="font-display font-normal text-3xl sm:text-4xl text-[#121110] tracking-tight">
              <ScrambleText text="100%" duration={1.6} />
            </div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#57534E] mt-1 font-bold">
              Deterministic Math
            </div>
          </div>

          <div className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#FF4A1C] mb-2">
              <span className="font-mono text-[10px] text-[#57534E] font-bold uppercase tracking-wider">04 / RISK GAUGE</span>
              <AlertOctagon className="w-4 h-4" aria-hidden="true" />
            </div>
            <div ref={confidenceRef} className="font-display font-normal text-3xl sm:text-4xl text-[#121110] tracking-tight">
              8.2%
            </div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#57534E] mt-1 font-bold">
              Live Ring Confidence
            </div>
          </div>
        </div>

        {/* SHOWSTOPPER: Editorial Interactive Forensic Radar Console */}
        <div className="w-full border-1.5 border-[#121110] bg-[#FAF7F0] shadow-[6px_6px_0px_#121110] p-6 lg:p-8 text-left relative overflow-hidden">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b-1.5 border-[#121110] mb-6">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF4A1C] animate-pulse" />
              <div className="font-mono text-xs uppercase tracking-wider text-[#121110] font-black">
                TOPOLOGY_RADAR // ACTIVE_INSPECTION_CORE
              </div>
              <span className="px-2 py-0.5 bg-[#E7E2D5] border border-[#121110]/30 text-[10px] font-mono text-[#121110] font-bold">
                SAVANNA_CLUSTER_04
              </span>
            </div>

            {/* Scenario Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => runScenario('attack')}
                disabled={isSimulating}
                className="flex items-center gap-1.5 px-3 py-1.5 border-1.5 border-[#121110] bg-[#FAF7F0] hover:bg-[#FF4A1C] hover:text-[#FAF7F0] text-xs font-mono text-[#121110] font-bold shadow-[2px_2px_0px_#121110] transition-all disabled:opacity-50 cursor-pointer"
                data-cursor-text="ATTACK"
              >
                <AlertOctagon className="w-3.5 h-3.5 text-[#FF4A1C] group-hover:text-white" />
                <span>Simulate Sybil Ring</span>
              </button>

              <button
                onClick={() => runScenario('traversal')}
                disabled={isSimulating}
                className="flex items-center gap-1.5 px-3 py-1.5 border-1.5 border-[#121110] bg-[#FAF7F0] hover:bg-[#2A3CFF] hover:text-[#FAF7F0] text-xs font-mono text-[#121110] font-bold shadow-[2px_2px_0px_#121110] transition-all disabled:opacity-50 cursor-pointer"
                data-cursor-text="SCAN"
              >
                <GitFork className="w-3.5 h-3.5 text-[#2A3CFF]" />
                <span>4-Hop Traversal</span>
              </button>

              <button
                onClick={() => runScenario('noisyor')}
                disabled={isSimulating}
                className="flex items-center gap-1.5 px-3 py-1.5 border-1.5 border-[#121110] bg-[#FAF7F0] hover:bg-[#121110] hover:text-[#FAF7F0] text-xs font-mono text-[#121110] font-bold shadow-[2px_2px_0px_#121110] transition-all disabled:opacity-50 cursor-pointer"
                data-cursor-text="MATH"
              >
                <Cpu className="w-3.5 h-3.5 text-[#121110]" />
                <span>Compute Noisy-OR</span>
              </button>

              <button
                onClick={resetSimulation}
                title="Reset simulation"
                className="p-1.5 border-1.5 border-[#121110] bg-[#FAF7F0] hover:bg-[#E7E2D5] text-[#121110] shadow-[2px_2px_0px_#121110] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Interactive Radar & Live Stream Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Vector Radar Sweep Visualizer */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center p-3 relative bg-[#F1EDE2] border-1.5 border-[#121110]">
              <svg viewBox="0 0 300 300" className="w-64 h-64 sm:w-72 sm:h-72">
                {/* Concentric Radar Rings */}
                <circle cx="150" cy="150" r="140" fill="none" stroke="#121110" strokeWidth="1" strokeDasharray="3 3" opacity="0.3" />
                <circle cx="150" cy="150" r="105" fill="none" stroke="#121110" strokeWidth="1" opacity="0.25" />
                <circle cx="150" cy="150" r="70" fill="none" stroke="#121110" strokeWidth="1" strokeDasharray="2 2" opacity="0.3" />
                <circle cx="150" cy="150" r="35" fill="none" stroke="#FF4A1C" strokeWidth="1.2" opacity="0.5" />

                {/* Radar Crosshairs */}
                <line x1="10" y1="150" x2="290" y2="150" stroke="#121110" strokeWidth="1" opacity="0.2" />
                <line x1="150" y1="10" x2="150" y2="290" stroke="#121110" strokeWidth="1" opacity="0.2" />

                {/* Rotating GSAP Radar Sweep */}
                <g ref={radarSweepRef}>
                  <path
                    d="M 150 150 L 150 10 A 140 140 0 0 1 249 51 Z"
                    fill="url(#radarGradient)"
                    opacity="0.35"
                  />
                  <line x1="150" y1="150" x2="150" y2="10" stroke="#FF4A1C" strokeWidth="2" />
                </g>

                <defs>
                  <linearGradient id="radarGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FF4A1C" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#FF4A1C" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Forensic Nodes & Topology Connections */}
                <line
                  x1="150"
                  y1="150"
                  x2="210"
                  y2="90"
                  stroke={activeScenario === 'attack' ? '#FF4A1C' : '#121110'}
                  strokeWidth={activeScenario === 'attack' ? '2.5' : '1.5'}
                  strokeDasharray="4 2"
                />
                <line
                  x1="210"
                  y1="90"
                  x2="220"
                  y2="190"
                  stroke={activeScenario === 'attack' ? '#FF4A1C' : '#2A3CFF'}
                  strokeWidth={activeScenario === 'attack' ? '2.5' : '1.5'}
                />
                <line
                  x1="220"
                  y1="190"
                  x2="90"
                  y2="210"
                  stroke={activeScenario === 'attack' ? '#FF4A1C' : '#121110'}
                  strokeWidth="1.5"
                />
                <line
                  x1="90"
                  y1="210"
                  x2="80"
                  y2="100"
                  stroke={activeScenario === 'attack' ? '#FF4A1C' : '#2A3CFF'}
                  strokeWidth="1.5"
                />
                <line
                  x1="80"
                  y1="100"
                  x2="150"
                  y2="150"
                  stroke={activeScenario === 'attack' ? '#FF4A1C' : '#121110'}
                  strokeWidth="1.5"
                />

                {/* Center Target Account */}
                <circle cx="150" cy="150" r="8" fill="#121110" stroke="#FF4A1C" strokeWidth="2" />
                <text x="150" y="174" fill="#121110" fontSize="9" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  ACC-84920
                </text>

                {/* Connected Nodes */}
                <circle cx="210" cy="90" r="6" fill={activeScenario === 'attack' ? '#FF4A1C' : '#2A3CFF'} stroke="#121110" strokeWidth="1.5" />
                <text x="210" y="78" fill="#121110" fontSize="8" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  DEV-f3a9
                </text>

                <circle cx="220" cy="190" r="6" fill="#121110" stroke="#121110" strokeWidth="1.5" />
                <text x="220" y="208" fill="#57534E" fontSize="8" fontFamily="monospace" textAnchor="middle">
                  IP-198.51
                </text>

                <circle cx="90" cy="210" r="6" fill="#FF4A1C" stroke="#121110" strokeWidth="1.5" />
                <text x="90" y="228" fill="#57534E" fontSize="8" fontFamily="monospace" textAnchor="middle">
                  MULE-04
                </text>

                <circle cx="80" cy="100" r="6" fill={activeScenario === 'attack' ? '#FF4A1C' : '#121110'} stroke="#121110" strokeWidth="1.5" />
                <text x="80" y="90" fill="#121110" fontSize="8" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                  ACC-10294
                </text>
              </svg>
            </div>

            {/* Right: Live Terminal & Forensic Evidence Breakdown */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              {/* Scenario Status Card */}
              <div className="p-4 bg-[#F1EDE2] border-1.5 border-[#121110] flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-mono text-[#57534E] uppercase tracking-wider mb-1 font-bold">
                    SAR Governance Status
                  </div>
                  <div className="flex items-center gap-2">
                    {activeScenario === 'attack' ? (
                      <span className="px-2.5 py-1 bg-[#FF4A1C] text-[#FAF7F0] font-mono text-xs font-bold border border-[#121110]">
                        CRITICAL // MANDATORY HOLD
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 bg-[#121110] text-[#FAF7F0] font-mono text-xs font-bold border border-[#121110]">
                        ACTIVE_MONITORING // COMPLIANT
                      </span>
                    )}
                    <span className="text-xs font-mono text-[#57534E]">Policy AML-702</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[11px] font-mono text-[#57534E] uppercase tracking-wider mb-1 font-bold">
                    Graph Traversal Depth
                  </div>
                  <div className="text-sm font-mono font-bold text-[#121110]">
                    4-Hops <span className="text-[#57534E] font-normal">(Microsecond GSQL)</span>
                  </div>
                </div>
              </div>

              {/* Streaming Terminal Log Box */}
              <div className="p-5 bg-[#121110] border-1.5 border-[#121110] font-mono text-xs text-[#FAF7F0] space-y-2 min-h-[145px] flex flex-col justify-end shadow-[4px_4px_0px_#FF4A1C]">
                <div className="text-[10px] text-stone-400 uppercase tracking-widest pb-1 border-b border-white/20 flex items-center justify-between">
                  <span>LIVE FORENSIC TELEMETRY STREAM</span>
                  <span className="text-[#FF4A1C] font-bold">SSE // 200 OK</span>
                </div>
                {logs.map((log, index) => (
                  <div
                    key={index}
                    className={`leading-relaxed ${
                      log.includes('CRITICAL') || log.includes('ALERT')
                        ? 'text-[#FF4A1C] font-bold'
                        : log.includes('DECISION') || log.includes('EVIDENCE')
                        ? 'text-[#2A3CFF] font-bold'
                        : 'text-stone-300'
                    }`}
                  >
                    <span className="text-[#FF4A1C] mr-2">&gt;</span>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
