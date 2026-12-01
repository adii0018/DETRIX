import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Scale,
  ShieldAlert,
  Network,
  Layers,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { useCaseStore } from '@/stores/useCaseStore';
import { CaseDocket, DecisionAction, PolicyCitation } from '@/schemas/decisions';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DecisionModal } from '@/components/decisions/DecisionModal';
import { PolicyRAGDrawer } from '@/components/compliance/PolicyRAGDrawer';

const ACTION_LABELS: Record<DecisionAction, string> = {
  FREEZE_ASSETS: 'Restrict account',
  FILE_SAR: 'File suspicious activity report',
  ESCALATE_L2: 'Send for senior review',
  REQUEST_MORE_INFO: 'Request more information',
  CLOSE_FALSE_POSITIVE: 'Close as a false alert',
};

export const DecisionsPage: React.FC = () => {
  const { cases } = useCaseStore();
  const [selectedCaseForDecision, setSelectedCaseForDecision] = useState<CaseDocket | null>(null);
  const [activeCitation, setActiveCitation] = useState<PolicyCitation | null>(null);

  // Filter cases into pending decisions and completed decisions
  const pendingCases = cases.filter(
    (c) => c.status === 'PENDING_DECISION' || c.status === 'INVESTIGATING'
  );
  const resolvedCases = cases.filter(
    (c) => c.status === 'FROZEN' || c.status === 'SAR_FILED' || c.status === 'DISMISSED' || c.status === 'ESCALATED'
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Page Header */}
      <div className="pb-5 border-b border-[#DDD6C8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Scale className="w-4 h-4 text-[#D9563B]" />
            <span className="font-mono text-[10px] text-[#D9563B] uppercase font-semibold tracking-widest">
              ANALYST REVIEW
            </span>
          </div>
          <h1 className="font-sans font-semibold text-2xl sm:text-3xl text-[#26362E] tracking-tight">
            Decisions
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#6F7368] mt-1">
            Review recommendations, check the evidence, and record an outcome.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="risk" className="gap-2 py-1 px-3 text-xs">
            <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
            <span>{pendingCases.length} waiting for review</span>
          </Badge>
        </div>
      </div>

      {/* Pending Decision Queue */}
      <div className="space-y-4">
        <h2 className="font-sans font-bold text-lg text-[#26362E] flex items-center gap-2">
          <Layers className="w-4.5 h-4.5 text-[#486B53]" />
          <span>Waiting for a decision</span>
        </h2>

        {pendingCases.length === 0 ? (
          <div className="p-8 rounded-xl bg-white border border-[#DDD6C8] text-center font-mono text-xs text-[#8C8A7F] shadow-xs">
            You’re all caught up. There are no pending decisions.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {pendingCases.map((docket) => (
              <div
                key={docket.id}
                className="p-5 rounded-xl bg-white border border-[#DDD6C8] shadow-xs hover:border-[#C9D5C6] hover:shadow-sm space-y-4 flex flex-col justify-between transition-all font-mono text-xs"
              >
                {/* Docket Header */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#D9563B] text-sm font-mono">{docket.id}</span>
                      <Badge variant="entity" entityType="account">
                        {docket.targetAccount}
                      </Badge>
                    </div>
                    <Badge
                      variant={docket.priority === 'CRITICAL' ? 'critical' : 'warning'}
                      dot
                      size="sm"
                    >
                      {docket.priority}
                    </Badge>
                  </div>
                  <h3 className="font-sans font-bold text-base text-[#26362E]">
                    {docket.targetEntityName}
                  </h3>
                </div>

                {/* Risk & Recommendation Metrics */}
                <div className="p-3.5 rounded-lg bg-[#F7F3EA] border border-[#DDD6C8] shadow-2xs flex items-center justify-between">
                  <div>
                    <span className="text-[9px] text-[#6F7368] uppercase font-semibold tracking-wider block">
                      Risk score
                    </span>
                    <span className="text-2xl font-bold text-red-600 font-display">
                      {(docket.noisyOrScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-[#6F7368] uppercase font-semibold tracking-wider block">
                      Recommended Action
                    </span>
                    <Badge variant="risk" size="sm" className="mt-1">
                      {ACTION_LABELS[docket.recommendation]}
                    </Badge>
                  </div>
                </div>

                {/* Evidence Summaries */}
                {docket.evidenceSummary.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-[#6F7368] uppercase font-semibold tracking-wider block">
                      Supporting evidence
                    </span>
                    <div className="space-y-1.5">
                      {docket.evidenceSummary.map((ev, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-lg bg-[#F7F3EA]/70 border border-[#DDD6C8] flex items-center justify-between text-[11px]"
                        >
                          <span className="text-[#26362E] font-medium truncate max-w-[240px] font-sans">{ev.title}</span>
                          <span className="text-red-600 font-bold shrink-0">
                            +{ev.contributionPct}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Linked Regulatory Policies */}
                {docket.policies.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-[#6F7368] uppercase font-semibold tracking-wider block">
                      Related policies
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {docket.policies.map((pol) => (
                        <button
                          key={pol.id}
                          type="button"
                          onClick={() => setActiveCitation(pol)}
                          className="px-2 py-1 rounded-md bg-[#F7F3EA] border border-[#DDD6C8] text-[#486B53] hover:bg-[#EEE8DC] transition-colors text-[10px] font-medium flex items-center gap-1.5 shadow-2xs"
                        >
                          <BookOpen className="w-3 h-3 text-[#6F7368]" />
                          <span>{pol.id}</span>
                          <span className="text-[#8C8A7F] font-mono">({(pol.similarity * 100).toFixed(0)}%)</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EEE8DC]">
                  <Link to={`/app/investigation/${docket.id}`}>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="gap-1.5 text-xs font-mono"
                    >
                      <Network className="w-3.5 h-3.5 text-[#6F7368]" />
                      <span>View connections</span>
                    </Button>
                  </Link>

                  <Button
                    variant="primary"
                    size="sm"
                    className="gap-1.5 text-xs font-mono"
                    onClick={() => setSelectedCaseForDecision(docket)}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>Authorize Decision</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resolved Cases Archive Section */}
      <div className="space-y-4 pt-6 border-t border-[#DDD6C8]">
        <h2 className="font-sans font-bold text-lg text-[#26362E] flex items-center gap-2">
          <CheckCircle2 className="w-4.5 h-4.5 text-[#486B53]" />
          <span>Recent decisions</span>
        </h2>

        {resolvedCases.length === 0 ? (
          <div className="p-6 rounded-xl bg-white border border-[#DDD6C8] text-center font-mono text-xs text-[#8C8A7F] shadow-xs">
            No decisions have been completed yet.
          </div>
        ) : (
          <div className="rounded-xl bg-white border border-[#DDD6C8] shadow-xs overflow-hidden font-mono text-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#DDD6C8] bg-[#F7F3EA]/75 font-mono text-[11px] uppercase tracking-wider text-[#6F7368] font-semibold">
                    <th className="p-3.5">Case ID</th>
                    <th className="p-3.5">Account</th>
                    <th className="p-3.5">Outcome</th>
                    <th className="p-3.5">Risk score</th>
                    <th className="p-3.5">Reviewed by</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEE8DC] bg-white">
                  {resolvedCases.map((rc) => (
                    <tr key={rc.id} className="hover:bg-[#F7F3EA]/60 transition-colors">
                      <td className="p-3.5 font-bold text-xs text-[#D9563B]">{rc.id}</td>
                      <td className="p-3.5 font-semibold text-[#26362E] font-sans">{rc.targetEntityName}</td>
                      <td className="p-3.5">
                        <Badge
                          variant={
                            rc.status === 'FROZEN'
                              ? 'critical'
                              : rc.status === 'SAR_FILED'
                              ? 'risk'
                              : rc.status === 'DISMISSED'
                              ? 'cleared'
                              : 'info'
                          }
                          size="sm"
                        >
                          {rc.status.replace('_', ' ').toLowerCase().replace(/^\w/, (char) => char.toUpperCase())}
                        </Badge>
                      </td>
                      <td className="p-3.5 font-bold text-xs">
                        {(rc.noisyOrScore * 100).toFixed(1)}%
                      </td>
                      <td className="p-3.5 text-[#6F7368] font-medium">{rc.assignedTo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Decision Authorization Modal */}
      <DecisionModal
        caseDocket={selectedCaseForDecision}
        isOpen={Boolean(selectedCaseForDecision)}
        onClose={() => setSelectedCaseForDecision(null)}
      />

      {/* Policy RAG Citation Drawer */}
      <PolicyRAGDrawer
        citation={activeCitation}
        onClose={() => setActiveCitation(null)}
      />
    </div>
  );
};
