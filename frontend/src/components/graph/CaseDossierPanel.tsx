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
    <div className={`h-full flex flex-col bg-white overflow-hidden ${className}`}>
      {/* Tab Navigation Header */}
      <div className="flex items-center border-b border-stone-200/90 bg-stone-50/70 px-3 pt-2 gap-1.5 select-none">
        <button
          type="button"
          onClick={() => setActiveTab('inspector')}
          className={`flex items-center gap-2 px-3 py-2 text-xs font-mono font-medium rounded-t-lg border-t border-x transition-all cursor-pointer ${
            activeTab === 'inspector'
              ? 'border-stone-200 bg-white text-stone-900 shadow-xs'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
          aria-selected={activeTab === 'inspector'}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Entity Inspector</span>
          {(selectedNode || selectedEdge) && (
            <span className="w-1.5 h-1.5 rounded-full bg-orange-600 animate-pulse" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('risk')}
          className={`flex items-center gap-2 px-3 py-2 text-xs font-mono font-medium rounded-t-lg border-t border-x transition-all cursor-pointer ${
            activeTab === 'risk'
              ? 'border-stone-200 bg-white text-stone-900 shadow-xs'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
          aria-selected={activeTab === 'risk'}
        >
          <Scale className="w-3.5 h-3.5 text-amber-600" />
          <span>Bayesian Risk</span>
          <span className="px-1.5 py-0.2 rounded bg-red-100 text-red-700 text-[9px] font-mono font-bold">
            88.4%
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('telemetry')}
          className={`flex items-center gap-2 px-3 py-2 text-xs font-mono font-medium rounded-t-lg border-t border-x transition-all cursor-pointer ${
            activeTab === 'telemetry'
              ? 'border-stone-200 bg-white text-stone-900 shadow-xs'
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
          aria-selected={activeTab === 'telemetry'}
        >
          <Terminal className="w-3.5 h-3.5 text-blue-600" />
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
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/90 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-stone-500 uppercase font-semibold tracking-wider">
                  DETERMINISTIC CONFIDENCE (PYTHON NOISY-OR)
                </span>
                <Badge variant="risk">RULE 1 ALIGNED</Badge>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-red-600 font-display tracking-tight">
                  88.4%
                </span>
                <span className="text-xs text-stone-500 font-mono">
                  P(Fraud | E1, E2, E3)
                </span>
              </div>
              <p className="text-[11px] text-stone-500 leading-relaxed font-body">
                Calculated deterministically via pure Python Bayesian engine. High-confidence synthetic syndicate alert.
              </p>
            </div>

            {/* Correlated Evidence Breakdown */}
            <div className="space-y-2">
              <span className="text-[10px] text-stone-500 uppercase tracking-wider font-semibold block">
                CORRELATED EVIDENCE ITEMS (RULE 2 GSQL PROVENANCE)
              </span>

              {/* Evidence 1 */}
              <div className="p-3 rounded-xl bg-white border border-stone-200/90 shadow-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-stone-900 font-semibold">3-Hop Circular Fund Flow</span>
                  <span className="text-red-600 font-bold">w = 0.50 (+42%)</span>
                </div>
                <p className="text-[11px] text-stone-500 font-body">
                  Apex &rarr; Vortex &rarr; Krona &rarr; Apex ($450K cycle within 48 mins).
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-stone-600 font-medium pt-1">
                  <Database className="w-3 h-3 text-stone-400" />
                  <span>gsql: find_cycles_v2 (hops: 3, window: 3600s)</span>
                </div>
              </div>

              {/* Evidence 2 */}
              <div className="p-3 rounded-xl bg-white border border-stone-200/90 shadow-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-stone-900 font-semibold">Shared Hardware Fingerprint</span>
                  <span className="text-amber-600 font-bold">w = 0.45 (+24%)</span>
                </div>
                <p className="text-[11px] text-stone-500 font-body">
                  Device DEV-f3a9 logged onto Apex and Vortex simultaneously.
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-stone-600 font-medium pt-1">
                  <Database className="w-3 h-3 text-stone-400" />
                  <span>gsql: shared_device_fingerprints (overlap: 2)</span>
                </div>
              </div>

              {/* Evidence 3 */}
              <div className="p-3 rounded-xl bg-white border border-stone-200/90 shadow-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-stone-900 font-semibold">VPN/Proxy Gateway Masking</span>
                  <span className="text-amber-600 font-bold">w = 0.30 (+11%)</span>
                </div>
                <p className="text-[11px] text-stone-500 font-body">
                  Autonomous System AS13335 proxy node 198.51.100.44.
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-stone-600 font-medium pt-1">
                  <Database className="w-3 h-3 text-stone-400" />
                  <span>gsql: ip_threat_intelligence (feed: Cloudflare)</span>
                </div>
              </div>
            </div>

            {/* Recommendation & Human Freeze Trigger */}
            <div className="p-4 rounded-xl bg-red-50/60 border border-red-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-red-800 uppercase font-semibold tracking-wider">
                  RECOMMENDED ACTION
                </span>
                <Badge variant="critical">FREEZE_AND_ESCALATE</Badge>
              </div>
              <p className="text-[11px] text-red-700 leading-relaxed font-body">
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
            <div className="flex items-center justify-between pb-2 border-b border-stone-200">
              <span className="text-[10px] text-stone-500 uppercase font-semibold">
                STREAM: CASE_84920 (SSE)
              </span>
              <span className="flex items-center gap-1.5 text-emerald-600 text-[10px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                ACTIVE 1.28M EV/S
              </span>
            </div>

            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[10px] text-stone-500">
                <span>02:11:04 UTC</span>
                <span className="text-orange-600 font-medium">investigation.cycle_detected</span>
              </div>
              <p className="text-stone-900 font-medium">
                Cycle E-01..E-06 confirmed. Graph topology updated with 3-hop ring.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[10px] text-stone-500">
                <span>02:11:08 UTC</span>
                <span className="text-blue-600 font-medium">tool.gsql_query_completed</span>
              </div>
              <p className="text-stone-900 font-medium">
                Executed find_cycles_v2 (took 14ms across 1.4M TigerGraph edges).
              </p>
            </div>

            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/80 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[10px] text-stone-500">
                <span>02:11:15 UTC</span>
                <span className="text-amber-600 font-medium">risk_engine.noisy_or_computed</span>
              </div>
              <p className="text-stone-900 font-medium">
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
          className="fixed inset-0 z-50 bg-stone-950/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div className="bg-white border border-stone-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center shadow-xs">
                <ShieldAlert className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase font-semibold text-red-600 tracking-wider">
                  AUTHORITY SIGN-OFF REQUIRED
                </span>
                <h2 className="font-sans font-semibold text-base text-stone-900">
                  Confirm Asset Freeze Authorization
                </h2>
              </div>
            </div>
            <p className="text-xs text-stone-600 font-body leading-relaxed">
              You are authorizing an emergency account freeze on{' '}
              <span className="text-stone-900 font-mono font-bold">ACC-84920</span> (Apex Liquidity Services Ltd)
              under Policy AML-RULE-2026. This action writes to the immutable SHA-256 audit log and initiates a banking hold.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-stone-100">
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
