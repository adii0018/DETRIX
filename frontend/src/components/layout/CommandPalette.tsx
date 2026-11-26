import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  FolderGit2,
  Scale,
  FileCheck2,
  History,
  Settings,
  CreditCard,
  Smartphone,
  ArrowRight,
  X,
  Command,
} from 'lucide-react';

interface PaletteItem {
  id: string;
  category: 'NAVIGATION' | 'ENTITY_LOOKUP' | 'ACTION';
  label: string;
  sublabel: string;
  icon: React.FC<{ className?: string }>;
  path?: string;
  action?: () => void;
}

const ITEMS: PaletteItem[] = [
  // Navigation
  {
    id: 'nav-dashboard',
    category: 'NAVIGATION',
    label: 'Forensic Operations Dashboard',
    sublabel: 'Overview metrics, live alert triage, and risk volume',
    icon: LayoutDashboard,
    path: '/app/dashboard',
  },
  {
    id: 'nav-cases',
    category: 'NAVIGATION',
    label: 'Case Queue & Dockets',
    sublabel: 'Assigned fraud syndicates and Bayesian triage list',
    icon: FolderGit2,
    path: '/app/cases',
  },
  {
    id: 'nav-decisions',
    category: 'NAVIGATION',
    label: 'Decision Governance Center',
    sublabel: 'Human sign-offs, asset freezes, and SAR preparations',
    icon: Scale,
    path: '/app/decisions',
  },
  {
    id: 'nav-compliance',
    category: 'NAVIGATION',
    label: 'Compliance Policies (Chroma RAG)',
    sublabel: 'AML/BSA statutes, travel rules, and FinCEN standards',
    icon: FileCheck2,
    path: '/app/compliance',
  },
  {
    id: 'nav-audit',
    category: 'NAVIGATION',
    label: 'Cryptographic Audit Trail',
    sublabel: 'Append-only SHA-256 hash-chain verification logs',
    icon: History,
    path: '/app/audit-logs',
  },
  {
    id: 'nav-settings',
    category: 'NAVIGATION',
    label: 'System Governance Settings',
    sublabel: 'Bayesian evidence weights, RBAC policies & endpoints',
    icon: Settings,
    path: '/app/settings',
  },

  // Sample Entity Lookups
  {
    id: 'entity-acc-84920',
    category: 'ENTITY_LOOKUP',
    label: 'ACC-84920 — Apex Liquidity Services',
    sublabel: 'Critical 89.4% • 3-Hop Circular Laundering Ring',
    icon: CreditCard,
    path: '/app/investigation/CASE-84920',
  },
  {
    id: 'entity-acc-10294',
    category: 'ENTITY_LOOKUP',
    label: 'ACC-10294 — Vortex Global Remittance',
    sublabel: 'Warning 62.8% • High Velocity Mule Fan-In',
    icon: CreditCard,
    path: '/app/investigation/CASE-10294',
  },
  {
    id: 'entity-dev-f3a9',
    category: 'ENTITY_LOOKUP',
    label: 'DEV-f3a9 — Hardware Fingerprint Collusion',
    sublabel: 'Linked to 14 synthetic accounts across 3 subnets',
    icon: Smartphone,
    path: '/app/investigation/CASE-84920',
  },
];

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut listener (Cmd+K / Ctrl+K / Escape)
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const filteredItems = ITEMS.filter((item) => {
    const text = `${item.label} ${item.sublabel} ${item.category}`.toLowerCase();
    return text.includes(query.toLowerCase());
  });

  const handleSelect = (item: PaletteItem) => {
    onClose();
    if (item.path) {
      navigate(item.path);
    } else if (item.action) {
      item.action();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selected = filteredItems[selectedIndex];
      if (selected) {
        handleSelect(selected);
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command & Search Palette"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-stone-900/50 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white border border-stone-200/90 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col max-h-[80vh] transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="h-14 border-b border-stone-200 px-4 flex items-center gap-3 bg-white">
          <div className="w-7 h-7 rounded-md bg-stone-100 text-stone-600 flex items-center justify-center flex-shrink-0">
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search cases, accounts, evidence hashes, or jump to..."
            className="w-full bg-transparent border-none outline-none text-xs font-mono text-stone-800 placeholder:text-stone-400"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
            aria-label="Close Command Palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5" data-lenis-prevent="true">
          {filteredItems.length === 0 ? (
            <div className="py-12 px-6 text-center text-xs font-mono text-stone-400">
              <div className="w-9 h-9 rounded-full bg-stone-100 border border-stone-200 mx-auto mb-2.5 flex items-center justify-center">
                <Search className="w-4 h-4 text-stone-400" />
              </div>
              No records found matching &ldquo;<span className="text-[#FF4A1C] font-semibold">{query}</span>&rdquo;
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const Icon = item.icon;
              const isSelected = index === selectedIndex;

              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`p-2.5 rounded-lg flex items-center justify-between cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-stone-100/90 text-stone-900'
                      : 'hover:bg-stone-50 text-stone-600'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    <div
                      className={`w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 transition-colors ${
                        isSelected ? 'bg-white shadow-2xs text-[#FF4A1C]' : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-semibold text-stone-900 truncate flex items-center gap-2">
                        <span>{item.label}</span>
                        {item.category === 'ENTITY_LOOKUP' && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-50 text-cyan-700 border border-cyan-200 font-mono">
                            ENTITY
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-stone-500 truncate mt-0.5">
                        {item.sublabel}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[9px] font-mono font-medium uppercase px-2 py-0.5 rounded bg-stone-100 text-stone-500">
                      {item.category}
                    </span>
                    {isSelected && (
                      <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Guidance Keycaps */}
        <div className="p-2.5 border-t border-stone-200/90 bg-stone-50/60 px-4 flex items-center justify-between text-[11px] font-mono text-stone-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded border border-stone-200 bg-white text-[10px] shadow-2xs font-medium">
                ↑
              </kbd>
              <kbd className="px-1.5 py-0.5 rounded border border-stone-200 bg-white text-[10px] shadow-2xs font-medium">
                ↓
              </kbd>{' '}
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded border border-stone-200 bg-white text-[10px] shadow-2xs font-medium">
                ↵
              </kbd>{' '}
              Execute
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-stone-600 font-medium text-[10px]">
            <Command className="w-3 h-3 text-[#FF4A1C]" />
            <span>DETRIX TELEMETRY HUD</span>
          </div>
        </div>
      </div>
    </div>
  );
};
