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
      <div className="pb-5 border-b-2 border-[#121110] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Scale className="w-4 h-4 text-[#FF4A1C]" />
            <span className="font-mono text-[10px] text-[#FF4A1C] uppercase font-bold tracking-widest">
              FOUR-EYES OVERSIGHT // RULE 2 &amp; RULE 5
            </span>
          </div>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-[#121110]">
            Decision Governance Center
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#57534E] mt-1 font-medium">
            Review, sign off, or escalate Bayesian recommendations under verified human oversight
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="risk" className="gap-2 py-1.5 px-3.5 text-xs shadow-[2px_2px_0px_#DC2626]">
            <ShieldAlert className="w-3.5 h-3.5 text-[#DC2626]" />
            <span>{pendingCases.length} PENDING HUMAN REVIEWS</span>
          </Badge>
        </div>
      </div>

      {/* Pending Decision Queue */}
      <div className="space-y-4">
        <h2 className="font-display font-black text-xl text-[#121110] flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#FF4A1C]" />
          <span>Active Review Dockets</span>
        </h2>

        {pendingCases.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] text-center font-mono text-xs text-text-muted shadow-[4px_4px_0px_#121110]">
            All assigned dockets have been signed off. No pending human reviews.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {pendingCases.map((docket) => (
              <div
                key={docket.id}
                className="p-5 rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[6px_6px_0px_#121110] hover:shadow-[8px_8px_0px_#FF4A1C] hover:-translate-y-0.5 space-y-4 flex flex-col justify-between transition-all font-mono text-xs"
              >
                {/* Docket Header */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-[#FF4A1C] text-sm">{docket.id}</span>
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
                  <h3 className="font-display font-black text-lg text-[#121110]">
                    {docket.targetEntityName}
                  </h3>
                </div>

                {/* Risk & Recommendation Metrics */}
                <div className="p-4 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] flex items-center justify-between">
                  <div>
                    <span className="text-[9px] text-text-muted uppercase font-bold tracking-wider block">
                      Deterministic Confidence
                    </span>
                    <span className="text-3xl font-black text-[#DC2626] font-display">
                      {(docket.noisyOrScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-text-muted uppercase font-bold tracking-wider block">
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
                    <span className="text-[10px] text-text-muted uppercase font-bold tracking-wider block">
                      Correlated Graph Evidence
                    </span>
                    <div className="space-y-1.5">
                      {docket.evidenceSummary.map((ev, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-xl bg-white border border-[#121110] shadow-[1px_1px_0px_#121110] flex items-center justify-between text-[11px]"
                        >
                          <span className="text-[#121110] font-bold truncate max-w-[240px]">{ev.title}</span>
                          <span className="text-[#DC2626] font-black shrink-0">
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
                    <span className="text-[10px] text-text-muted uppercase font-bold tracking-wider block">
                      Policy RAG Citations (ChromaDB)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {docket.policies.map((pol) => (
                        <button
                          key={pol.id}
                          type="button"
                          onClick={() => setActiveCitation(pol)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-[#121110] text-[#121110] hover:bg-[#FF4A1C] hover:text-white transition-colors text-[10px] font-bold flex items-center gap-1.5 shadow-[1px_1px_0px_#121110]"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#FF4A1C]" />
                          <span>{pol.id}</span>
                          <span className="text-[#121110]/50 font-mono">({(pol.similarity * 100).toFixed(0)}%)</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-3 border-t-1.5 border-[#121110]/20">
                  <Link to={`/app/investigation/${docket.id}`}>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="gap-1.5 text-xs font-mono"
                    >
                      <Network className="w-3.5 h-3.5 text-[#FF4A1C]" />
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
      <div className="space-y-4 pt-6 border-t-2 border-[#121110]">
        <h2 className="font-display font-black text-xl text-[#121110] flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
          <span>Executed &amp; Resolved Decisions</span>
        </h2>

        {resolvedCases.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] text-center font-mono text-xs text-text-muted shadow-[4px_4px_0px_#121110]">
            No signed decisions recorded yet in this session.
          </div>
        ) : (
          <div className="rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[6px_6px_0px_#121110] overflow-hidden font-mono text-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-[#121110] bg-white font-mono text-[11px] uppercase tracking-wider text-[#121110] font-black">
                    <th className="p-4">Case ID</th>
                    <th className="p-4">Target Entity</th>
                    <th className="p-4">Final Action</th>
                    <th className="p-4">Confidence</th>
                    <th className="p-4">Resolved By</th>
                  </tr>
                </thead>
                <tbody className="divide-y-1.5 divide-[#121110]/15 bg-[#FAF7F0]">
                  {resolvedCases.map((rc) => (
                    <tr key={rc.id} className="hover:bg-white transition-colors">
                      <td className="p-4 font-black text-xs text-[#FF4A1C]">{rc.id}</td>
                      <td className="p-4 font-bold text-[#121110]">{rc.targetEntityName}</td>
                      <td className="p-4">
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
                      <td className="p-4 font-black text-xs">
                        {(rc.noisyOrScore * 100).toFixed(1)}%
                      </td>
                      <td className="p-4 text-text-muted font-bold">{rc.assignedTo}</td>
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
