import React, { useState } from 'react';
import {
  CheckCircle2,
  ShieldAlert,
  Hash,
  FileCode,
  X,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react';
import { useCaseStore } from '@/stores/useCaseStore';
import { AuditLogEntry } from '@/schemas/decisions';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export const AuditLogsPage: React.FC = () => {
  const { auditLogs, verifyChainIntegrity } = useCaseStore();
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(null);
  const [verificationResult, setVerificationResult] = useState<{
    verified: boolean;
    brokenAtSeq?: number;
  }>({ verified: true });
  const [verifying, setVerifying] = useState(false);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const handleVerify = async () => {
    setVerifying(true);
    const result = await verifyChainIntegrity();
    setVerificationResult({
      verified: result.isValid,
      brokenAtSeq: result.brokenAtSeq,
    });
    setVerifying(false);
  };

  const handleCopy = (hash: string) => {
    navigator.clipboard?.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 1500);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-6">
      {/* Page Header */}
      <div className="pb-4 border-b border-border-dark flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Hash className="w-6 h-6 text-neon-cyan" />
            <h1 className="font-display font-bold text-2xl text-text-main">
              Immutable Forensic Audit Trail
            </h1>
          </div>
          <p className="font-body text-xs text-text-muted mt-1">
            Append-only, cryptographically linked SHA-256 hash chain detecting any forensic tampering (Rule 2 &amp; Rule 5)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {verificationResult.verified ? (
            <Badge variant="success" className="gap-1.5 py-1 px-3">
              <CheckCircle2 className="w-3.5 h-3.5 text-success-green" />
              <span>SHA-256 CHAIN: 100% VALID</span>
            </Badge>
          ) : (
            <Badge variant="risk" className="gap-1.5 py-1 px-3">
              <ShieldAlert className="w-3.5 h-3.5 text-critical-red" />
              <span>CHAIN INTEGRITY BROKEN AT #{verificationResult.brokenAtSeq}</span>
            </Badge>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={handleVerify}
            disabled={verifying}
            className="font-mono text-xs gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${verifying ? 'animate-spin' : ''}`} />
            <span>Verify Integrity</span>
          </Button>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="rounded-xl bg-surface border border-border-dark overflow-hidden font-mono text-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border-dark bg-surface-light/40 font-nav text-[11px] uppercase tracking-wider text-text-muted">
              <th className="p-3.5">Seq #</th>
              <th className="p-3.5">Action Executed</th>
              <th className="p-3.5">Actor &amp; RBAC Role</th>
              <th className="p-3.5">Case Docket</th>
              <th className="p-3.5">Previous SHA-256 Block</th>
              <th className="p-3.5">Entry Hash Signature</th>
              <th className="p-3.5 text-right">Timestamp (UTC)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-dark">
            {auditLogs.map((entry) => (
              <tr
                key={entry.seq}
                onClick={() => setSelectedEntry(entry)}
                className="hover:bg-surface-light/30 transition-colors cursor-pointer group"
              >
                <td className="p-3.5 font-bold text-neon-cyan">#{entry.seq}</td>
                <td className="p-3.5">
                  <span
                    className={`font-semibold ${
                      entry.action === 'FREEZE_ASSETS'
                        ? 'text-critical-red'
                        : entry.action === 'FILE_SAR'
                          ? 'text-warning-amber'
                          : 'text-text-main'
                    }`}
                  >
                    {entry.action}
                  </span>
                </td>
                <td className="p-3.5">
                  <div className="space-y-0.5">
                    <span className="text-text-main block">{entry.actorEmail}</span>
                    <span className="text-[10px] text-text-muted">{entry.actorRole}</span>
                  </div>
                </td>
                <td className="p-3.5 text-neon-cyan font-bold">{entry.caseId}</td>
                <td className="p-3.5 text-text-muted/60 text-[10px]">
                  {entry.prevHash.substring(0, 16)}...
                </td>
                <td className="p-3.5 text-success-green text-[10px]">
                  {entry.entryHash.substring(0, 16)}...
                </td>
                <td className="p-3.5 text-right text-text-muted text-[11px]">
                  {entry.timestamp.replace('T', ' ').substring(0, 19)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Raw Payload Inspection Modal */}
      {selectedEntry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Audit Block Inspection"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-surface border border-border-dark rounded-xl max-w-xl w-full p-6 space-y-4 font-mono text-xs shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-border-dark">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-neon-cyan" />
                <h2 className="font-display font-bold text-base text-text-main">
                  Audit Block #{selectedEntry.seq}: <span className="text-neon-cyan">{selectedEntry.id}</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                className="p-1 rounded text-text-muted hover:text-text-main"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-[10px] uppercase text-text-muted block">Regulatory Rationale</span>
                <p className="text-text-main p-2.5 rounded bg-deep-space border border-border-dark mt-1 leading-relaxed">
                  {selectedEntry.rationale}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase text-text-muted block">Entry SHA-256 Hash</span>
                <div className="p-2.5 rounded bg-deep-space border border-border-dark flex items-center justify-between mt-1 text-success-green break-all text-[11px]">
                  <span>{selectedEntry.entryHash}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedEntry.entryHash)}
                    className="p-1 text-text-muted hover:text-text-main ml-2 shrink-0"
                    title="Copy Hash"
                  >
                    {copiedHash === selectedEntry.entryHash ? (
                      <Check className="w-3.5 h-3.5 text-success-green" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase text-text-muted block">Parent Block SHA-256 (prevHash)</span>
                <p className="text-text-muted/80 p-2.5 rounded bg-deep-space border border-border-dark mt-1 break-all text-[11px]">
                  {selectedEntry.prevHash}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase text-text-muted block">Metadata &amp; Policy Trace</span>
                <pre className="p-2.5 rounded bg-deep-space border border-border-dark mt-1 overflow-x-auto text-[11px] text-neon-cyan">
                  {JSON.stringify(selectedEntry.metadata, null, 2)}
                </pre>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-border-dark">
              <Button variant="secondary" size="sm" onClick={() => setSelectedEntry(null)}>
                Close Block
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
