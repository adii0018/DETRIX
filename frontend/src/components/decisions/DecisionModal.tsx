import React, { useState } from 'react';
import {
  Scale,
  Lock,
  FileCheck,
  AlertTriangle,
  ArrowUpRight,
  Info,
  X,
} from 'lucide-react';
import { CaseDocket, DecisionAction } from '@/schemas/decisions';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCaseStore } from '@/stores/useCaseStore';
import { useToastStore } from '@/stores/useToastStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export interface DecisionModalProps {
  caseDocket: CaseDocket | null;
  isOpen: boolean;
  onClose: () => void;
}

const ACTION_OPTIONS: {
  action: DecisionAction;
  label: string;
  description: string;
  minRole: 'L1' | 'L2' | 'MANAGER';
}[] = [
  {
    action: 'FREEZE_ASSETS',
    label: 'Freeze Target Assets',
    description: 'Execute emergency banking hold on accounts under AML-RULE-2026',
    minRole: 'L2',
  },
  {
    action: 'FILE_SAR',
    label: 'Authorize SAR Filing',
    description: 'File FinCEN Suspicious Activity Report docket',
    minRole: 'L2',
  },
  {
    action: 'ESCALATE_L2',
    label: 'Escalate to Senior L2',
    description: 'Pass docket with evidence dossier to Senior Investigator',
    minRole: 'L1',
  },
  {
    action: 'REQUEST_MORE_INFO',
    label: 'Request Clarification',
    description: 'Solicit additional KYC documents and counterparty proof',
    minRole: 'L1',
  },
  {
    action: 'CLOSE_FALSE_POSITIVE',
    label: 'Dismiss as False Positive',
    description: 'Clear alerts and document legitimate business justification',
    minRole: 'L2',
  },
];

