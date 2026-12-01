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
      <div className={`h-full flex flex-col bg-[#FFFCF6] overflow-hidden ${className}`}>
        {/* Header */}
        <div className="p-4 border-b border-[#DDD6C8] flex items-center justify-between bg-[#F7F3EA]/60">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center border border-[#DDD6C8] shadow-xs"
              style={{
                backgroundColor: `${token.color}15`,
                color: token.color,
              }}
            >
              <IconComponent className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] uppercase font-semibold tracking-wider text-[#6F7368]">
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
              <h2 className="font-sans font-semibold text-sm text-[#26362E] truncate max-w-[210px] tracking-tight">
                {selectedNode.label}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[#8C8A7F] hover:text-[#26362E] hover:bg-[#EEE8DC] transition-colors"
            aria-label="Close Inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs" data-lenis-prevent="true">
          {/* Entity ID Bar */}
          <div className="p-3 rounded-lg bg-[#F7F3EA] border border-[#DDD6C8] flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[9px] text-[#6F7368] uppercase tracking-widest font-semibold">
                  ENTITY ID
              </span>
              <p className="text-[#26362E] font-semibold break-all text-xs font-mono">{selectedNode.id}</p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(selectedNode.id)}
              className="p-1.5 rounded-md bg-[#FFFCF6] border border-[#DDD6C8] text-[#6F7368] hover:text-[#26362E] hover:border-[#C9D5C6] transition-colors ml-2 shadow-xs"
              title="Copy ID"
              aria-label="Copy entity ID"
            >
              {copiedId === selectedNode.id ? (
                <Check className="w-3.5 h-3.5 text-[#486B53]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Properties Grid */}
          <div className="space-y-2">
            <h3 className="text-[10px] uppercase font-semibold tracking-wider text-[#6F7368] flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#8C8A7F]" />
              Details
            </h3>
            <div className="rounded-lg border border-[#DDD6C8] bg-[#FFFCF6] divide-y divide-[#EEE8DC] shadow-xs overflow-hidden">
              {Object.entries(selectedNode.props || {}).length > 0 ? (
                Object.entries(selectedNode.props).map(([key, val]) => (
                  <div key={key} className="p-2.5 flex items-center justify-between gap-2 hover:bg-[#F7F3EA]/50 transition-colors">
                    <span className="text-[11px] text-[#6F7368] capitalize font-medium">
                      {key.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[#26362E] font-semibold text-right truncate max-w-[170px]">
                      {typeof val === 'number' && key.toLowerCase().includes('score')
                        ? `${(val * 100).toFixed(1)}%`
                        : typeof val === 'number' && key.toLowerCase().includes('amount')
                          ? `$${val.toLocaleString()}`
                          : String(val)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-4 text-[#8C8A7F] text-[11px] text-center">
                  No additional details available.
                </div>
              )}
            </div>
          </div>

          {/* Forensic Investigation Actions */}
          <div className="pt-2 border-t border-[#DDD6C8] space-y-2">
            <h3 className="text-[10px] uppercase font-semibold tracking-wider text-[#6F7368]">
              Explore this entity
            </h3>
            {onIsolateNode && (
              <Button
                variant="secondary"
                size="sm"
                className="w-full justify-start gap-2 font-mono text-xs"
                onClick={() => onIsolateNode(selectedNode.id)}
              >
                <Search className="w-3.5 h-3.5 text-[#6F7368]" />
                Focus on direct connections
              </Button>
            )}
            {onQueryNeighbors && (
              <Button
                variant="secondary"
                size="sm"
                className="w-full justify-start gap-2 font-mono text-xs"
                onClick={() => onQueryNeighbors(selectedNode.id)}
              >
                <Database className="w-3.5 h-3.5 text-[#55788A]" />
                Show nearby connections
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
      <div className={`h-full flex flex-col bg-[#FFFCF6] overflow-hidden ${className}`}>
        {/* Header */}
        <div className="p-4 border-b border-[#DDD6C8] flex items-center justify-between bg-[#F7F3EA]/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#E7EEF0] text-[#55788A] border border-[#CBDADD]/80 flex items-center justify-center shadow-xs">
              <ArrowRightLeft className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase font-semibold tracking-wider text-[#6F7368]">
                CONNECTION
              </span>
              <h2 className="font-sans font-semibold text-sm text-[#26362E]">
                {selectedEdge.type}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[#8C8A7F] hover:text-[#26362E] hover:bg-[#EEE8DC] transition-colors"
            aria-label="Close Inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs" data-lenis-prevent="true">
          {/* Laundering Cycle Alert */}
          {selectedEdge.isCycle && (
            <div className="p-3.5 rounded-lg bg-[#F3E4DA]/80 border border-[#E7C4B8] text-red-900 space-y-1 shadow-xs">
              <div className="flex items-center gap-2 font-semibold text-xs text-red-700">
                <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                <span>Part of a suspicious transfer loop</span>
              </div>
              <p className="text-[11px] text-red-700/90 leading-relaxed">
                This transfer is part of a route that returns to an earlier account.
              </p>
            </div>
          )}

          {/* Connection Vector */}
          <div className="p-3.5 rounded-lg bg-[#F7F3EA] border border-[#DDD6C8] space-y-2">
            <div className="flex items-center justify-between">
            <span className="text-[10px] text-[#6F7368] uppercase font-semibold">From</span>
              <span className="text-[#26362E] font-semibold">{selectedEdge.source}</span>
            </div>
            <div className="flex justify-center text-[#8C8A7F] py-0.5">
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center justify-between">
            <span className="text-[10px] text-[#6F7368] uppercase font-semibold">To</span>
              <span className="text-[#26362E] font-semibold">{selectedEdge.target}</span>
            </div>
          </div>

          {/* Edge Properties */}
          <div className="rounded-lg border border-[#DDD6C8] bg-[#FFFCF6] divide-y divide-[#EEE8DC] shadow-xs overflow-hidden">
            <div className="p-2.5 flex items-center justify-between">
              <span className="text-[11px] text-[#6F7368] font-medium">Relationship</span>
              <span className="text-[#26362E] font-semibold">{selectedEdge.type}</span>
            </div>
            {selectedEdge.amount !== undefined && (
              <div className="p-2.5 flex items-center justify-between">
                <span className="text-[11px] text-[#6F7368] font-medium">Transfer Amount</span>
                <span className="text-[#8B6428] font-semibold text-sm">
                  ${selectedEdge.amount.toLocaleString()}
                </span>
              </div>
            )}
            {selectedEdge.timestamp && (
              <div className="p-2.5 flex items-center justify-between">
                <span className="text-[11px] text-[#6F7368] font-medium">Observed Timestamp</span>
                <span className="text-[#486B53] font-medium">{selectedEdge.timestamp}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. Default Empty / Graph Overview
  return (
    <div className={`h-full flex flex-col bg-[#F7F3EA]/50 p-4 overflow-y-auto space-y-4 ${className}`} data-lenis-prevent="true">
      <div className="p-3.5 rounded-lg bg-[#FFFCF6] border border-[#DDD6C8] shadow-xs">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#486B53]" />
          <h2 className="font-sans font-semibold text-sm text-[#26362E] tracking-tight">Explore connections</h2>
          </div>
          <Badge variant="default" size="sm">
            Ready
          </Badge>
        </div>
        <p className="text-xs text-[#6F7368] mt-1 leading-relaxed">
          Select an account, device, or transfer in the map to see its details.
        </p>
      </div>

      {/* Summary Metrics */}
      {summaryStats && (
        <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
          <div className="p-3 rounded-lg bg-[#FFFCF6] border border-[#DDD6C8] shadow-xs">
            <span className="text-[9px] text-[#6F7368] uppercase font-semibold tracking-wider block">Entities</span>
            <span className="text-xl font-bold text-[#26362E] font-display">
              {summaryStats.totalNodes}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#FFFCF6] border border-[#DDD6C8] shadow-xs">
            <span className="text-[9px] text-[#6F7368] uppercase font-semibold tracking-wider block">Relationships</span>
            <span className="text-xl font-bold text-[#26362E] font-display">
              {summaryStats.totalEdges}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#F3E4DA]/70 border border-[#E7C4B8] shadow-xs">
            <span className="text-[9px] text-red-700 uppercase font-semibold tracking-wider block">Flagged</span>
            <span className="text-xl font-bold text-red-600 font-display">
              {summaryStats.suspiciousCount}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200/70 shadow-xs">
            <span className="text-[9px] text-[#6A4B20] uppercase font-semibold tracking-wider block">Transfer loops</span>
            <span className="text-xl font-bold text-[#9A6621] font-display">
              {summaryStats.cyclesCount}
            </span>
          </div>
        </div>
      )}

      {/* Forensic Legend */}
      <div className="p-3.5 rounded-lg bg-[#FFFCF6] border border-[#DDD6C8] shadow-xs space-y-2.5">
        <h3 className="text-[10px] font-semibold uppercase tracking-wider text-[#6F7368] flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-[#8C8A7F]" />
          Map key
        </h3>
        <div className="space-y-1 font-mono text-[11px]">
          {(['account', 'device', 'ip', 'phone', 'transaction'] as EntityType[]).map((type) => {
            const token = ENTITY_TOKENS[type];
            return (
              <div key={type} className="flex items-center justify-between text-[#486B53] p-1.5 rounded-md hover:bg-[#F7F3EA] transition-colors">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block border border-[#C9D5C6] shadow-2xs"
                    style={{ backgroundColor: token.color }}
                  />
                  <span className="font-medium text-[#26362E]">{token.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
