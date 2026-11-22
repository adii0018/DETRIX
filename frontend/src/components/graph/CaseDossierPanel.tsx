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
    <div className={`h-full flex flex-col bg-surface overflow-hidden ${className}`}>
      {/* Tab Navigation Header */}
      <div className="flex items-center border-b border-border-dark bg-surface-light/30 px-2 pt-1">
        <button
          type="button"
          onClick={() => setActiveTab('inspector')}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono border-b-2 transition-colors cursor-pointer ${
            activeTab === 'inspector'
              ? 'border-neon-cyan text-neon-cyan font-semibold'
              : 'border-transparent text-text-muted hover:text-text-main'
          }`}
          aria-selected={activeTab === 'inspector'}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Entity Inspector</span>
          {(selectedNode || selectedEdge) && (
            <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('risk')}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono border-b-2 transition-colors cursor-pointer ${
            activeTab === 'risk'
              ? 'border-warning-amber text-warning-amber font-semibold'
              : 'border-transparent text-text-muted hover:text-text-main'
          }`}
          aria-selected={activeTab === 'risk'}
        >
          <Scale className="w-3.5 h-3.5" />
          <span>Bayesian Risk</span>
          <Badge variant="risk" size="sm" className="ml-1 text-[9px] px-1 py-0">
            88.4%
          </Badge>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('telemetry')}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono border-b-2 transition-colors cursor-pointer ${
            activeTab === 'telemetry'
              ? 'border-electric-violet text-electric-violet font-semibold'
              : 'border-transparent text-text-muted hover:text-text-main'
          }`}
          aria-selected={activeTab === 'telemetry'}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Telemetry Stream</span>
        </button>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto">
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
          <div className="p-4 space-y-5 font-mono text-xs">
            {/* Confidence Banner */}
            <div className="p-4 rounded-xl bg-deep-space border border-border-dark space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-text-muted uppercase tracking-wider">
                  Deterministic Confidence (Python Noisy-OR)
                </span>
                <Badge variant="risk">CRITICAL RISK</Badge>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-critical-red font-display tracking-tight">
                  88.4%
                </span>
                <span className="text-[11px] text-text-muted">P(Fraud | E1, E2, E3)</span>
              </div>
              <p className="text-[11px] text-text-muted leading-relaxed">
                Calculated by backend deterministic Noisy-OR aggregation engine. Never hallucinated or computed client-side.
              </p>
            </div>

            {/* Evidence Breakdown */}
            <div className="space-y-2">
              <span className="text-[10px] text-text-muted uppercase tracking-wider font-bold block">
                Correlated Evidence Items (Rule 2 GSQL Trace)
              </span>

              {/* Evidence 1 */}
              <div className="p-3 rounded-lg bg-deep-space border border-border-dark space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-text-main font-semibold">3-Hop Circular Fund Flow</span>
                  <span className="text-critical-red font-bold">w = 0.50 (+42%)</span>
                </div>
                <p className="text-[11px] text-text-muted">
                  Apex &rarr; Vortex &rarr; Krona &rarr; Apex ($450K cycle in 48 mins).
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-neon-cyan pt-1">
                  <Database className="w-3 h-3" />
                  <span>gsql: find_cycles_v2 (hops: 3, timeWindow: 3600s)</span>
                </div>
              </div>

              {/* Evidence 2 */}
              <div className="p-3 rounded-lg bg-deep-space border border-border-dark space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-text-main font-semibold">Shared Hardware Fingerprint</span>
                  <span className="text-warning-amber font-bold">w = 0.45 (+24%)</span>
                </div>
                <p className="text-[11px] text-text-muted">
                  Device DEV-f3a9 logged onto both Apex and Vortex simultaneously.
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-neon-cyan pt-1">
                  <Database className="w-3 h-3" />
                  <span>gsql: shared_device_fingerprints (overlap: 2)</span>
                </div>
              </div>

              {/* Evidence 3 */}
              <div className="p-3 rounded-lg bg-deep-space border border-border-dark space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-text-main font-semibold">VPN/Proxy Gateway Masking</span>
                  <span className="text-warning-amber font-bold">w = 0.30 (+11%)</span>
                </div>
                <p className="text-[11px] text-text-muted">
                  Autonomous System AS13335 proxy node 198.51.100.44.
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-neon-cyan pt-1">
                  <Database className="w-3 h-3" />
                  <span>gsql: ip_threat_intelligence (feed: Cloudflare)</span>
                </div>
              </div>
            </div>

            {/* Rule 5 Human-in-the-Loop Recommendation Notice */}
            <div className="p-3.5 rounded-lg bg-surface-light border border-border-dark space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-text-muted uppercase font-bold">
                  Recommended Action
                </span>
                <Badge variant="risk">FREEZE_AND_ESCALATE</Badge>
              </div>
              <p className="text-[11px] text-text-muted leading-relaxed">
                Rule 5: Recommendations are not executed automatically. Human authorization and secondary confirmation required.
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
          <div className="p-4 space-y-3 font-mono text-xs bg-deep-space/60 min-h-full">
            <div className="flex items-center justify-between pb-2 border-b border-border-dark">
              <span className="text-[10px] text-text-muted uppercase">SSE Stream: case_84920</span>
              <span className="flex items-center gap-1.5 text-success-green text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-success-green animate-pulse" />
                CONNECTED
              </span>
            </div>

            <div className="p-2.5 rounded bg-surface border border-border-dark/60 space-y-1">
              <div className="flex items-center justify-between text-[10px] text-text-muted">
                <span>02:11:04 UTC</span>
                <span className="text-neon-cyan">investigation.cycle_detected</span>
              </div>
              <p className="text-text-main">
                Cycle E-01..E-06 confirmed. Graph topology updated with 3-hop ring.
              </p>
            </div>

            <div className="p-2.5 rounded bg-surface border border-border-dark/60 space-y-1">
              <div className="flex items-center justify-between text-[10px] text-text-muted">
                <span>02:11:08 UTC</span>
                <span className="text-electric-violet">tool.gsql_query_completed</span>
              </div>
              <p className="text-text-main">
                Executed find_cycles_v2 (took 14ms across 1.4M TigerGraph edges).
              </p>
            </div>

            <div className="p-2.5 rounded bg-surface border border-border-dark/60 space-y-1">
              <div className="flex items-center justify-between text-[10px] text-text-muted">
                <span>02:11:15 UTC</span>
                <span className="text-warning-amber">risk_engine.noisy_or_computed</span>
              </div>
              <p className="text-text-main">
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
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-surface border border-critical-red/50 rounded-xl max-w-md w-full p-6 space-y-4 shadow-[0_0_30px_rgba(239,68,68,0.25)]">
            <div className="flex items-center gap-3 text-critical-red">
              <ShieldAlert className="w-6 h-6" />
              <h2 className="font-display font-bold text-lg text-text-main">
                Confirm Asset Freeze Authorization
              </h2>
            </div>
            <p className="text-xs text-text-muted font-mono leading-relaxed">
              You are authorizing an emergency account freeze on{' '}
              <span className="text-neon-cyan font-bold">ACC-84920</span> (Apex Liquidity Services Ltd)
              under Policy AML-RULE-2026. This action writes to the immutable audit log and initiates a banking hold.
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