export const DecisionModal: React.FC<DecisionModalProps> = ({
  caseDocket,
  isOpen,
  onClose,
}) => {
  const { user } = useAuthStore();
  const { submitDecision } = useCaseStore();
  const toast = useToastStore();

  const [selectedAction, setSelectedAction] = useState<DecisionAction>(
    caseDocket?.recommendation || 'ESCALATE_L2'
  );
  const [rationale, setRationale] = useState('');
  const [policyConfirmed, setPolicyConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen || !caseDocket) return null;

  const isL1 = user?.role === 'FRAUD_ANALYST_L1';
  const selectedConfig = ACTION_OPTIONS.find((opt) => opt.action === selectedAction);
  const isRestrictedForL1 =
    isL1 && (selectedAction === 'FREEZE_ASSETS' || selectedAction === 'FILE_SAR' || selectedAction === 'CLOSE_FALSE_POSITIVE');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (rationale.trim().length < 15) {
      setErrorMessage('Rationale must be at least 15 characters long.');
      return;
    }

    if (!policyConfirmed) {
      setErrorMessage('You must confirm the compliance checklist before submitting.');
      return;
    }

    if (isRestrictedForL1) {
      setErrorMessage(
        'Permission Denied: L1 Analysts cannot execute high-risk actions. Please select "Escalate to Senior L2".'
      );
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage(null);

      const result = await submitDecision(
        {
          caseId: caseDocket.id,
          action: selectedAction,
          rationale: rationale.trim(),
          policyConfirmed: true,
        },
        user
      );

      toast.success(
        `Decision Recorded: ${selectedAction}`,
        `Audit block #${result.entry.seq} cryptographically chained.`
      );
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred while submitting decision.';
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Human-in-the-Loop Decision Modal"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-surface border border-border-dark rounded-xl max-w-2xl w-full p-6 space-y-5 shadow-2xl font-mono text-xs">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border-dark">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-warning-amber/10 border border-warning-amber/40 flex items-center justify-center text-warning-amber">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase text-text-muted">Human-in-the-Loop Sign-Off</span>
                <Badge variant="risk">RULE 5 VERIFIED</Badge>
              </div>
              <h2 className="font-display font-bold text-base text-text-main">
                Case Decision: <span className="text-neon-cyan">{caseDocket.id}</span>
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-text-muted hover:text-text-main transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Case Context Summary */}
        <div className="p-3.5 rounded-lg bg-deep-space border border-border-dark space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] text-text-muted uppercase">Target Entity</span>
              <p className="text-text-main font-semibold">{caseDocket.targetEntityName}</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-text-muted uppercase">Bayesian Confidence</span>
              <span className="text-lg font-bold text-critical-red font-display block">
                {(caseDocket.noisyOrScore * 100).toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="text-[11px] text-text-muted flex items-center gap-1.5 pt-1 border-t border-border-dark">
            <Info className="w-3.5 h-3.5 text-neon-cyan" />
            <span>Agent Recommended: {caseDocket.recommendation} (Requires human verification)</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Action Selection */}
          <div className="space-y-2">
            <label className="text-[11px] uppercase font-bold text-text-muted block">
              Authorized Action (Four-Eyes Principle)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ACTION_OPTIONS.map((opt) => {
                const isSelected = selectedAction === opt.action;
                const blocked = isL1 && opt.minRole === 'L2';

                return (
                  <button
                    key={opt.action}
                    type="button"
                    onClick={() => setSelectedAction(opt.action)}
                    className={`p-3 rounded-lg border text-left transition-all relative ${
                      isSelected
                        ? 'border-neon-cyan bg-neon-cyan/10 text-text-main shadow-xs'
                        : 'border-border-dark bg-deep-space text-text-muted hover:border-border-dark/80 hover:text-text-main'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-xs">{opt.label}</span>
                      {blocked ? (
                        <span className="text-[9px] px-1 py-0.5 rounded bg-amber-950/80 text-warning-amber border border-warning-amber/40">
                          REQ L2
                        </span>
                      ) : (
                        <span className="text-[9px] text-text-muted">{opt.minRole}+</span>
                      )}
                    </div>
                    <p className="text-[10px] text-text-muted/80 line-clamp-2">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RBAC Restriction Alert */}
          {isRestrictedForL1 && (
            <div className="p-3 rounded-lg bg-amber-950/50 border border-warning-amber/50 text-warning-amber space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Role Restriction: FRAUD_ANALYST_L1</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Under DETRIX Governance, L1 analysts cannot execute direct asset freezes or SAR filings.
                Please select <strong className="text-text-main">Escalate to Senior L2</strong> to forward
                the dossier for dual-investigator approval.
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setSelectedAction('ESCALATE_L2')}
                className="mt-1 font-mono text-xs gap-1"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>Switch to Escalate to L2</span>
              </Button>
            </div>
          )}

          {/* Justification Text Area */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="decision-rationale" className="text-[11px] uppercase font-bold text-text-muted">
                Regulatory Justification &amp; Findings (Min 15 chars)
              </label>
              <span className={`text-[10px] ${rationale.length >= 15 ? 'text-success-green' : 'text-text-muted'}`}>
                {rationale.length}/15 min
              </span>
            </div>
            <textarea
              id="decision-rationale"
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              rows={3}
              placeholder="Detail factual forensic findings: e.g. Correlated 3-hop cycle #find_cycles_v2 and device sharing nexus..."
              className="w-full p-2.5 bg-deep-space border border-border-dark rounded-md text-xs font-mono text-text-main focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan"
            />
          </div>

          {/* Compliance Confirmation Checkbox */}
          <div className="p-3 rounded-lg bg-surface-light border border-border-dark">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={policyConfirmed}
                onChange={(e) => setPolicyConfirmed(e.target.checked)}
                className="mt-0.5 rounded border-border-dark bg-deep-space text-neon-cyan focus:ring-neon-cyan cursor-pointer"
              />
              <span className="text-[11px] text-text-muted leading-relaxed">
                I verify that this decision is based on verified TigerGraph topological evidence and complies with
                AML-RULE-2026 guidelines. This action will be cryptographically chained into the immutable audit trail.
              </span>
            </label>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-2.5 rounded bg-red-950/50 border border-critical-red text-critical-red text-xs">
              {errorMessage}
            </div>
          )}

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-border-dark">
            <Button type="button" variant="secondary" size="sm" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant={selectedAction === 'FREEZE_ASSETS' ? 'danger' : 'primary'}
              size="sm"
              disabled={submitting || isRestrictedForL1 || rationale.trim().length < 15 || !policyConfirmed}
              className="gap-1.5"
            >
              {selectedAction === 'FREEZE_ASSETS' ? <Lock className="w-3.5 h-3.5" /> : <FileCheck className="w-3.5 h-3.5" />}
              <span>{submitting ? 'Signing Audit Block...' : `Authorize ${selectedConfig?.label}`}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
