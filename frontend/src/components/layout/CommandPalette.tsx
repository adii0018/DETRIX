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
    label: 'Executive Dashboard',
    sublabel: 'Overview metrics, risk distributions, and alert volume',
    icon: LayoutDashboard,
    path: '/app/dashboard',
  },
  {
    id: 'nav-cases',
    category: 'NAVIGATION',
    label: 'Case Queue',
    sublabel: 'Active fraud investigations and triage docket',
    icon: FolderGit2,
    path: '/app/cases',
  },
  {
    id: 'nav-decisions',
    category: 'NAVIGATION',
    label: 'Decision Center',
    sublabel: 'Pending human approvals, freezes, and overrides',
    icon: Scale,
    path: '/app/decisions',
  },
  {
    id: 'nav-compliance',
    category: 'NAVIGATION',
    label: 'Compliance Policies',
    sublabel: 'ChromaDB vector policies, SAR guidelines, and rules',
    icon: FileCheck2,
    path: '/app/compliance',
  },
  {
    id: 'nav-audit',
    category: 'NAVIGATION',
    label: 'Audit Trail',
    sublabel: 'Immutable SHA-256 hash-chain verification logs',
    icon: History,
    path: '/app/audit-logs',
  },
  {
    id: 'nav-settings',
    category: 'NAVIGATION',
    label: 'System Settings',
    sublabel: 'TigerGraph endpoints, model config, and RBAC users',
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
    label: 'DEV-f3a9 — Shared Fingerprint Collusion',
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
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-deep-space/80 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl bg-surface border border-border-dark shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="h-14 border-b border-border-dark px-4 flex items-center gap-3 bg-deep-space/50">
          <Search className="w-4 h-4 text-neon-cyan flex-shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search cases, accounts (ACC-84920), devices, or commands..."
            className="w-full bg-transparent border-none outline-none text-xs font-mono text-text-main placeholder-text-muted/60"
          />
          <button
            onClick={onClose}
            className="p-1 rounded text-text-muted hover:text-text-main hover:bg-surface-light transition-colors"
            aria-label="Close Command Palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 divide-y divide-border-dark/40" data-lenis-prevent="true">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-text-muted">
              No results found for &ldquo;<span className="text-neon-cyan">{query}</span>&rdquo;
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
                  className={`p-3 rounded-lg flex items-center justify-between cursor-pointer transition-colors ${
                    isSelected ? 'bg-surface-light border border-neon-cyan/40 text-text-main' : 'hover:bg-surface-light/40 text-text-muted'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    <div className={`p-2 rounded bg-deep-space border border-border-dark ${isSelected ? 'text-neon-cyan' : 'text-text-muted'}`}>
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-medium text-text-main truncate">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-text-muted truncate">
                        {item.sublabel}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-deep-space border border-border-dark text-text-muted">
                      {item.category}
                    </span>
                    {isSelected && <ArrowRight className="w-3.5 h-3.5 text-neon-cyan" />}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Guidance */}
        <div className="p-2.5 border-t border-border-dark bg-deep-space/60 px-4 flex items-center justify-between text-[10px] font-mono text-text-muted">
          <span>Navigate: ↑ / ↓</span>
          <span>Select: ↵</span>
          <span>Close: ESC</span>
        </div>
      </div>
    </div>
  );
};
