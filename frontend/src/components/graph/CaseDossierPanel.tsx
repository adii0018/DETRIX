import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Scale,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { GraphNode, GraphEdge } from '@/schemas/graph';
import { Badge } from '@/components/ui/Badge';
import { EntityInspector } from './EntityInspector';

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
  const [activeTab, setActiveTab] = useState<'inspector' | 'risk'>('inspector');
  return (
    <div className={`h-full flex flex-col bg-[#FFFCF6] overflow-hidden ${className}`}>
      {/* Tab Navigation Header */}
      <div className="flex items-center border-b border-[#DDD6C8] bg-[#F7F3EA]/70 px-3 pt-2 gap-1.5 select-none">
        <button
          type="button"
          onClick={() => setActiveTab('inspector')}
          className={`flex items-center gap-2 px-3 py-2 text-xs font-mono font-medium rounded-t-lg border-t border-x transition-all cursor-pointer ${
            activeTab === 'inspector'
              ? 'border-[#DDD6C8] bg-[#FFFCF6] text-[#26362E] shadow-xs'
              : 'border-transparent text-[#6F7368] hover:text-[#26362E]'
          }`}
          aria-selected={activeTab === 'inspector'}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Details</span>
          {(selectedNode || selectedEdge) && (
            <span className="w-1.5 h-1.5 rounded-full bg-orange-600 animate-pulse" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('risk')}
          className={`flex items-center gap-2 px-3 py-2 text-xs font-mono font-medium rounded-t-lg border-t border-x transition-all cursor-pointer ${
            activeTab === 'risk'
              ? 'border-[#DDD6C8] bg-[#FFFCF6] text-[#26362E] shadow-xs'
              : 'border-transparent text-[#6F7368] hover:text-[#26362E]'
          }`}
          aria-selected={activeTab === 'risk'}
        >
          <Scale className="w-3.5 h-3.5 text-ochre" />
          <span>Risk review</span>
          <span className="px-1.5 py-0.2 rounded bg-[#F3E4DA] text-[#A43F32] text-[9px] font-mono font-bold">88.4%</span>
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
            <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#DDD6C8] shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#6F7368] uppercase font-semibold tracking-wider">
                  Risk score
                </span>
                <Badge variant="risk">High</Badge>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-red-600 font-display tracking-tight">
                  88.4%
                </span>
                <span className="text-xs text-[#6F7368] font-mono">Review recommended</span>
              </div>
              <p className="text-[11px] text-[#6F7368] leading-relaxed font-body">
                This score is based on the related activity below. Review each item before deciding what to do.
              </p>
            </div>

            {/* Correlated Evidence Breakdown */}
            <div className="space-y-2">
              <span className="text-[10px] text-[#6F7368] uppercase tracking-wider font-semibold block">
                Supporting activity
              </span>

              {/* Evidence 1 */}
              <div className="p-3 rounded-xl bg-[#FFFCF6] border border-[#DDD6C8] shadow-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#26362E] font-semibold">Funds moved between connected accounts</span>
                  <span className="text-red-600 font-bold">+42%</span>
                </div>
                <p className="text-[11px] text-[#6F7368] font-body">
                  Apex &rarr; Vortex &rarr; Krona &rarr; Apex ($450K cycle within 48 mins).
                </p>
              </div>

              {/* Evidence 2 */}
              <div className="p-3 rounded-xl bg-[#FFFCF6] border border-[#DDD6C8] shadow-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#26362E] font-semibold">Same device used across accounts</span>
                  <span className="text-[#9A6621] font-bold">+24%</span>
                </div>
                <p className="text-[11px] text-[#6F7368] font-body">
                  Device DEV-f3a9 logged onto Apex and Vortex simultaneously.
                </p>
              </div>

              {/* Evidence 3 */}
              <div className="p-3 rounded-xl bg-[#FFFCF6] border border-[#DDD6C8] shadow-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#26362E] font-semibold">Connection routed through a proxy</span>
                  <span className="text-[#9A6621] font-bold">+11%</span>
                </div>
                <p className="text-[11px] text-[#6F7368] font-body">
                  Autonomous System AS13335 proxy node 198.51.100.44.
                </p>
              </div>
            </div>

            {/* Recommendation & Human Freeze Trigger */}
            <div className="p-4 rounded-xl bg-[#F3E4DA]/70 border border-[#E7C4B8] shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-red-800 uppercase font-semibold tracking-wider">
                  Suggested next step
                </span>
                <Badge variant="critical">Needs approval</Badge>
              </div>
              <p className="text-[11px] text-red-700 leading-relaxed font-body">
                An account restriction requires approval from an authorized reviewer.
              </p>
              <Link to="/app/decisions" className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#26362E] px-3 py-2 text-xs font-semibold text-[#FFFCF6] hover:bg-[#486B53] transition-colors">
                Review recommendation <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
