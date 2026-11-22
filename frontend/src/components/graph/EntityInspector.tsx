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
      <div className={`h-full flex flex-col bg-surface overflow-hidden ${className}`}>
        {/* Header */}
        <div className="p-4 border-b border-border-dark flex items-center justify-between bg-surface-light/40">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center border"
              style={{
                borderColor: `${token.color}60`,
                backgroundColor: `${token.color}15`,
                color: token.color,
              }}
            >
              <IconComponent className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-text-muted">
                  {token.label}
                </span>
                {selectedNode.riskState === 'suspicious' && (
                  <Badge variant="risk" size="sm">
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
              <h2 className="font-display font-semibold text-sm text-text-main truncate max-w-[200px]">
                {selectedNode.label}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-text-muted hover:text-text-main hover:bg-surface-light transition-colors"
            aria-label="Close Inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 font-mono text-xs">
          {/* Entity ID Bar */}
          <div className="p-2.5 rounded-lg bg-deep-space border border-border-dark flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] text-text-muted uppercase">Entity Identifier</span>
              <p className="text-text-main font-semibold break-all">{selectedNode.id}</p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(selectedNode.id)}
              className="p-1.5 rounded hover:bg-surface text-text-muted hover:text-neon-cyan transition-colors ml-2"
              title="Copy ID"
              aria-label="Copy entity ID"
            >
              {copiedId === selectedNode.id ? (
                <Check className="w-3.5 h-3.5 text-success-green" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Properties Grid */}
          <div>
            <h3 className="text-[11px] uppercase font-bold text-text-muted mb-2 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-neon-cyan" />
              Forensic Attributes
            </h3>
            <div className="rounded-lg border border-border-dark bg-deep-space divide-y divide-border-dark">
              {Object.entries(selectedNode.props || {}).length > 0 ? (
                Object.entries(selectedNode.props).map(([key, val]) => (
                  <div key={key} className="p-2.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-text-muted capitalize">
                      {key.replace(/_/g, ' ')}
                    </span>
                    <span className="text-text-main font-semibold text-right truncate max-w-[170px]">
                      {typeof val === 'number' && key.toLowerCase().includes('score')
                        ? `${(val * 100).toFixed(1)}%`
                        : typeof val === 'number' && key.toLowerCase().includes('amount')
                          ? `$${val.toLocaleString()}`
                          : String(val)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-3 text-text-muted text-[11px] text-center">
                  No additional metadata registered
                </div>
              )}
            </div>
          </div>

          {/* Forensic Investigation Actions */}
          <div className="pt-2 border-t border-border-dark space-y-2">
            <h3 className="text-[11px] uppercase font-bold text-text-muted mb-2">
              Investigator Actions
            </h3>
            {onIsolateNode && (
              <Button
                variant="secondary"
                size="sm"
                className="w-full justify-start gap-2 font-mono text-xs"
                onClick={() => onIsolateNode(selectedNode.id)}
              >
                <Search className="w-3.5 h-3.5 text-neon-cyan" />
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
                <Database className="w-3.5 h-3.5 text-electric-violet" />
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
      <div className={`h-full flex flex-col bg-surface overflow-hidden ${className}`}>
        {/* Header */}
        <div className="p-4 border-b border-border-dark flex items-center justify-between bg-surface-light/40">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-neon-cyan" />
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-text-muted">
                Edge Link
              </span>
              <h2 className="font-display font-semibold text-sm text-text-main">
                {selectedEdge.type}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-text-muted hover:text-text-main hover:bg-surface-light transition-colors"
            aria-label="Close Inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs">
          {/* Laundering Cycle Alert */}
          {selectedEdge.isCycle && (
            <div className="p-3 rounded-lg bg-red-950/50 border border-critical-red/60 text-critical-red space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-xs">
                <ShieldAlert className="w-4 h-4" />
                <span>Critical Laundering Cycle Edge</span>
              </div>
              <p className="text-[11px] text-text-muted">
                Part of a circular fund flow (A &rarr; B &rarr; C &rarr; A) designed to obscure ultimate beneficial ownership.
              </p>
            </div>
          )}

          {/* Source -> Target Connection */}
          <div className="p-3 rounded-lg bg-deep-space border border-border-dark space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-text-muted uppercase">Source</span>
              <span className="text-neon-cyan font-bold">{selectedEdge.source}</span>
            </div>
            <div className="flex justify-center text-text-muted py-0.5">
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-text-muted uppercase">Target</span>
              <span className="text-electric-violet font-bold">{selectedEdge.target}</span>
            </div>
          </div>

          {/* Properties */}
          <div className="rounded-lg border border-border-dark bg-deep-space divide-y divide-border-dark">
            <div className="p-2.5 flex items-center justify-between">
              <span className="text-[11px] text-text-muted">Link Type</span>
              <span className="text-text-main font-semibold">{selectedEdge.type}</span>
            </div>
            {selectedEdge.amount !== undefined && (
              <div className="p-2.5 flex items-center justify-between">
                <span className="text-[11px] text-text-muted">Transfer Amount</span>
                <span className="text-warning-amber font-semibold">
                  ${selectedEdge.amount.toLocaleString()}
                </span>
              </div>
            )}
            {selectedEdge.timestamp && (
              <div className="p-2.5 flex items-center justify-between">
                <span className="text-[11px] text-text-muted">Observed Time</span>
                <span className="text-text-main">{selectedEdge.timestamp}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. Default Empty / Graph Overview
  return (
    <div className={`h-full flex flex-col bg-surface p-4 overflow-y-auto space-y-5 ${className}`}>
      <div>
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-display font-semibold text-sm text-text-main">Graph Forensics</h2>
          <Badge variant="default" size="sm">
            INSPECTOR
          </Badge>
        </div>
        <p className="text-xs text-text-muted">
          Select any node or link in the Cytoscape canvas to inspect properties, incident links, and
          forensic telemetry.
        </p>
      </div>

      {/* Summary Metrics */}
      {summaryStats && (
        <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
          <div className="p-3 rounded-lg bg-deep-space border border-border-dark">
            <span className="text-[10px] text-text-muted uppercase block">Active Entities</span>
            <span className="text-xl font-bold text-text-main font-display">
              {summaryStats.totalNodes}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-deep-space border border-border-dark">
            <span className="text-[10px] text-text-muted uppercase block">Relationships</span>
            <span className="text-xl font-bold text-text-main font-display">
              {summaryStats.totalEdges}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-deep-space border border-border-dark">
            <span className="text-[10px] text-text-muted uppercase block">Suspicious Nodes</span>
            <span className="text-xl font-bold text-critical-red font-display">
              {summaryStats.suspiciousCount}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-deep-space border border-border-dark">
            <span className="text-[10px] text-text-muted uppercase block">Cycles Detected</span>
            <span className="text-xl font-bold text-warning-amber font-display">
              {summaryStats.cyclesCount}
            </span>
          </div>
        </div>
      )}

      {/* Forensic Legend */}
      <div className="p-3 rounded-lg bg-deep-space border border-border-dark space-y-2.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
          Design Token Topology
        </h3>
        <div className="space-y-1.5 font-mono text-[11px]">
          {(['account', 'device', 'ip', 'phone', 'transaction'] as EntityType[]).map((type) => {
            const token = ENTITY_TOKENS[type];
            return (
              <div key={type} className="flex items-center justify-between text-text-muted">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: token.color }}
                  />
                  <span>{token.label}</span>
                </div>
                <span className="text-[10px] text-text-muted/60 lowercase">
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
