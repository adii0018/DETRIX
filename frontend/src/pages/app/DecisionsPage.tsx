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
    <div className="space-y-6 max-w-7xl mx-auto pb-6">
      {/* Page Header */}
      <div className="pb-4 border-b border-border-dark flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Scale className="w-6 h-6 text-neon-cyan" />
            <h1 className="font-display font-bold text-2xl text-text-main">
              Decision Governance Center
            </h1>
          </div>
          <p className="font-body text-xs text-text-muted mt-1">
            Review, sign off, or escalate Bayesian recommendations under verified human oversight (Rule 2 &amp; Rule 5)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="risk" className="gap-1.5 py-1 px-3">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>{pendingCases.length} PENDING HUMAN REVIEWS</span>
          </Badge>
        </div>
      </div>

      {/* Pending Decision Queue */}
      <div className="space-y-4">
        <h2 className="font-display font-semibold text-lg text-text-main flex items-center gap-2">
          <Layers className="w-4 h-4 text-warning-amber" />
          <span>Active Review Dockets</span>
        </h2>

        {pendingCases.length === 0 ? (
          <div className="p-8 rounded-xl bg-surface border border-border-dark text-center font-mono text-xs text-text-muted">
            All assigned dockets have been signed off. No pending human reviews.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {pendingCases.map((docket) => (
              <div
                key={docket.id}
                className="p-5 rounded-xl bg-surface border border-border-dark space-y-4 flex flex-col justify-between hover:border-border-dark/80 transition-all font-mono text-xs"
              >
                {/* Docket Header */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-neon-cyan text-sm">{docket.id}</span>
                      <Badge variant="entity" entityType="account">
                        {docket.targetAccount}
                      </Badge>
                    </div>
                    <Badge
                      variant={docket.priority === 'CRITICAL' ? 'risk' : 'warning'}
                      size="sm"
                    >
                      {docket.priority}
                    </Badge>
                  </div>
                  <h3 className="font-display font-bold text-base text-text-main">
                    {docket.targetEntityName}
                  </h3>
                </div>

                {/* Risk & Recommendation Metrics */}
                <div className="p-3.5 rounded-lg bg-deep-space border border-border-dark flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-text-muted uppercase block">
                      Deterministic Confidence
                    </span>
                    <span className="text-2xl font-black text-critical-red font-display">
                      {(docket.noisyOrScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-text-muted uppercase block">
                      Recommended Action
                    </span>
                    <Badge variant="risk" size="sm">
                      {docket.recommendation}
                    </Badge>
                  </div>
                </div>

                {/* Evidence Summaries */}
                {docket.evidenceSummary.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-text-muted uppercase font-bold block">
                      Correlated Graph Evidence
                    </span>
                    <div className="space-y-1">
                      {docket.evidenceSummary.map((ev, idx) => (
                        <div
                          key={idx}
                          className="p-2 rounded bg-deep-space/60 border border-border-dark flex items-center justify-between text-[11px]"
                        >
                          <span className="text-text-main truncate max-w-[240px]">{ev.title}</span>
                          <span className="text-warning-amber font-semibold shrink-0">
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
                    <span className="text-[10px] text-text-muted uppercase font-bold block">
                      Policy RAG Citations (ChromaDB)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {docket.policies.map((pol) => (
                        <button
                          key={pol.id}
                          type="button"
                          onClick={() => setActiveCitation(pol)}
                          className="px-2 py-1 rounded bg-deep-space border border-neon-cyan/40 text-neon-cyan hover:bg-neon-cyan/10 transition-colors text-[10px] flex items-center gap-1"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>{pol.id} ({(pol.similarity * 100).toFixed(0)}%)</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-3 border-t border-border-dark gap-2">
                  <Link to={`/app/investigation/${docket.id}`}>
                    <Button variant="secondary" size="sm" className="gap-1.5">
                      <Network className="w-3.5 h-3.5 text-neon-cyan" />
                      <span>Graph Forensics</span>
                    </Button>
                  </Link>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setSelectedCaseForDecision(docket)}
                    className="gap-1.5"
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

      {/* Resolved / Historical Decisions */}
      <div className="space-y-4 pt-6 border-t border-border-dark">
        <h2 className="font-display font-semibold text-lg text-text-main flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-success-green" />
          <span>Executed &amp; Resolved Decisions</span>
        </h2>

        <div className="rounded-lg bg-surface border border-border-dark overflow-hidden font-mono text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-dark bg-surface-light/40 font-nav text-[11px] uppercase tracking-wider text-text-muted">
                <th className="p-3.5">Docket</th>
                <th className="p-3.5">Target Entity</th>
                <th className="p-3.5">Risk Score</th>
                <th className="p-3.5">Decision Status</th>
                <th className="p-3.5">Assigned To</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-dark">
              {resolvedCases.map((c) => (
                <tr key={c.id} className="hover:bg-surface-light/30 transition-colors">
                  <td className="p-3.5 font-bold text-neon-cyan">{c.id}</td>
                  <td className="p-3.5 text-text-main font-semibold">{c.targetEntityName}</td>
                  <td className="p-3.5 font-bold">{(c.noisyOrScore * 100).toFixed(1)}%</td>
                  <td className="p-3.5">
                    <Badge
                      variant={
                        c.status === 'FROZEN'
                          ? 'risk'
                          : c.status === 'SAR_FILED'
                            ? 'warning'
                            : c.status === 'ESCALATED'
                              ? 'info'
                              : 'cleared'
                      }
                      size="sm"
                    >
                      {c.status}
                    </Badge>
                  </td>
                  <td className="p-3.5 text-text-muted">{c.assignedTo}</td>
                  <td className="p-3.5 text-right">
                    <Link to={`/app/investigation/${c.id}`}>
                      <Button variant="ghost" size="sm">
                        View Dossier
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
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

      {/* Policy Citation Drawer */}
      <PolicyRAGDrawer
        citation={activeCitation}
        onClose={() => setActiveCitation(null)}
      />
    </div>
  );
};
