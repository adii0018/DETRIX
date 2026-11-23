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
  SlidersHorizontal,
} from 'lucide-react';
import { EntityType, ENTITY_TOKENS } from '@/styles/tokens';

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
      className={`p-3 bg-[#FAF7F0] border-b-1.5 border-[#121110] flex flex-wrap items-center justify-between gap-3 select-none z-10 ${className}`}
    >
      {/* Search & Entity Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search Input */}
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-[#FF4A1C] absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Node / Entity ID..."
            className="w-48 sm:w-56 h-9 pl-9 pr-7 bg-white border-1.5 border-[#121110] rounded-xl text-xs font-mono text-[#121110] placeholder:text-text-muted/60 shadow-[2px_2px_0px_#121110] focus:outline-none focus:border-[#FF4A1C] focus:shadow-[3px_3px_0px_#FF4A1C] transition-all"
            aria-label="Search graph entities"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2 text-text-muted hover:text-text-main p-1"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Entity Type Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {FILTER_TYPES_CONFIG.map(({ type, label, icon: Icon }) => {
            const isSelected = selectedFilterTypes.length === 0 || selectedFilterTypes.includes(type);
            const token = ENTITY_TOKENS[type];

            return (
              <button
                key={type}
                type="button"
                onClick={() => onToggleFilterType(type)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border-1.5 ${
                  isSelected
                    ? 'bg-white border-[#121110] text-[#121110] shadow-[2px_2px_0px_#121110] -translate-y-0.5'
                    : 'bg-transparent border-transparent text-text-muted/50 hover:text-text-main'
                }`}
                aria-pressed={isSelected}
                aria-label={`Toggle ${label} filter`}
              >
                <span
                  className="w-2 h-2 rounded-full inline-block flex-shrink-0"
                  style={{ backgroundColor: token.color, opacity: isSelected ? 1 : 0.4 }}
                />
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Laundering Cycle Toggle */}
        <button
          type="button"
          onClick={onToggleHighlightCycles}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border-1.5 transition-all cursor-pointer ${
            highlightCyclesOnly
              ? 'bg-[#DC2626] border-[#121110] text-white shadow-[2px_2px_0px_#121110] -translate-y-0.5'
              : 'bg-white border-[#121110] text-[#121110] shadow-[2px_2px_0px_#121110] hover:bg-[#FAF7F0]'
          }`}
          aria-pressed={highlightCyclesOnly}
          aria-label="Toggle laundering cycles filter"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>CYCLES ONLY</span>
          {highlightCyclesOnly && (
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping ml-1" />
          )}
        </button>
      </div>

      {/* Layout Selector & Viewport Controls */}
      <div className="flex items-center gap-2">
        {/* Layout Selector Dropdown */}
        <div className="flex items-center gap-1.5">
          <label htmlFor="graph-layout-select" className="sr-only">
            Select Layout
          </label>
          <div className="relative">
            <select
              id="graph-layout-select"
              value={layoutName}
              onChange={(e) =>
                onLayoutChange(
                  e.target.value as 'concentric' | 'cose' | 'circle' | 'breadthfirst' | 'grid'
                )
              }
              className="h-9 px-3 pr-7 bg-white border-1.5 border-[#121110] rounded-xl text-xs font-mono font-bold text-[#121110] shadow-[2px_2px_0px_#121110] focus:outline-none focus:border-[#FF4A1C] cursor-pointer appearance-none"
            >
              <option value="concentric">Concentric Rings</option>
              <option value="cose">Force-Directed (Cose)</option>
              <option value="circle">Circular Topology</option>
              <option value="breadthfirst">Flow Breadth-First</option>
              <option value="grid">Grid Array</option>
            </select>
            <SlidersHorizontal className="w-3 h-3 text-[#121110] absolute right-2.5 top-3 pointer-events-none" />
          </div>
        </div>

        {/* Viewport Action Buttons */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110]">
          <button
            type="button"
            onClick={onZoomIn}
            title="Zoom In"
            aria-label="Zoom In"
            className="h-7 w-7 rounded-lg flex items-center justify-center text-[#121110] hover:bg-[#FAF7F0] transition-colors cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onZoomOut}
            title="Zoom Out"
            aria-label="Zoom Out"
            className="h-7 w-7 rounded-lg flex items-center justify-center text-[#121110] hover:bg-[#FAF7F0] transition-colors cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onFit}
            title="Fit to Screen"
            aria-label="Fit to Screen"
            className="h-7 w-7 rounded-lg flex items-center justify-center text-[#121110] hover:bg-[#FAF7F0] transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onReset}
            title="Reset View"
            aria-label="Reset View"
            className="h-7 w-7 rounded-lg flex items-center justify-center text-[#121110] hover:bg-[#FAF7F0] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <div className="h-4 w-px bg-[#121110]/20 mx-0.5" />
          <button
            type="button"
            onClick={onExportPng}
            title="Export PNG High-Res"
            aria-label="Export Graph as PNG"
            className="h-7 px-2 rounded-lg flex items-center gap-1 bg-[#FF4A1C] text-white font-mono text-[11px] font-bold hover:bg-[#E03A0F] transition-colors cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span className="hidden sm:inline">PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
};
