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
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Page Header */}
      <div className="pb-5 border-b-2 border-[#121110] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Hash className="w-4 h-4 text-[#FF4A1C]" />
            <span className="font-mono text-[10px] text-[#FF4A1C] uppercase font-bold tracking-widest">
              CRYPTOGRAPHIC PROVENANCE // RULE 9 IMMUTABLE AUDIT TRAIL
            </span>
          </div>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-[#121110]">
            Immutable Forensic Audit Trail
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#57534E] mt-1 font-medium">
            Append-only, cryptographically linked SHA-256 hash chain detecting any forensic tampering
          </p>
        </div>

        <div className="flex items-center gap-3">
          {verificationResult.verified ? (
            <Badge variant="success" className="gap-2 py-1.5 px-3.5 text-xs shadow-[2px_2px_0px_#16A34A]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
              <span>SHA-256 CHAIN: 100% VALID</span>
            </Badge>
          ) : (
            <Badge variant="critical" className="gap-2 py-1.5 px-3.5 text-xs shadow-[2px_2px_0px_#DC2626]">
              <ShieldAlert className="w-3.5 h-3.5 text-[#DC2626]" />
              <span>INTEGRITY BROKEN AT #{verificationResult.brokenAtSeq}</span>
            </Badge>
          )}

          <Button
            variant="secondary"
            size="sm"
            onClick={handleVerify}
            disabled={verifying}
            className="font-mono text-xs gap-1.5 shadow-[2px_2px_0px_#121110]"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#FF4A1C] ${verifying ? 'animate-spin' : ''}`} />
            <span>Verify Integrity</span>
          </Button>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[6px_6px_0px_#121110] overflow-hidden font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-[#121110] bg-white font-mono text-[11px] uppercase tracking-wider text-[#121110] font-black">
                <th className="p-4">Seq #</th>
                <th className="p-4">Action Executed</th>
                <th className="p-4">Actor &amp; RBAC Role</th>
                <th className="p-4">Case Docket</th>
                <th className="p-4">Previous SHA-256 Block</th>
                <th className="p-4">Entry Hash Signature</th>
                <th className="p-4 text-right">Timestamp (UTC)</th>
              </tr>
            </thead>
            <tbody className="divide-y-1.5 divide-[#121110]/15 bg-[#FAF7F0]">
              {auditLogs.map((entry) => (
                <tr
                  key={entry.seq}
                  onClick={() => setSelectedEntry(entry)}
                  className="hover:bg-white transition-colors cursor-pointer group"
                >
                  <td className="p-4 font-black text-xs text-[#FF4A1C]">#{entry.seq}</td>
                  <td className="p-4">
                    <span
                      className={`font-black text-xs ${
                        entry.action === 'FREEZE_ASSETS'
                          ? 'text-[#DC2626]'
                          : entry.action === 'FILE_SAR'
                          ? 'text-[#D97706]'
                          : 'text-[#121110]'
                      }`}
                    >
                      {entry.action}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="space-y-0.5">
                      <span className="text-[#121110] font-bold block">{entry.actorEmail}</span>
                      <span className="text-[10px] text-text-muted">{entry.actorRole}</span>
                    </div>
                  </td>
                  <td className="p-4 text-[#FF4A1C] font-bold">{entry.caseId}</td>
                  <td className="p-4 text-text-muted text-[10px] font-mono">
                    {entry.prevHash.substring(0, 16)}...
                  </td>
                  <td className="p-4 text-[#16A34A] text-[10px] font-mono font-bold">
                    {entry.entryHash.substring(0, 16)}...
                  </td>
                  <td className="p-4 text-right text-text-muted text-[11px]">
                    {entry.timestamp.replace('T', ' ').substring(0, 19)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Raw Payload Inspection Modal */}
      {selectedEntry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Audit Block Inspection"
          className="fixed inset-0 z-50 bg-[#121110]/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setSelectedEntry(null)}
        >
          <div
            className="bg-[#FAF7F0] border-2 border-[#121110] rounded-2xl max-w-xl w-full p-6 space-y-4 font-mono text-xs shadow-[8px_8px_0px_#121110]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3.5 border-b-1.5 border-[#121110]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white border border-[#121110] flex items-center justify-center text-[#FF4A1C] shadow-[1px_1px_0px_#121110]">
                  <FileCode className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    IMMUTABLE HASH BLOCK VERIFIER
                  </span>
                  <h2 className="font-display font-black text-sm text-[#121110]">
                    Block #{selectedEntry.seq}: <span className="text-[#FF4A1C]">{selectedEntry.id}</span>
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                className="p-1.5 rounded-lg text-text-muted hover:text-text-main hover:bg-[#E7E2D5] border border-transparent hover:border-[#121110] transition-colors"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Block Metadata */}
            <div className="p-4 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-text-muted uppercase font-bold">Action Executed:</span>
                <span className="font-black text-[#121110]">{selectedEntry.action}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-text-muted uppercase font-bold">Authorized By:</span>
                <span className="text-[#121110] font-bold">{selectedEntry.actorEmail} ({selectedEntry.actorRole})</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-text-muted uppercase font-bold">Timestamp:</span>
                <span className="text-[#121110]">{selectedEntry.timestamp}</span>
              </div>
            </div>

            {/* Hashes */}
            <div className="space-y-2">
              <div>
                <span className="text-[10px] text-text-muted uppercase font-bold block mb-1">
                  Previous SHA-256 Hash Block:
                </span>
                <div className="p-2.5 rounded-xl bg-white border border-[#121110] flex items-center justify-between text-[11px] text-[#57534E] break-all">
                  <span>{selectedEntry.prevHash}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedEntry.prevHash)}
                    className="p-1 hover:text-[#121110] ml-2 shrink-0 cursor-pointer"
                  >
                    {copiedHash === selectedEntry.prevHash ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-text-muted uppercase font-bold block mb-1">
                  Block Entry Hash Signature:
                </span>
                <div className="p-2.5 rounded-xl bg-white border border-[#121110] flex items-center justify-between text-[11px] text-[#16A34A] font-bold break-all">
                  <span>{selectedEntry.entryHash}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedEntry.entryHash)}
                    className="p-1 hover:text-[#121110] ml-2 shrink-0 cursor-pointer"
                  >
                    {copiedHash === selectedEntry.entryHash ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Raw Payload JSON */}
            <div>
              <span className="text-[10px] text-text-muted uppercase font-bold block mb-1">
                Cryptographic Block Payload (Immutable):
              </span>
              <pre className="p-3.5 rounded-xl bg-white border-1.5 border-[#121110] text-[11px] overflow-x-auto text-[#121110] max-h-40">
                {JSON.stringify(selectedEntry.metadata, null, 2)}
              </pre>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="secondary" size="sm" onClick={() => setSelectedEntry(null)}>
                Close Inspector
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
