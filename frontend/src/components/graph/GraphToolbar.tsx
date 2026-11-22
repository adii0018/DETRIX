import React from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Download,
  Search,
  Layers,
  CircleDot,
  Smartphone,
  Globe,
  PhoneCall,
  ArrowRightLeft,
  X,
} from 'lucide-react';
import { EntityType, ENTITY_TOKENS } from '@/styles/tokens';
import { Button } from '@/components/ui/Button';

export interface GraphToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedFilterTypes: EntityType[];
  onToggleFilterType: (type: EntityType) => void;
  highlightCyclesOnly: boolean;
  onToggleHighlightCycles: () => void;
  layoutName: 'concentric' | 'cose' | 'circle' | 'breadthfirst' | 'grid';
  onLayoutChange: (layout: 'concentric' | 'cose' | 'circle' | 'breadthfirst' | 'grid') => void;
  onFit: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onExportPng: () => void;
  className?: string;
}

const FILTER_TYPES_CONFIG: { type: EntityType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { type: 'account', label: 'Accounts', icon: CircleDot },
  { type: 'device', label: 'Devices', icon: Smartphone },
  { type: 'ip', label: 'IPs', icon: Globe },
  { type: 'phone', label: 'Phones', icon: PhoneCall },
  { type: 'transaction', label: 'Transfers', icon: ArrowRightLeft },
];

export const GraphToolbar: React.FC<GraphToolbarProps> = ({
  searchQuery,
  onSearchChange,
  selectedFilterTypes,
  onToggleFilterType,
  highlightCyclesOnly,
  onToggleHighlightCycles,
  layoutName,
  onLayoutChange,
  onFit,
  onZoomIn,
  onZoomOut,
  onReset,
  onExportPng,
  className = '',
}) => {
  return (
    <div
      className={`p-2.5 bg-surface/90 backdrop-blur-md border-b border-border-dark flex flex-wrap items-center justify-between gap-2 select-none z-10 ${className}`}
    >
      {/* Search & Entity Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search Input */}
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-text-muted absolute left-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Node / Entity ID..."
            className="w-44 sm:w-52 h-8 pl-8 pr-7 bg-deep-space border border-border-dark rounded-md text-xs font-mono text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan transition-colors"
            aria-label="Search graph entities"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2 text-text-muted hover:text-text-main p-0.5"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Entity Type Filter Chips */}
        <div className="flex items-center gap-1 overflow-x-auto py-0.5">
          {FILTER_TYPES_CONFIG.map(({ type, label, icon: Icon }) => {
            const isSelected = selectedFilterTypes.length === 0 || selectedFilterTypes.includes(type);
            const token = ENTITY_TOKENS[type];

            return (
              <button
                key={type}
                type="button"
                onClick={() => onToggleFilterType(type)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-mono transition-all border ${
                  isSelected
                    ? 'bg-surface-light border-border-dark text-text-main shadow-xs'
                    : 'bg-transparent border-transparent text-text-muted/50 hover:text-text-muted'
                }`}
                style={{
                  borderColor: isSelected ? `${token.color}60` : 'transparent',
                }}
                aria-pressed={isSelected}
                aria-label={`Toggle ${label} filter`}
              >
                <span
                  className="w-2 h-2 rounded-full inline-block"
                  style={{ backgroundColor: token.color, opacity: isSelected ? 1 : 0.3 }}
                />
                <Icon className="w-3 h-3" />
                <span className="hidden md:inline">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Cycle Toggle Button */}
        <button
          type="button"
          onClick={onToggleHighlightCycles}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono border transition-all ${
            highlightCyclesOnly
              ? 'bg-red-950/60 border-critical-red text-critical-red shadow-[0_0_12px_rgba(239,68,68,0.3)]'
              : 'bg-surface-light/60 border-border-dark text-text-muted hover:text-text-main'
          }`}
          aria-pressed={highlightCyclesOnly}
          aria-label="Toggle laundering cycles filter"
        >
          <Layers className={`w-3.5 h-3.5 ${highlightCyclesOnly ? 'text-critical-red' : ''}`} />
          <span>Cycles Only</span>
        </button>
      </div>

      {/* Layout Selector & Viewport Controls */}
      <div className="flex items-center gap-1.5">
        {/* Layout Selector Dropdown */}
        <div className="flex items-center">
          <label htmlFor="graph-layout-select" className="sr-only">
            Select Layout
          </label>
          <select
            id="graph-layout-select"
            value={layoutName}
            onChange={(e) =>
              onLayoutChange(
                e.target.value as 'concentric' | 'cose' | 'circle' | 'breadthfirst' | 'grid'
              )
            }
            className="h-8 px-2 bg-deep-space border border-border-dark rounded-md text-xs font-mono text-text-main focus:outline-none focus:border-neon-cyan cursor-pointer"
          >
            <option value="concentric">Concentric Rings</option>
            <option value="cose">Force-Directed (Cose)</option>
            <option value="circle">Circular</option>
            <option value="breadthfirst">Flow (Breadthfirst)</option>
            <option value="grid">Grid Array</option>
          </select>
        </div>

        <div className="h-4 w-px bg-border-dark mx-0.5 hidden sm:block" />

        {/* Viewport Action Buttons */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onZoomIn}
            title="Zoom In"
            aria-label="Zoom In"
            className="h-8 w-8 p-0"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onZoomOut}
            title="Zoom Out"
            aria-label="Zoom Out"
            className="h-8 w-8 p-0"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onFit}
            title="Fit to Screen"
            aria-label="Fit to Screen"
            className="h-8 w-8 p-0"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            title="Reset View"
            aria-label="Reset View"
            className="h-8 w-8 p-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onExportPng}
            title="Export PNG High-Res"
            aria-label="Export Graph as PNG"
            className="h-8 w-8 p-0 text-neon-cyan hover:bg-neon-cyan/10"
          >
            <Download className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
