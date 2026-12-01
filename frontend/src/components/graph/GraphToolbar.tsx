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
      className={`p-2.5 bg-[#FFFCF6]/90 backdrop-blur-md border-b border-[#DDD6C8] flex flex-wrap items-center justify-between gap-3 select-none z-10 shadow-xs ${className}`}
    >
      {/* Search & Entity Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search Input */}
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-[#8C8A7F] absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Find an account, device, or transfer…"
            className="w-48 sm:w-56 h-8.5 pl-8.5 pr-7 bg-[#F7F3EA] border border-[#DDD6C8] rounded-lg text-xs font-mono text-[#26362E] placeholder:text-[#8C8A7F] focus:bg-[#FFFCF6] focus:outline-none focus:border-stone-400 focus:ring-1 focus:ring-stone-300 shadow-xs transition-all"
            aria-label="Search graph entities"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2 text-[#8C8A7F] hover:text-[#26362E] p-0.5 rounded transition-colors"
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
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all border ${
                  isSelected
                    ? 'bg-[#FFFCF6] border-[#C9D5C6] text-[#26362E] shadow-xs'
                    : 'bg-transparent border-transparent text-[#8C8A7F] hover:text-[#26362E] hover:bg-[#EEE8DC]/70'
                }`}
                aria-pressed={isSelected}
                aria-label={`Toggle ${label} filter`}
              >
                <span
                  className="w-2 h-2 rounded-full inline-block flex-shrink-0 transition-opacity"
                  style={{ backgroundColor: token.color, opacity: isSelected ? 1 : 0.35 }}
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
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-all cursor-pointer ${
            highlightCyclesOnly
              ? 'bg-red-500 border-red-600 text-white shadow-xs'
              : 'bg-[#FFFCF6] border-[#DDD6C8] text-[#486B53] hover:bg-[#F7F3EA] hover:border-[#C9D5C6] shadow-xs'
          }`}
          aria-pressed={highlightCyclesOnly}
            aria-label="Toggle transfer loop filter"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Transfer loops</span>
          {highlightCyclesOnly && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFFCF6] animate-ping ml-0.5" />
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
              className="h-8.5 px-3 pr-7 bg-[#FFFCF6] border border-[#DDD6C8] rounded-lg text-xs font-mono font-medium text-[#26362E] shadow-xs focus:outline-none focus:border-stone-400 cursor-pointer appearance-none"
            >
            <option value="concentric">Ring layout</option>
            <option value="cose">Connected layout</option>
            <option value="circle">Circle layout</option>
            <option value="breadthfirst">Flow layout</option>
            <option value="grid">Grid layout</option>
            </select>
            <SlidersHorizontal className="w-3 h-3 text-[#6F7368] absolute right-2.5 top-2.5 pointer-events-none" />
          </div>
        </div>

        {/* Viewport Action Buttons */}
        <div className="flex items-center gap-0.5 bg-[#EEE8DC]/80 p-0.5 rounded-lg border border-[#DDD6C8]">
          <button
            type="button"
            onClick={onZoomIn}
            title="Zoom In"
            aria-label="Zoom In"
            className="h-7 w-7 rounded-md flex items-center justify-center text-[#486B53] hover:bg-[#FFFCF6] hover:text-[#26362E] hover:shadow-xs transition-all cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onZoomOut}
            title="Zoom Out"
            aria-label="Zoom Out"
            className="h-7 w-7 rounded-md flex items-center justify-center text-[#486B53] hover:bg-[#FFFCF6] hover:text-[#26362E] hover:shadow-xs transition-all cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onFit}
            title="Fit to Screen"
            aria-label="Fit to Screen"
            className="h-7 w-7 rounded-md flex items-center justify-center text-[#486B53] hover:bg-[#FFFCF6] hover:text-[#26362E] hover:shadow-xs transition-all cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onReset}
            title="Reset View"
            aria-label="Reset View"
            className="h-7 w-7 rounded-md flex items-center justify-center text-[#486B53] hover:bg-[#FFFCF6] hover:text-[#26362E] hover:shadow-xs transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <div className="h-3.5 w-px bg-stone-300 mx-0.5" />
          <button
            type="button"
            onClick={onExportPng}
            title="Download this map as an image"
            aria-label="Export Graph as PNG"
            className="h-7 px-2.5 rounded-md flex items-center gap-1.5 bg-stone-900 text-white font-mono text-[11px] font-medium hover:bg-stone-800 transition-colors shadow-xs cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span className="hidden sm:inline">PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
};
