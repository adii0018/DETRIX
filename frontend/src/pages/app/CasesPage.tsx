import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Network,
  Scale,
  X,
} from 'lucide-react';
import { useCaseStore } from '@/stores/useCaseStore';
import { CaseDocket } from '@/schemas/decisions';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DecisionModal } from '@/components/decisions/DecisionModal';

export const CasesPage: React.FC = () => {
  const { cases } = useCaseStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedCaseForDecision, setSelectedCaseForDecision] = useState<CaseDocket | null>(null);

  // Filter cases dynamically
  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      // Search text match
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesId = c.id.toLowerCase().includes(query);
        const matchesAccount = c.targetAccount.toLowerCase().includes(query);
        const matchesName = c.targetEntityName.toLowerCase().includes(query);
        if (!matchesId && !matchesAccount && !matchesName) return false;
      }

      // Priority match
      if (priorityFilter !== 'ALL' && c.priority !== priorityFilter) {
        return false;
      }

      // Status match
      if (statusFilter !== 'ALL' && c.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [cases, searchQuery, priorityFilter, statusFilter]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-dark">
        <div>
          <h1 className="font-display font-bold text-2xl text-text-main">
            Investigation Case Queue
          </h1>
          <p className="font-body text-xs text-text-muted mt-1">
            Assigned fraud dockets, Bayesian confidence assessments, and pending human decisions (Rule 1 &amp; Rule 5)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="synthetic">SYNTHETIC DATA</Badge>
          <Badge variant="default" className="font-mono text-xs">
            {filteredCases.length} OF {cases.length} DOCKETS
          </Badge>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-3 rounded-xl bg-surface border border-border-dark flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-text-muted absolute left-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search docket, account, entity..."
              className="w-56 h-8 pl-8 pr-7 bg-deep-space border border-border-dark rounded-md text-xs font-mono text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 text-text-muted hover:text-text-main"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1.5">
            <label htmlFor="case-priority-filter" className="text-[11px] text-text-muted uppercase">
              Priority:
            </label>
            <select
              id="case-priority-filter"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="h-8 px-2 bg-deep-space border border-border-dark rounded-md text-xs font-mono text-text-main focus:outline-none focus:border-neon-cyan cursor-pointer"
            >
              <option value="ALL">All Priorities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            <label htmlFor="case-status-filter" className="text-[11px] text-text-muted uppercase">
              Status:
            </label>
            <select
              id="case-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 px-2 bg-deep-space border border-border-dark rounded-md text-xs font-mono text-text-main focus:outline-none focus:border-neon-cyan cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING_DECISION">Pending Decision</option>
              <option value="INVESTIGATING">Investigating</option>
              <option value="FROZEN">Frozen</option>
              <option value="SAR_FILED">SAR Filed</option>
              <option value="ESCALATED">Escalated</option>
              <option value="DISMISSED">Dismissed</option>
            </select>
          </div>
        </div>

        {(priorityFilter !== 'ALL' || statusFilter !== 'ALL' || searchQuery) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setPriorityFilter('ALL');
              setStatusFilter('ALL');
              setSearchQuery('');
            }}
            className="text-[11px] text-text-muted hover:text-text-main font-mono"
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Case Table */}
      <div className="rounded-xl bg-surface border border-border-dark overflow-hidden font-mono text-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border-dark bg-surface-light/40 font-nav text-[11px] uppercase tracking-wider text-text-muted">
              <th className="p-3.5">Docket ID</th>
              <th className="p-3.5">Target Entity &amp; Account</th>
              <th className="p-3.5">Priority</th>
              <th className="p-3.5">Noisy-OR Risk</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Assigned To</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-dark">
            {filteredCases.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-text-muted">
                  No dockets match the selected filter criteria.
                </td>
              </tr>
            ) : (
              filteredCases.map((c) => (
                <tr key={c.id} className="hover:bg-surface-light/30 transition-colors">
                  <td className="p-3.5">
                    <span className="font-bold text-neon-cyan">{c.id}</span>
                  </td>
                  <td className="p-3.5">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-text-main">{c.targetEntityName}</p>
                      <Badge variant="entity" entityType="account" size="sm">
                        {c.targetAccount}
                      </Badge>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`font-bold ${
                        c.priority === 'CRITICAL'
                          ? 'text-critical-red'
                          : c.priority === 'HIGH'
                            ? 'text-warning-amber'
                            : 'text-text-muted'
                      }`}
                    >
                      {c.priority}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`font-display font-bold text-sm ${
                        c.noisyOrScore >= 0.75 ? 'text-critical-red' : 'text-text-main'
                      }`}
                    >
                      {(c.noisyOrScore * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td className="p-3.5">
                    <Badge
                      variant={
                        c.status === 'FROZEN'
                          ? 'risk'
                          : c.status === 'SAR_FILED'
                            ? 'warning'
                            : c.status === 'PENDING_DECISION'
                              ? 'info'
                              : c.status === 'DISMISSED'
                                ? 'cleared'
                                : 'default'
                      }
                      size="sm"
                    >
                      {c.status}
                    </Badge>
                  </td>
                  <td className="p-3.5 text-text-muted">{c.assignedTo}</td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {c.status === 'PENDING_DECISION' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedCaseForDecision(c)}
                          className="font-mono text-xs gap-1"
                        >
                          <Scale className="w-3.5 h-3.5 text-warning-amber" />
                          <span>Decide</span>
                        </Button>
                      )}
                      <Link to={`/app/investigation/${c.id}`}>
                        <Button variant="outline" size="sm" className="font-mono text-xs gap-1">
                          <Network className="w-3.5 h-3.5 text-neon-cyan" />
                          <span>Graph</span>
                        </Button>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Decision Modal */}
      <DecisionModal
        caseDocket={selectedCaseForDecision}
        isOpen={Boolean(selectedCaseForDecision)}
        onClose={() => setSelectedCaseForDecision(null)}
      />
    </div>
  );
};
