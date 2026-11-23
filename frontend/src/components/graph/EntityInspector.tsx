import React, { useState } from 'react';
import {
  ShieldAlert,
  Info,
  X,
  Copy,
  Check,
  ArrowRight,
  CircleDot,
  Smartphone,
  Globe,
  PhoneCall,
  ArrowRightLeft,
  Search,
  Database,
  Cpu,
  Layers,
} from 'lucide-react';
import { GraphNode, GraphEdge } from '@/schemas/graph';
import { EntityType, ENTITY_TOKENS } from '@/styles/tokens';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export interface EntityInspectorProps {
  selectedNode: GraphNode | null;
  selectedEdge: GraphEdge | null;
  onClose: () => void;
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

const ENTITY_ICONS: Record<EntityType, React.ComponentType<{ className?: string }>> = {
  account: CircleDot,
  device: Smartphone,
  ip: Globe,
  phone: PhoneCall,
  transaction: ArrowRightLeft,
};

export const EntityInspector: React.FC<EntityInspectorProps> = ({
  selectedNode,
  selectedEdge,
  onClose,
  onIsolateNode,
  onQueryNeighbors,
  summaryStats,
  className = '',
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // 1. Node Selected View
  if (selectedNode) {
    const IconComponent = ENTITY_ICONS[selectedNode.type] || CircleDot;
    const token = ENTITY_TOKENS[selectedNode.type] || ENTITY_TOKENS.account;

    return (
      <div className={`h-full flex flex-col bg-[#FAF7F0] overflow-hidden ${className}`}>
        {/* Header */}
        <div className="p-4 border-b-1.5 border-[#121110] flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110]"
              style={{
                backgroundColor: `${token.color}20`,
                color: token.color,
              }}
            >
              <IconComponent className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-text-muted">
                  {token.label}
                </span>
                {selectedNode.riskState === 'suspicious' && (
                  <Badge variant="risk" size="sm" dot>
                    SUSPICIOUS
                  </Badge>
                )}
                {selectedNode.riskState === 'cleared' && (
                  <Badge variant="cleared" size="sm">
                    CLEARED
                  </Badge>
                )}
                {selectedNode.riskState === 'none' && (
                  <Badge variant="default" size="sm">
                    NORMAL
                  </Badge>
                )}
              </div>
              <h2 className="font-display font-black text-base text-[#121110] truncate max-w-[200px]">
                {selectedNode.label}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-main hover:bg-[#E7E2D5] border border-transparent hover:border-[#121110] transition-colors"
            aria-label="Close Inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs" data-lenis-prevent="true">
          {/* Entity ID Bar */}
          <div className="p-3 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[9px] text-text-muted uppercase tracking-widest font-bold">
                FORENSIC NODE ID
              </span>
              <p className="text-[#121110] font-black break-all text-xs">{selectedNode.id}</p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(selectedNode.id)}
              className="p-1.5 rounded-lg bg-[#FAF7F0] border border-[#121110] hover:bg-[#FF4A1C] hover:text-white transition-colors ml-2 shadow-[1px_1px_0px_#121110]"
              title="Copy ID"
              aria-label="Copy entity ID"
            >
              {copiedId === selectedNode.id ? (
                <Check className="w-3.5 h-3.5 text-[#16A34A]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Properties Grid */}
          <div className="space-y-2">
            <h3 className="text-[10px] uppercase font-bold tracking-wider text-text-muted flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#FF4A1C]" />
              Forensic Attributes &amp; Metadata
            </h3>
            <div className="rounded-xl border-1.5 border-[#121110] bg-white divide-y-1.5 divide-[#121110]/15 shadow-[2px_2px_0px_#121110] overflow-hidden">
              {Object.entries(selectedNode.props || {}).length > 0 ? (
                Object.entries(selectedNode.props).map(([key, val]) => (
                  <div key={key} className="p-2.5 flex items-center justify-between gap-2 hover:bg-[#FAF7F0] transition-colors">
                    <span className="text-[11px] text-text-muted capitalize font-bold">
                      {key.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[#121110] font-black text-right truncate max-w-[170px]">
                      {typeof val === 'number' && key.toLowerCase().includes('score')
                        ? `${(val * 100).toFixed(1)}%`
                        : typeof val === 'number' && key.toLowerCase().includes('amount')
                          ? `$${val.toLocaleString()}`
                          : String(val)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-4 text-text-muted text-[11px] text-center">
                  No additional metadata registered in graph engine
                </div>
              )}
            </div>
          </div>

          {/* Forensic Investigation Actions */}
          <div className="pt-2 border-t-1.5 border-[#121110]/30 space-y-2">
            <h3 className="text-[10px] uppercase font-bold tracking-wider text-text-muted">
              TigerGraph GSQL Actions
            </h3>
            {onIsolateNode && (
              <Button
                variant="secondary"
                size="sm"
                className="w-full justify-start gap-2 font-mono text-xs"
                onClick={() => onIsolateNode(selectedNode.id)}
              >
                <Search className="w-3.5 h-3.5 text-[#FF4A1C]" />
                Isolate 1-Hop Neighborhood
              </Button>
            )}
            {onQueryNeighbors && (
              <Button
                variant="secondary"
                size="sm"
                className="w-full justify-start gap-2 font-mono text-xs"
                onClick={() => onQueryNeighbors(selectedNode.id)}
              >
                <Database className="w-3.5 h-3.5 text-[#2A3CFF]" />
                Execute GSQL 2-Hop Trace
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 2. Edge Selected View
  if (selectedEdge) {
    return (
      <div className={`h-full flex flex-col bg-[#FAF7F0] overflow-hidden ${className}`}>
        {/* Header */}
        <div className="p-4 border-b-1.5 border-[#121110] flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2A3CFF]/15 text-[#2A3CFF] border-1.5 border-[#121110] flex items-center justify-center shadow-[2px_2px_0px_#121110]">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase font-bold tracking-wider text-text-muted">
                TOPOLOGY EDGE LINK
              </span>
              <h2 className="font-display font-black text-base text-[#121110]">
                {selectedEdge.type}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-main hover:bg-[#E7E2D5] border border-transparent hover:border-[#121110] transition-colors"
            aria-label="Close Inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs" data-lenis-prevent="true">
          {/* Laundering Cycle Alert */}
          {selectedEdge.isCycle && (
            <div className="p-3.5 rounded-xl bg-[#FEF2F2] border-1.5 border-[#DC2626] text-[#991B1B] space-y-1 shadow-[3px_3px_0px_#DC2626]">
              <div className="flex items-center gap-2 font-black text-xs">
                <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
                <span>Critical Laundering Cycle Edge</span>
              </div>
              <p className="text-[11px] text-[#7F1D1D] leading-relaxed">
                Part of a circular flow (A &rarr; B &rarr; C &rarr; A) detected by parameterized TigerGraph GSQL algorithm.
              </p>
            </div>
          )}

          {/* Connection Vector */}
          <div className="p-3.5 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-text-muted uppercase font-bold">Source Node</span>
              <span className="text-[#FF4A1C] font-black">{selectedEdge.source}</span>
            </div>
            <div className="flex justify-center text-text-muted py-0.5">
              <ArrowRight className="w-4 h-4 text-[#121110]" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-text-muted uppercase font-bold">Target Node</span>
              <span className="text-[#2A3CFF] font-black">{selectedEdge.target}</span>
            </div>
          </div>

          {/* Edge Properties */}
          <div className="rounded-xl border-1.5 border-[#121110] bg-white divide-y-1.5 divide-[#121110]/15 shadow-[2px_2px_0px_#121110] overflow-hidden">
            <div className="p-2.5 flex items-center justify-between">
              <span className="text-[11px] text-text-muted font-bold">Relationship</span>
              <span className="text-[#121110] font-black">{selectedEdge.type}</span>
            </div>
            {selectedEdge.amount !== undefined && (
              <div className="p-2.5 flex items-center justify-between">
                <span className="text-[11px] text-text-muted font-bold">Transfer Amount</span>
                <span className="text-[#D97706] font-black text-sm">
                  ${selectedEdge.amount.toLocaleString()}
                </span>
              </div>
            )}
            {selectedEdge.timestamp && (
              <div className="p-2.5 flex items-center justify-between">
                <span className="text-[11px] text-text-muted font-bold">Observed Timestamp</span>
                <span className="text-[#121110] font-bold">{selectedEdge.timestamp}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. Default Empty / Graph Overview
  return (
    <div className={`h-full flex flex-col bg-[#FAF7F0] p-4 overflow-y-auto space-y-4 ${className}`} data-lenis-prevent="true">
      <div className="p-3.5 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110]">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#FF4A1C]" />
            <h2 className="font-display font-black text-sm text-[#121110]">Graph Forensics</h2>
          </div>
          <Badge variant="default" size="sm">
            INSPECTOR READY
          </Badge>
        </div>
        <p className="text-xs text-text-muted mt-1 leading-relaxed">
          Click any node or connection link in the canvas to inspect its forensic properties and GSQL query trace.
        </p>
      </div>

      {/* Summary Metrics */}
      {summaryStats && (
        <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
          <div className="p-3 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110]">
            <span className="text-[9px] text-text-muted uppercase font-bold tracking-wider block">Active Entities</span>
            <span className="text-xl font-black text-[#121110] font-display">
              {summaryStats.totalNodes}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110]">
            <span className="text-[9px] text-text-muted uppercase font-bold tracking-wider block">Relationships</span>
            <span className="text-xl font-black text-[#121110] font-display">
              {summaryStats.totalEdges}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-[#FEF2F2] border-1.5 border-[#DC2626] shadow-[2px_2px_0px_#DC2626]">
            <span className="text-[9px] text-[#991B1B] uppercase font-bold tracking-wider block">Suspicious Nodes</span>
            <span className="text-xl font-black text-[#DC2626] font-display">
              {summaryStats.suspiciousCount}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-[#FFFBEB] border-1.5 border-[#D97706] shadow-[2px_2px_0px_#D97706]">
            <span className="text-[9px] text-[#92400E] uppercase font-bold tracking-wider block">Cycles Detected</span>
            <span className="text-xl font-black text-[#D97706] font-display">
              {summaryStats.cyclesCount}
            </span>
          </div>
        </div>
      )}

      {/* Forensic Legend */}
      <div className="p-3.5 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-2.5">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-[#2A3CFF]" />
          Entity Topology Schema
        </h3>
        <div className="space-y-1.5 font-mono text-[11px]">
          {(['account', 'device', 'ip', 'phone', 'transaction'] as EntityType[]).map((type) => {
            const token = ENTITY_TOKENS[type];
            return (
              <div key={type} className="flex items-center justify-between text-text-main p-1 rounded hover:bg-[#FAF7F0]">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block border border-[#121110]/30 shadow-xs"
                    style={{ backgroundColor: token.color }}
                  />
                  <span className="font-bold">{token.label}</span>
                </div>
                <span className="text-[9px] text-text-muted uppercase font-mono px-1.5 py-0.5 rounded bg-[#FAF7F0] border border-[#121110]/20">
                  {token.cytoscapeShape}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
