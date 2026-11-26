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
      <div className={`h-full flex flex-col bg-white overflow-hidden ${className}`}>
        {/* Header */}
        <div className="p-4 border-b border-stone-200/90 flex items-center justify-between bg-stone-50/60">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center border border-stone-200/80 shadow-xs"
              style={{
                backgroundColor: `${token.color}15`,
                color: token.color,
              }}
            >
              <IconComponent className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] uppercase font-semibold tracking-wider text-stone-500">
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
              <h2 className="font-sans font-semibold text-sm text-stone-900 truncate max-w-[210px] tracking-tight">
                {selectedNode.label}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors"
            aria-label="Close Inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs" data-lenis-prevent="true">
          {/* Entity ID Bar */}
          <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/80 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[9px] text-stone-500 uppercase tracking-widest font-semibold">
                FORENSIC NODE ID
              </span>
              <p className="text-stone-900 font-semibold break-all text-xs font-mono">{selectedNode.id}</p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(selectedNode.id)}
              className="p-1.5 rounded-md bg-white border border-stone-200 text-stone-600 hover:text-stone-900 hover:border-stone-300 transition-colors ml-2 shadow-xs"
              title="Copy ID"
              aria-label="Copy entity ID"
            >
              {copiedId === selectedNode.id ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Properties Grid */}
          <div className="space-y-2">
            <h3 className="text-[10px] uppercase font-semibold tracking-wider text-stone-500 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-stone-400" />
              Forensic Attributes &amp; Metadata
            </h3>
            <div className="rounded-lg border border-stone-200 bg-white divide-y divide-stone-100 shadow-xs overflow-hidden">
              {Object.entries(selectedNode.props || {}).length > 0 ? (
                Object.entries(selectedNode.props).map(([key, val]) => (
                  <div key={key} className="p-2.5 flex items-center justify-between gap-2 hover:bg-stone-50/50 transition-colors">
                    <span className="text-[11px] text-stone-500 capitalize font-medium">
                      {key.replace(/_/g, ' ')}
                    </span>
                    <span className="text-stone-900 font-semibold text-right truncate max-w-[170px]">
                      {typeof val === 'number' && key.toLowerCase().includes('score')
                        ? `${(val * 100).toFixed(1)}%`
                        : typeof val === 'number' && key.toLowerCase().includes('amount')
                          ? `$${val.toLocaleString()}`
                          : String(val)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-4 text-stone-400 text-[11px] text-center">
                  No additional metadata registered in graph engine
                </div>
              )}
            </div>
          </div>

          {/* Forensic Investigation Actions */}
          <div className="pt-2 border-t border-stone-200 space-y-2">
            <h3 className="text-[10px] uppercase font-semibold tracking-wider text-stone-500">
              TigerGraph GSQL Actions
            </h3>
            {onIsolateNode && (
              <Button
                variant="secondary"
                size="sm"
                className="w-full justify-start gap-2 font-mono text-xs"
                onClick={() => onIsolateNode(selectedNode.id)}
              >
                <Search className="w-3.5 h-3.5 text-stone-600" />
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
                <Database className="w-3.5 h-3.5 text-blue-600" />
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
      <div className={`h-full flex flex-col bg-white overflow-hidden ${className}`}>
        {/* Header */}
        <div className="p-4 border-b border-stone-200/90 flex items-center justify-between bg-stone-50/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 border border-blue-200/80 flex items-center justify-center shadow-xs">
              <ArrowRightLeft className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase font-semibold tracking-wider text-stone-500">
                TOPOLOGY EDGE LINK
              </span>
              <h2 className="font-sans font-semibold text-sm text-stone-900">
                {selectedEdge.type}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors"
            aria-label="Close Inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs" data-lenis-prevent="true">
          {/* Laundering Cycle Alert */}
          {selectedEdge.isCycle && (
            <div className="p-3.5 rounded-lg bg-red-50/70 border border-red-200 text-red-900 space-y-1 shadow-xs">
              <div className="flex items-center gap-2 font-semibold text-xs text-red-700">
                <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                <span>Critical Laundering Cycle Edge</span>
              </div>
              <p className="text-[11px] text-red-700/90 leading-relaxed">
                Part of a circular flow (A &rarr; B &rarr; C &rarr; A) detected by parameterized TigerGraph GSQL algorithm.
              </p>
            </div>
          )}

          {/* Connection Vector */}
          <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-stone-500 uppercase font-semibold">Source Node</span>
              <span className="text-stone-900 font-semibold">{selectedEdge.source}</span>
            </div>
            <div className="flex justify-center text-stone-400 py-0.5">
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-stone-500 uppercase font-semibold">Target Node</span>
              <span className="text-stone-900 font-semibold">{selectedEdge.target}</span>
            </div>
          </div>

          {/* Edge Properties */}
          <div className="rounded-lg border border-stone-200 bg-white divide-y divide-stone-100 shadow-xs overflow-hidden">
            <div className="p-2.5 flex items-center justify-between">
              <span className="text-[11px] text-stone-500 font-medium">Relationship</span>
              <span className="text-stone-900 font-semibold">{selectedEdge.type}</span>
            </div>
            {selectedEdge.amount !== undefined && (
              <div className="p-2.5 flex items-center justify-between">
                <span className="text-[11px] text-stone-500 font-medium">Transfer Amount</span>
                <span className="text-amber-700 font-semibold text-sm">
                  ${selectedEdge.amount.toLocaleString()}
                </span>
              </div>
            )}
            {selectedEdge.timestamp && (
              <div className="p-2.5 flex items-center justify-between">
                <span className="text-[11px] text-stone-500 font-medium">Observed Timestamp</span>
                <span className="text-stone-700 font-medium">{selectedEdge.timestamp}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. Default Empty / Graph Overview
  return (
    <div className={`h-full flex flex-col bg-stone-50/50 p-4 overflow-y-auto space-y-4 ${className}`} data-lenis-prevent="true">
      <div className="p-3.5 rounded-lg bg-white border border-stone-200/90 shadow-xs">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-stone-700" />
            <h2 className="font-sans font-semibold text-sm text-stone-900 tracking-tight">Graph Forensics</h2>
          </div>
          <Badge variant="default" size="sm">
            INSPECTOR READY
          </Badge>
        </div>
        <p className="text-xs text-stone-500 mt-1 leading-relaxed">
          Click any node or connection link in the canvas to inspect its forensic properties and GSQL query trace.
        </p>
      </div>

      {/* Summary Metrics */}
      {summaryStats && (
        <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
          <div className="p-3 rounded-lg bg-white border border-stone-200/80 shadow-xs">
            <span className="text-[9px] text-stone-500 uppercase font-semibold tracking-wider block">Active Entities</span>
            <span className="text-xl font-bold text-stone-900 font-display">
              {summaryStats.totalNodes}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-white border border-stone-200/80 shadow-xs">
            <span className="text-[9px] text-stone-500 uppercase font-semibold tracking-wider block">Relationships</span>
            <span className="text-xl font-bold text-stone-900 font-display">
              {summaryStats.totalEdges}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-red-50/60 border border-red-200/70 shadow-xs">
            <span className="text-[9px] text-red-700 uppercase font-semibold tracking-wider block">Suspicious Nodes</span>
            <span className="text-xl font-bold text-red-600 font-display">
              {summaryStats.suspiciousCount}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200/70 shadow-xs">
            <span className="text-[9px] text-amber-800 uppercase font-semibold tracking-wider block">Cycles Detected</span>
            <span className="text-xl font-bold text-amber-600 font-display">
              {summaryStats.cyclesCount}
            </span>
          </div>
        </div>
      )}

      {/* Forensic Legend */}
      <div className="p-3.5 rounded-lg bg-white border border-stone-200/90 shadow-xs space-y-2.5">
        <h3 className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-stone-400" />
          Entity Topology Schema
        </h3>
        <div className="space-y-1 font-mono text-[11px]">
          {(['account', 'device', 'ip', 'phone', 'transaction'] as EntityType[]).map((type) => {
            const token = ENTITY_TOKENS[type];
            return (
              <div key={type} className="flex items-center justify-between text-stone-700 p-1.5 rounded-md hover:bg-stone-50 transition-colors">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block border border-stone-300 shadow-2xs"
                    style={{ backgroundColor: token.color }}
                  />
                  <span className="font-medium text-stone-900">{token.label}</span>
                </div>
                <span className="text-[9px] text-stone-500 uppercase font-mono px-1.5 py-0.5 rounded bg-stone-100 border border-stone-200/70">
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
