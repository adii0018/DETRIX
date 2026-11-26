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
import { CaseDocket, PolicyCitation } from '@/schemas/decisions';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DecisionModal } from '@/components/decisions/DecisionModal';
import { PolicyRAGDrawer } from '@/components/compliance/PolicyRAGDrawer';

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
      <div className="pb-5 border-b border-stone-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Scale className="w-4 h-4 text-orange-600" />
            <span className="font-mono text-[10px] text-orange-600 uppercase font-semibold tracking-widest">
              FOUR-EYES OVERSIGHT // RULE 2 &amp; RULE 5
            </span>
          </div>
          <h1 className="font-sans font-bold text-2xl sm:text-3xl text-stone-900 tracking-tight">
            Decision Governance Center
          </h1>
          <p className="font-body text-xs sm:text-sm text-stone-500 mt-1">
            Review, sign off, or escalate Bayesian recommendations under verified human oversight
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="risk" className="gap-2 py-1 px-3 text-xs">
            <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
            <span>{pendingCases.length} PENDING HUMAN REVIEWS</span>
          </Badge>
        </div>
      </div>

      {/* Pending Decision Queue */}
      <div className="space-y-4">
        <h2 className="font-sans font-bold text-lg text-stone-900 flex items-center gap-2">
          <Layers className="w-4.5 h-4.5 text-stone-700" />
          <span>Active Review Dockets</span>
        </h2>

        {pendingCases.length === 0 ? (
          <div className="p-8 rounded-xl bg-white border border-stone-200 text-center font-mono text-xs text-stone-400 shadow-xs">
            All assigned dockets have been signed off. No pending human reviews.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {pendingCases.map((docket) => (
              <div
                key={docket.id}
                className="p-5 rounded-xl bg-white border border-stone-200/90 shadow-xs hover:border-stone-300 hover:shadow-sm space-y-4 flex flex-col justify-between transition-all font-mono text-xs"
              >
                {/* Docket Header */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-orange-600 text-sm font-mono">{docket.id}</span>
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
                  <h3 className="font-sans font-bold text-base text-stone-900">
                    {docket.targetEntityName}
                  </h3>
                </div>

                {/* Risk & Recommendation Metrics */}
                <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/80 shadow-2xs flex items-center justify-between">
                  <div>
                    <span className="text-[9px] text-stone-500 uppercase font-semibold tracking-wider block">
                      Deterministic Confidence
                    </span>
                    <span className="text-2xl font-bold text-red-600 font-display">
                      {(docket.noisyOrScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-stone-500 uppercase font-semibold tracking-wider block">
                      Recommended Action
                    </span>
                    <Badge variant="risk" size="sm" className="mt-1">
                      {docket.recommendation}
                    </Badge>
                  </div>
                </div>

                {/* Evidence Summaries */}
                {docket.evidenceSummary.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-stone-500 uppercase font-semibold tracking-wider block">
                      Correlated Graph Evidence
                    </span>
                    <div className="space-y-1.5">
                      {docket.evidenceSummary.map((ev, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-lg bg-stone-50/70 border border-stone-200/60 flex items-center justify-between text-[11px]"
                        >
                          <span className="text-stone-800 font-medium truncate max-w-[240px] font-sans">{ev.title}</span>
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
                    <span className="text-[10px] text-stone-500 uppercase font-semibold tracking-wider block">
                      Policy RAG Citations (ChromaDB)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {docket.policies.map((pol) => (
                        <button
                          key={pol.id}
                          type="button"
                          onClick={() => setActiveCitation(pol)}
                          className="px-2 py-1 rounded-md bg-stone-50 border border-stone-200 text-stone-700 hover:bg-stone-100 transition-colors text-[10px] font-medium flex items-center gap-1.5 shadow-2xs"
                        >
                          <BookOpen className="w-3 h-3 text-stone-500" />
                          <span>{pol.id}</span>
                          <span className="text-stone-400 font-mono">({(pol.similarity * 100).toFixed(0)}%)</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-100">
                  <Link to={`/app/investigation/${docket.id}`}>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="gap-1.5 text-xs font-mono"
                    >
                      <Network className="w-3.5 h-3.5 text-stone-500" />
                      <span>Investigate Graph</span>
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
      <div className="space-y-4 pt-6 border-t border-stone-200">
        <h2 className="font-sans font-bold text-lg text-stone-900 flex items-center gap-2">
          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
          <span>Executed &amp; Resolved Decisions</span>
        </h2>

        {resolvedCases.length === 0 ? (
          <div className="p-6 rounded-xl bg-white border border-stone-200 text-center font-mono text-xs text-stone-400 shadow-xs">
            No signed decisions recorded yet in this session.
          </div>
        ) : (
          <div className="rounded-xl bg-white border border-stone-200/90 shadow-xs overflow-hidden font-mono text-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50/75 font-mono text-[11px] uppercase tracking-wider text-stone-600 font-semibold">
                    <th className="p-3.5">Case ID</th>
                    <th className="p-3.5">Target Entity</th>
                    <th className="p-3.5">Final Action</th>
                    <th className="p-3.5">Confidence</th>
                    <th className="p-3.5">Resolved By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 bg-white">
                  {resolvedCases.map((rc) => (
                    <tr key={rc.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="p-3.5 font-bold text-xs text-orange-600">{rc.id}</td>
                      <td className="p-3.5 font-semibold text-stone-900 font-sans">{rc.targetEntityName}</td>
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
                          {rc.status}
                        </Badge>
                      </td>
                      <td className="p-3.5 font-bold text-xs">
                        {(rc.noisyOrScore * 100).toFixed(1)}%
                      </td>
                      <td className="p-3.5 text-stone-500 font-medium">{rc.assignedTo}</td>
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
