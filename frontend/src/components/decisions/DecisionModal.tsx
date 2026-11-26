import React, { useState } from 'react';
import {
  Scale,
  Lock,
  AlertTriangle,
  ArrowUpRight,
  Info,
  X,
  ShieldCheck,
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
    description: 'File FinCEN Suspicious Activity Report docket with provenance',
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
    label: 'Dismiss False Positive',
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
      className="fixed inset-0 z-50 bg-stone-950/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white border border-stone-200 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl font-mono text-xs"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-stone-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-800 shadow-xs">
              <Scale className="w-5 h-5 text-stone-700" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                  FOUR-EYES GOVERNANCE SIGN-OFF
                </span>
                <Badge variant="risk">RULE 5 COMPLIANT</Badge>
              </div>
              <h2 className="font-sans font-bold text-base text-stone-900">
                Case Decision: <span className="text-orange-600 font-mono">{caseDocket.id}</span>
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Case Context Summary */}
        <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] text-stone-500 uppercase font-semibold tracking-wider">Target Entity</span>
              <p className="text-stone-900 font-bold text-sm font-sans">{caseDocket.targetEntityName}</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-stone-500 uppercase font-semibold tracking-wider">Bayesian Confidence</span>
              <span className="text-xl font-bold text-red-600 font-display block">
                {(caseDocket.noisyOrScore * 100).toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="text-[11px] text-stone-500 flex items-center gap-1.5 pt-1.5 border-t border-stone-200/70 font-body">
            <Info className="w-3.5 h-3.5 text-stone-400" />
            <span>Agent Recommended: <strong className="text-stone-800">{caseDocket.recommendation}</strong> (Mandates human verification)</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Action Selection */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-semibold tracking-wider text-stone-500 block">
              Authorized Action (Rule 5 Single Matrix)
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
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                      isSelected
                        ? 'border-stone-900 bg-white text-stone-900 shadow-sm ring-1 ring-stone-900'
                        : 'border-stone-200 bg-stone-50/50 text-stone-600 hover:border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-stone-900">{opt.label}</span>
                      {blocked ? (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-50 text-red-600 border border-red-200 font-bold">
                          REQ L2
                        </span>
                      ) : (
                        <span className="text-[9px] font-medium text-stone-500 px-1.5 py-0.5 rounded bg-white border border-stone-200">
                          {opt.minRole}+
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-stone-500 leading-tight font-body">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RBAC Restriction Alert */}
          {isRestrictedForL1 && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1.5 shadow-xs">
              <div className="flex items-center gap-2 font-semibold text-xs text-amber-800">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                <span>Role Restriction: FRAUD_ANALYST_L1</span>
              </div>
              <p className="text-[11px] leading-relaxed text-amber-800/90 font-body">
                Under DETRIX Governance, L1 analysts cannot execute direct asset freezes or SAR filings.
                Please select <strong className="text-amber-950 font-semibold">Escalate to Senior L2</strong> to forward
                the dossier for dual-investigator approval.
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setSelectedAction('ESCALATE_L2')}
                className="mt-1 font-mono text-xs gap-1"
              >
                <ArrowUpRight className="w-3.5 h-3.5 text-orange-600" />
                <span>Switch to Escalate to L2</span>
              </Button>
            </div>
          )}

          {/* Justification Text Area */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="decision-rationale" className="text-[10px] uppercase font-semibold tracking-wider text-stone-500">
                Regulatory Justification &amp; Findings (Min 15 chars)
              </label>
              <span className={`text-[10px] font-medium ${rationale.length >= 15 ? 'text-emerald-600' : 'text-stone-400'}`}>
                {rationale.length}/15 min
              </span>
            </div>
            <textarea
              id="decision-rationale"
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              rows={3}
              placeholder="Detail factual forensic findings: e.g. Correlated 3-hop cycle #find_cycles_v2 and device sharing nexus..."
              className="w-full p-3 bg-white border border-stone-200 rounded-xl text-xs font-mono text-stone-900 shadow-xs focus:outline-none focus:border-stone-400 focus:ring-1 focus:ring-stone-300 placeholder:text-stone-400"
            />
          </div>

          {/* Compliance Confirmation Checkbox */}
          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 shadow-xs">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={policyConfirmed}
                onChange={(e) => setPolicyConfirmed(e.target.checked)}
                className="mt-0.5 rounded border-stone-300 text-stone-900 focus:ring-stone-400 cursor-pointer"
              />
              <span className="text-[11px] text-stone-600 leading-relaxed font-medium font-body">
                I verify that this decision is based on verified TigerGraph topological evidence and complies with
                AML-RULE-2026 guidelines. This action will be cryptographically chained into the immutable SHA-256 audit trail.
              </span>
            </label>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {errorMessage}
            </div>
          )}

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-stone-100">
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
              {selectedAction === 'FREEZE_ASSETS' ? <Lock className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              <span>{submitting ? 'Signing Audit Block...' : `Authorize ${selectedConfig?.label}`}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
