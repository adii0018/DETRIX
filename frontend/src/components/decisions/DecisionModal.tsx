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
      className="fixed inset-0 z-50 bg-[#121110]/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF7F0] border-2 border-[#121110] rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-[8px_8px_0px_#121110] font-mono text-xs"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b-1.5 border-[#121110]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border-1.5 border-[#121110] flex items-center justify-center text-[#FF4A1C] shadow-[2px_2px_0px_#121110]">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                  FOUR-EYES GOVERNANCE SIGN-OFF
                </span>
                <Badge variant="risk">RULE 5 COMPLIANT</Badge>
              </div>
              <h2 className="font-display font-black text-base text-[#121110]">
                Case Decision: <span className="text-[#FF4A1C]">{caseDocket.id}</span>
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-main hover:bg-[#E7E2D5] border border-transparent hover:border-[#121110] transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Case Context Summary */}
        <div className="p-4 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] text-text-muted uppercase font-bold tracking-wider">Target Entity</span>
              <p className="text-[#121110] font-black text-sm">{caseDocket.targetEntityName}</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-text-muted uppercase font-bold tracking-wider">Bayesian Confidence</span>
              <span className="text-xl font-black text-[#DC2626] font-display block">
                {(caseDocket.noisyOrScore * 100).toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="text-[11px] text-text-muted flex items-center gap-1.5 pt-1.5 border-t border-[#121110]/15">
            <Info className="w-3.5 h-3.5 text-[#FF4A1C]" />
            <span>Agent Recommended: <strong>{caseDocket.recommendation}</strong> (Mandates human verification)</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Action Selection */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold tracking-wider text-text-muted block">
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
                    className={`p-3 rounded-xl border-1.5 text-left transition-all cursor-pointer relative ${
                      isSelected
                        ? 'border-[#121110] bg-white text-[#121110] shadow-[3px_3px_0px_#FF4A1C] -translate-y-0.5'
                        : 'border-[#121110]/30 bg-white/60 text-text-muted hover:border-[#121110] hover:text-[#121110]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-black text-xs text-[#121110]">{opt.label}</span>
                      {blocked ? (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#FEF2F2] text-[#DC2626] border border-[#DC2626] font-bold">
                          REQ L2
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold text-text-muted px-1.5 py-0.5 rounded bg-[#FAF7F0] border border-[#121110]/20">
                          {opt.minRole}+
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-text-muted leading-tight">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RBAC Restriction Alert */}
          {isRestrictedForL1 && (
            <div className="p-3.5 rounded-xl bg-[#FFFBEB] border-1.5 border-[#D97706] text-[#92400E] space-y-1.5 shadow-[2px_2px_0px_#D97706]">
              <div className="flex items-center gap-2 font-bold text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Role Restriction: FRAUD_ANALYST_L1</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Under DETRIX Governance, L1 analysts cannot execute direct asset freezes or SAR filings.
                Please select <strong className="text-[#121110]">Escalate to Senior L2</strong> to forward
                the dossier for dual-investigator approval.
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setSelectedAction('ESCALATE_L2')}
                className="mt-1 font-mono text-xs gap-1"
              >
                <ArrowUpRight className="w-3.5 h-3.5 text-[#FF4A1C]" />
                <span>Switch to Escalate to L2</span>
              </Button>
            </div>
          )}

          {/* Justification Text Area */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="decision-rationale" className="text-[10px] uppercase font-bold tracking-wider text-text-muted">
                Regulatory Justification &amp; Findings (Min 15 chars)
              </label>
              <span className={`text-[10px] font-bold ${rationale.length >= 15 ? 'text-[#16A34A]' : 'text-text-muted'}`}>
                {rationale.length}/15 min
              </span>
            </div>
            <textarea
              id="decision-rationale"
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              rows={3}
              placeholder="Detail factual forensic findings: e.g. Correlated 3-hop cycle #find_cycles_v2 and device sharing nexus..."
              className="w-full p-3 bg-white border-1.5 border-[#121110] rounded-xl text-xs font-mono text-[#121110] shadow-[2px_2px_0px_#121110] focus:outline-none focus:border-[#FF4A1C] focus:shadow-[3px_3px_0px_#FF4A1C]"
            />
          </div>

          {/* Compliance Confirmation Checkbox */}
          <div className="p-3.5 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110]">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={policyConfirmed}
                onChange={(e) => setPolicyConfirmed(e.target.checked)}
                className="mt-0.5 rounded border-[#121110] text-[#FF4A1C] focus:ring-[#FF4A1C] cursor-pointer"
              />
              <span className="text-[11px] text-text-muted leading-relaxed font-bold">
                I verify that this decision is based on verified TigerGraph topological evidence and complies with
                AML-RULE-2026 guidelines. This action will be cryptographically chained into the immutable SHA-256 audit trail.
              </span>
            </label>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border-1.5 border-[#DC2626] text-[#DC2626] text-xs font-bold">
              {errorMessage}
            </div>
          )}

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t-1.5 border-[#121110]">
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
