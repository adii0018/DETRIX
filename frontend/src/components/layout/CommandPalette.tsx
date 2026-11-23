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
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-[#121110]/70 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[8px_8px_0px_#121110] overflow-hidden flex flex-col max-h-[80vh] transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="h-16 border-b-2 border-[#121110] px-5 flex items-center gap-3.5 bg-[#FAF7F0]">
          <div className="w-8 h-8 rounded-lg bg-[#FF4A1C] text-white flex items-center justify-center flex-shrink-0 shadow-[2px_2px_0px_#121110] border border-[#121110]">
            <Search className="w-4 h-4" aria-hidden="true" />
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
            className="w-full bg-transparent border-none outline-none text-sm font-mono text-text-main placeholder:text-text-muted/60"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-main hover:bg-[#E7E2D5] transition-colors border border-transparent hover:border-[#121110]"
            aria-label="Close Command Palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5" data-lenis-prevent="true">
          {filteredItems.length === 0 ? (
            <div className="py-12 px-6 text-center text-xs font-mono text-text-muted">
              <div className="w-10 h-10 rounded-full bg-[#E7E2D5] border border-[#121110] mx-auto mb-3 flex items-center justify-center">
                <Search className="w-5 h-5 text-text-muted" />
              </div>
              No records found matching &ldquo;<span className="text-[#FF4A1C] font-bold">{query}</span>&rdquo;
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
                  className={`p-3 rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-white border-1.5 border-[#121110] shadow-[3px_3px_0px_#FF4A1C] -translate-y-0.5'
                      : 'border-1.5 border-transparent hover:bg-white/60'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 pr-2">
                    <div
                      className={`w-9 h-9 rounded-lg border-1.5 border-[#121110] flex items-center justify-center flex-shrink-0 transition-colors ${
                        isSelected ? 'bg-[#FF4A1C] text-white shadow-[2px_2px_0px_#121110]' : 'bg-[#E7E2D5] text-text-main'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-bold text-text-main truncate flex items-center gap-2">
                        <span>{item.label}</span>
                        {item.category === 'ENTITY_LOOKUP' && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#FF4A1C]/10 text-[#FF4A1C] border border-[#FF4A1C]/30 font-mono">
                            ENTITY
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-text-muted truncate mt-0.5">
                        {item.sublabel}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-shrink-0">
                    <span className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-[#FAF7F0] border border-[#121110]/30 text-text-muted">
                      {item.category}
                    </span>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-md bg-[#121110] text-[#FAF7F0] flex items-center justify-center">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Guidance Keycaps */}
        <div className="p-3 border-t-2 border-[#121110] bg-[#E7E2D5]/50 px-5 flex items-center justify-between text-[11px] font-mono text-text-muted">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded border border-[#121110] bg-[#FAF7F0] text-[10px] shadow-[1px_1px_0px_#121110] font-bold">
                ↑
              </kbd>
              <kbd className="px-1.5 py-0.5 rounded border border-[#121110] bg-[#FAF7F0] text-[10px] shadow-[1px_1px_0px_#121110] font-bold">
                ↓
              </kbd>{' '}
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded border border-[#121110] bg-[#FAF7F0] text-[10px] shadow-[1px_1px_0px_#121110] font-bold">
                ↵
              </kbd>{' '}
              Execute
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[#121110]/70 font-bold">
            <Command className="w-3.5 h-3.5 text-[#FF4A1C]" />
            <span>DETRIX TELEMETRY HUD</span>
          </div>
        </div>
      </div>
    </div>
  );
};
