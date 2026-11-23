import React, { useState } from 'react';
import {
  Scale,
  Terminal,
  Layers,
  ShieldAlert,
  Database,
  Lock,
} from 'lucide-react';
import { GraphNode, GraphEdge } from '@/schemas/graph';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EntityInspector } from './EntityInspector';
import { useToastStore } from '@/stores/useToastStore';

export interface CaseDossierPanelProps {
  selectedNode: GraphNode | null;
  selectedEdge: GraphEdge | null;
  onClearSelection: () => void;
  onIsolateNode?: (nodeId: string) => void;
  onQueryNeighbors?: (nodeId: string) => void;
  summaryStats?: {
    totalNodes: number;
    totalEdges: number;
    cyclesCount: number;
    suspiciousCount: number;
  };
  className?: string;
}

export const CaseDossierPanel: React.FC<CaseDossierPanelProps> = ({
  selectedNode,
  selectedEdge,
  onClearSelection,
  onIsolateNode,
  onQueryNeighbors,
  summaryStats,
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState<'inspector' | 'risk' | 'telemetry'>('inspector');
  const [freezeModalOpen, setFreezeModalOpen] = useState(false);
  const toast = useToastStore();

  const handleAuthorizeFreeze = () => {
    setFreezeModalOpen(false);
    toast.critical(
      'Asset Freeze Initiated',
      'Target ACC-84920 flagged for immediate bank hold. Audit trail logged.'
    );
  };

  return (
    <div className={`h-full flex flex-col bg-[#FAF7F0] overflow-hidden ${className}`}>
      {/* Tab Navigation Header */}
      <div className="flex items-center border-b-1.5 border-[#121110] bg-white px-3 pt-2 gap-1.5 select-none">
        <button
          type="button"
          onClick={() => setActiveTab('inspector')}
          className={`flex items-center gap-2 px-3 py-2 text-xs font-mono font-bold rounded-t-lg border-t-1.5 border-x-1.5 transition-all cursor-pointer ${
            activeTab === 'inspector'
              ? 'border-[#121110] bg-[#FAF7F0] text-[#121110] shadow-[0_-2px_0px_#FF4A1C]'
              : 'border-transparent text-text-muted hover:text-[#121110]'
          }`}
          aria-selected={activeTab === 'inspector'}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Entity Inspector</span>
          {(selectedNode || selectedEdge) && (
            <span className="w-2 h-2 rounded-full bg-[#FF4A1C] animate-pulse" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('risk')}
          className={`flex items-center gap-2 px-3 py-2 text-xs font-mono font-bold rounded-t-lg border-t-1.5 border-x-1.5 transition-all cursor-pointer ${
            activeTab === 'risk'
              ? 'border-[#121110] bg-[#FAF7F0] text-[#121110] shadow-[0_-2px_0px_#D97706]'
              : 'border-transparent text-text-muted hover:text-[#121110]'
          }`}
          aria-selected={activeTab === 'risk'}
        >
          <Scale className="w-3.5 h-3.5 text-[#D97706]" />
          <span>Bayesian Risk</span>
          <span className="px-1.5 py-0.2 rounded bg-[#DC2626] text-white text-[9px] font-mono font-bold">
            88.4%
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('telemetry')}
          className={`flex items-center gap-2 px-3 py-2 text-xs font-mono font-bold rounded-t-lg border-t-1.5 border-x-1.5 transition-all cursor-pointer ${
            activeTab === 'telemetry'
              ? 'border-[#121110] bg-[#FAF7F0] text-[#121110] shadow-[0_-2px_0px_#2A3CFF]'
              : 'border-transparent text-text-muted hover:text-[#121110]'
          }`}
          aria-selected={activeTab === 'telemetry'}
        >
          <Terminal className="w-3.5 h-3.5 text-[#2A3CFF]" />
          <span>Telemetry Stream</span>
        </button>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto" data-lenis-prevent="true">
        {activeTab === 'inspector' && (
          <EntityInspector
            selectedNode={selectedNode}
            selectedEdge={selectedEdge}
            onClose={onClearSelection}
            onIsolateNode={onIsolateNode}
            onQueryNeighbors={onQueryNeighbors}
            summaryStats={summaryStats}
          />
        )}

        {activeTab === 'risk' && (
          <div className="p-4 space-y-4 font-mono text-xs">
            {/* Confidence Banner */}
            <div className="p-4 rounded-xl bg-white border-1.5 border-[#121110] shadow-[3px_3px_0px_#121110] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-text-muted uppercase font-bold tracking-wider">
                  DETERMINISTIC CONFIDENCE (PYTHON NOISY-OR)
                </span>
                <Badge variant="critical">RULE 1 ALIGNED</Badge>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-black text-[#DC2626] font-display tracking-tight">
                  88.4%
                </span>
                <span className="text-xs text-text-muted font-mono font-bold">
                  P(Fraud | E1, E2, E3)
                </span>
              </div>
              <p className="text-[11px] text-text-muted leading-relaxed">
                Calculated deterministically via pure Python Bayesian engine. High-confidence synthetic syndicate alert.
              </p>
            </div>

            {/* Correlated Evidence Breakdown */}
            <div className="space-y-2">
              <span className="text-[10px] text-text-muted uppercase tracking-wider font-bold block">
                CORRELATED EVIDENCE ITEMS (RULE 2 GSQL PROVENANCE)
              </span>

              {/* Evidence 1 */}
              <div className="p-3 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#121110] font-bold">3-Hop Circular Fund Flow</span>
                  <span className="text-[#DC2626] font-black">w = 0.50 (+42%)</span>
                </div>
                <p className="text-[11px] text-text-muted">
                  Apex &rarr; Vortex &rarr; Krona &rarr; Apex ($450K cycle within 48 mins).
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-[#FF4A1C] font-bold pt-1">
                  <Database className="w-3 h-3" />
                  <span>gsql: find_cycles_v2 (hops: 3, window: 3600s)</span>
                </div>
              </div>

              {/* Evidence 2 */}
              <div className="p-3 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#121110] font-bold">Shared Hardware Fingerprint</span>
                  <span className="text-[#D97706] font-black">w = 0.45 (+24%)</span>
                </div>
                <p className="text-[11px] text-text-muted">
                  Device DEV-f3a9 logged onto Apex and Vortex simultaneously.
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-[#FF4A1C] font-bold pt-1">
                  <Database className="w-3 h-3" />
                  <span>gsql: shared_device_fingerprints (overlap: 2)</span>
                </div>
              </div>

              {/* Evidence 3 */}
              <div className="p-3 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#121110] font-bold">VPN/Proxy Gateway Masking</span>
                  <span className="text-[#D97706] font-black">w = 0.30 (+11%)</span>
                </div>
                <p className="text-[11px] text-text-muted">
                  Autonomous System AS13335 proxy node 198.51.100.44.
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-[#FF4A1C] font-bold pt-1">
                  <Database className="w-3 h-3" />
                  <span>gsql: ip_threat_intelligence (feed: Cloudflare)</span>
                </div>
              </div>
            </div>

            {/* Recommendation & Human Freeze Trigger */}
            <div className="p-4 rounded-xl bg-[#FEF2F2] border-1.5 border-[#DC2626] shadow-[3px_3px_0px_#DC2626] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#991B1B] uppercase font-bold tracking-wider">
                  RECOMMENDED ACTION
                </span>
                <Badge variant="critical">FREEZE_AND_ESCALATE</Badge>
              </div>
              <p className="text-[11px] text-[#7F1D1D] leading-relaxed">
                Rule 5: Recommendations are never auto-executed. Verified human authorization required to preserve assets.
              </p>
              <Button
                variant="danger"
                size="sm"
                className="w-full justify-center gap-2 font-mono text-xs"
                onClick={() => setFreezeModalOpen(true)}
              >
                <Lock className="w-3.5 h-3.5" />
                Authorize Asset Freeze
              </Button>
            </div>
          </div>
        )}

        {activeTab === 'telemetry' && (
          <div className="p-4 space-y-3 font-mono text-xs bg-white min-h-full">
            <div className="flex items-center justify-between pb-2 border-b-1.5 border-[#121110]">
              <span className="text-[10px] text-text-muted uppercase font-bold">
                STREAM: CASE_84920 (SSE)
              </span>
              <span className="flex items-center gap-1.5 text-[#16A34A] text-[10px] font-bold">
                <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
                ACTIVE 1.28M EV/S
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF7F0] border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-1">
              <div className="flex items-center justify-between text-[10px] text-text-muted">
                <span>02:11:04 UTC</span>
                <span className="text-[#FF4A1C] font-bold">investigation.cycle_detected</span>
              </div>
              <p className="text-[#121110] font-bold">
                Cycle E-01..E-06 confirmed. Graph topology updated with 3-hop ring.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF7F0] border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-1">
              <div className="flex items-center justify-between text-[10px] text-text-muted">
                <span>02:11:08 UTC</span>
                <span className="text-[#2A3CFF] font-bold">tool.gsql_query_completed</span>
              </div>
              <p className="text-[#121110] font-bold">
                Executed find_cycles_v2 (took 14ms across 1.4M TigerGraph edges).
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF7F0] border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-1">
              <div className="flex items-center justify-between text-[10px] text-text-muted">
                <span>02:11:15 UTC</span>
                <span className="text-[#D97706] font-bold">risk_engine.noisy_or_computed</span>
              </div>
              <p className="text-[#121110] font-bold">
                Combined posterior confidence: 88.4% (Threshold: 75.0%).
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Freeze Confirmation Modal */}
      {freezeModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#121110]/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div className="bg-[#FAF7F0] border-2 border-[#121110] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-[8px_8px_0px_#DC2626]">
            <div className="flex items-center gap-3 text-[#DC2626]">
              <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] border-1.5 border-[#DC2626] flex items-center justify-center shadow-[2px_2px_0px_#DC2626]">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-[#DC2626]">
                  AUTHORITY SIGN-OFF REQUIRED
                </span>
                <h2 className="font-display font-black text-lg text-[#121110]">
                  Confirm Asset Freeze Authorization
                </h2>
              </div>
            </div>
            <p className="text-xs text-text-muted font-mono leading-relaxed">
              You are authorizing an emergency account freeze on{' '}
              <span className="text-[#FF4A1C] font-bold">ACC-84920</span> (Apex Liquidity Services Ltd)
              under Policy AML-RULE-2026. This action writes to the immutable SHA-256 audit log and initiates a banking hold.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setFreezeModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={handleAuthorizeFreeze}
              >
                Confirm &amp; Execute Freeze
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
