import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Network,
  Scale,
  X,
  FolderGit2,
  SlidersHorizontal,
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
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-2 border-[#121110]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FolderGit2 className="w-4 h-4 text-[#FF4A1C]" />
            <span className="font-mono text-[10px] text-[#FF4A1C] uppercase font-bold tracking-widest">
              SUPERVISED TRIAGE QUEUE // RULE 1 &amp; 5
            </span>
          </div>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-[#121110]">
            Investigation Case Queue
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#57534E] mt-1 font-medium">
            Active fraud dockets, deterministic Bayesian confidence assessments, and pending human decisions
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant="synthetic">SYNTHETIC DATA</Badge>
          <div className="px-3 py-1 rounded-lg bg-[#FAF7F0] border-1.5 border-[#121110] font-mono text-xs font-bold text-[#121110] shadow-[2px_2px_0px_#121110]">
            {filteredCases.length} OF {cases.length} DOCKETS
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[4px_4px_0px_#121110] flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-[#FF4A1C] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search docket, account, entity..."
              className="w-56 sm:w-64 h-9 pl-9 pr-7 bg-white border-1.5 border-[#121110] rounded-xl text-xs font-mono text-[#121110] placeholder:text-text-muted/60 shadow-[2px_2px_0px_#121110] focus:outline-none focus:border-[#FF4A1C]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 text-text-muted hover:text-text-main p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1.5">
            <label htmlFor="case-priority-filter" className="text-[11px] text-[#121110] uppercase font-bold">
              Priority:
            </label>
            <div className="relative">
              <select
                id="case-priority-filter"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="h-9 px-3 pr-7 bg-white border-1.5 border-[#121110] rounded-xl text-xs font-mono font-bold text-[#121110] shadow-[2px_2px_0px_#121110] focus:outline-none focus:border-[#FF4A1C] cursor-pointer appearance-none"
              >
                <option value="ALL">All Priorities</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
              <SlidersHorizontal className="w-3 h-3 text-[#121110] absolute right-2.5 top-3 pointer-events-none" />
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            <label htmlFor="case-status-filter" className="text-[11px] text-[#121110] uppercase font-bold">
              Status:
            </label>
            <div className="relative">
              <select
                id="case-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 px-3 pr-7 bg-white border-1.5 border-[#121110] rounded-xl text-xs font-mono font-bold text-[#121110] shadow-[2px_2px_0px_#121110] focus:outline-none focus:border-[#FF4A1C] cursor-pointer appearance-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING_DECISION">Pending Decision</option>
                <option value="INVESTIGATING">Investigating</option>
                <option value="FROZEN">Frozen</option>
                <option value="SAR_FILED">SAR Filed</option>
                <option value="ESCALATED">Escalated</option>
                <option value="DISMISSED">Dismissed</option>
              </select>
              <SlidersHorizontal className="w-3 h-3 text-[#121110] absolute right-2.5 top-3 pointer-events-none" />
            </div>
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
            className="text-xs text-text-muted hover:text-text-main font-mono font-bold"
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Case Table */}
      <div className="rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[6px_6px_0px_#121110] overflow-hidden font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-[#121110] bg-white font-mono text-[11px] uppercase tracking-wider text-[#121110] font-black">
                <th className="p-4">Docket ID</th>
                <th className="p-4">Target Entity &amp; Account</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Noisy-OR Risk</th>
                <th className="p-4">Status</th>
                <th className="p-4">Assigned To</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y-1.5 divide-[#121110]/15 bg-[#FAF7F0]">
              {filteredCases.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-text-muted font-mono">
                    No dockets match the selected filter criteria.
                  </td>
                </tr>
              ) : (
                filteredCases.map((c) => {
                  const riskPct = (c.noisyOrScore * 100).toFixed(1);

                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-white transition-colors"
                    >
                      <td className="p-4 font-black text-xs text-[#FF4A1C]">
                        {c.id}
                      </td>

                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-[#121110] text-xs">
                            {c.targetEntityName}
                          </span>
                          <span className="text-[11px] text-text-muted">
                            {c.targetAccount}
                          </span>
                        </div>
                      </td>

                      <td className="p-4">
                        <Badge
                          variant={
                            c.priority === 'CRITICAL'
                              ? 'critical'
                              : c.priority === 'HIGH'
                              ? 'risk'
                              : c.priority === 'MEDIUM'
                              ? 'warning'
                              : 'default'
                          }
                          dot
                          size="sm"
                        >
                          {c.priority}
                        </Badge>
                      </td>

                      <td className="p-4">
                        <div className="flex items-baseline gap-1.5">
                          <span
                            className={`font-black text-sm ${
                              c.noisyOrScore >= 0.75
                                ? 'text-[#DC2626]'
                                : c.noisyOrScore >= 0.5
                                ? 'text-[#D97706]'
                                : 'text-[#16A34A]'
                            }`}
                          >
                            {riskPct}%
                          </span>
                        </div>
                      </td>

                      <td className="p-4">
                        <Badge
                          variant={
                            c.status === 'FROZEN'
                              ? 'critical'
                              : c.status === 'SAR_FILED'
                              ? 'risk'
                              : c.status === 'DISMISSED'
                              ? 'cleared'
                              : 'info'
                          }
                          size="sm"
                        >
                          {c.status.replace('_', ' ')}
                        </Badge>
                      </td>

                      <td className="p-4 text-text-muted text-[11px] font-bold">
                        {c.assignedTo}
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/app/investigation/${c.id}`}>
                            <Button
                              variant="secondary"
                              size="sm"
                              className="gap-1 py-1 px-2.5 text-[11px]"
                              title="Explore Graph Investigation"
                            >
                              <Network className="w-3.5 h-3.5 text-[#FF4A1C]" />
                              <span>Graph</span>
                            </Button>
                          </Link>

                          <Button
                            variant="primary"
                            size="sm"
                            className="gap-1 py-1 px-2.5 text-[11px]"
                            onClick={() => setSelectedCaseForDecision(c)}
                            title="Open Decision Modal"
                          >
                            <Scale className="w-3.5 h-3.5" />
                            <span>Sign</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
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
