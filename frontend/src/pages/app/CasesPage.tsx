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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FolderGit2 className="w-4 h-4 text-[#FF4A1C]" />
            <span className="font-mono text-[10px] text-[#FF4A1C] uppercase font-semibold tracking-widest">
              SUPERVISED TRIAGE QUEUE // RULE 1 &amp; 5
            </span>
          </div>
          <h1 className="font-sans font-semibold text-2xl sm:text-3xl text-[#18181B] tracking-tight">
            Investigation Case{' '}
            <span className="italic font-normal" style={{ fontFamily: 'var(--font-serif)' }}>
              Queue
            </span>
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#71717A] mt-1">
            Active fraud dockets, deterministic Bayesian confidence assessments, and pending human decisions
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant="synthetic">SYNTHETIC DATA</Badge>
          <div className="px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#E4E4E7] font-mono text-xs font-medium text-[#18181B]">
            {filteredCases.length} OF {cases.length} DOCKETS
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-3.5 rounded-xl bg-white border border-stone-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search docket, account, entity..."
              className="w-56 sm:w-64 h-8.5 pl-8.5 pr-7 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono text-stone-900 placeholder:text-stone-400 shadow-2xs focus:bg-white focus:outline-none focus:border-stone-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 text-stone-400 hover:text-stone-700 p-0.5 rounded transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1.5">
            <label htmlFor="case-priority-filter" className="text-[11px] text-stone-600 uppercase font-semibold">
              Priority:
            </label>
            <div className="relative">
              <select
                id="case-priority-filter"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="h-8.5 px-3 pr-7 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono font-medium text-stone-800 shadow-2xs focus:bg-white focus:outline-none focus:border-stone-400 cursor-pointer appearance-none"
              >
                <option value="ALL">All Priorities</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
              <SlidersHorizontal className="w-3 h-3 text-stone-400 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            <label htmlFor="case-status-filter" className="text-[11px] text-stone-600 uppercase font-semibold">
              Status:
            </label>
            <div className="relative">
              <select
                id="case-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-8.5 px-3 pr-7 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono font-medium text-stone-800 shadow-2xs focus:bg-white focus:outline-none focus:border-stone-400 cursor-pointer appearance-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING_DECISION">Pending Decision</option>
                <option value="INVESTIGATING">Investigating</option>
                <option value="FROZEN">Frozen</option>
                <option value="SAR_FILED">SAR Filed</option>
                <option value="ESCALATED">Escalated</option>
                <option value="DISMISSED">Dismissed</option>
              </select>
              <SlidersHorizontal className="w-3 h-3 text-stone-400 absolute right-2.5 top-2.5 pointer-events-none" />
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
            className="text-xs text-stone-500 hover:text-stone-900 font-mono font-medium"
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Case Table */}
      <div className="rounded-xl bg-white border border-stone-200/90 shadow-xs overflow-hidden font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50/75 font-mono text-[11px] uppercase tracking-wider text-stone-600 font-semibold">
                <th className="p-3.5">Docket ID</th>
                <th className="p-3.5">Target Entity &amp; Account</th>
                <th className="p-3.5">Priority</th>
                <th className="p-3.5">Noisy-OR Risk</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Assigned To</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {filteredCases.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-stone-400 font-mono">
                    No dockets match the selected filter criteria.
                  </td>
                </tr>
              ) : (
                filteredCases.map((c) => {
                  const riskPct = (c.noisyOrScore * 100).toFixed(1);

                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-stone-50/60 transition-colors"
                    >
                      <td className="p-3.5 font-bold text-xs text-orange-600">
                        {c.id}
                      </td>

                      <td className="p-3.5">
                        <div className="flex flex-col">
                          <span className="font-semibold text-stone-900 text-xs font-sans">
                            {c.targetEntityName}
                          </span>
                          <span className="text-[11px] text-stone-400">
                            {c.targetAccount}
                          </span>
                        </div>
                      </td>

                      <td className="p-3.5">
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

                      <td className="p-3.5">
                        <div className="flex items-baseline gap-1.5">
                          <span
                            className={`font-bold text-sm ${
                              c.noisyOrScore >= 0.75
                                ? 'text-red-600'
                                : c.noisyOrScore >= 0.5
                                ? 'text-amber-600'
                                : 'text-emerald-600'
                            }`}
                          >
                            {riskPct}%
                          </span>
                        </div>
                      </td>

                      <td className="p-3.5">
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

                      <td className="p-3.5 text-stone-500 text-[11px] font-medium">
                        {c.assignedTo}
                      </td>

                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/app/investigation/${c.id}`}>
                            <Button
                              variant="secondary"
                              size="sm"
                              className="gap-1 py-1 px-2.5 text-[11px]"
                              title="Explore Graph Investigation"
                            >
                              <Network className="w-3.5 h-3.5 text-stone-500" />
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
