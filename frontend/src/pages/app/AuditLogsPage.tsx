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
      <div className="pb-5 border-b border-stone-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Hash className="w-4 h-4 text-orange-600" />
            <span className="font-mono text-[10px] text-orange-600 uppercase font-semibold tracking-widest">
              CRYPTOGRAPHIC PROVENANCE // RULE 9 IMMUTABLE AUDIT TRAIL
            </span>
          </div>
          <h1 className="font-sans font-bold text-2xl sm:text-3xl text-stone-900 tracking-tight">
            Immutable Forensic Audit Trail
          </h1>
          <p className="font-body text-xs sm:text-sm text-stone-500 mt-1">
            Append-only, cryptographically linked SHA-256 hash chain detecting any forensic tampering
          </p>
        </div>

        <div className="flex items-center gap-3">
          {verificationResult.verified ? (
            <Badge variant="success" className="gap-2 py-1 px-3 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>SHA-256 CHAIN: 100% VALID</span>
            </Badge>
          ) : (
            <Badge variant="critical" className="gap-2 py-1 px-3 text-xs">
              <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
              <span>INTEGRITY BROKEN AT #{verificationResult.brokenAtSeq}</span>
            </Badge>
          )}

          <Button
            variant="secondary"
            size="sm"
            onClick={handleVerify}
            disabled={verifying}
            className="font-mono text-xs gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-stone-600 ${verifying ? 'animate-spin' : ''}`} />
            <span>Verify Integrity</span>
          </Button>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="rounded-xl bg-white border border-stone-200/90 shadow-xs overflow-hidden font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50/75 font-mono text-[11px] uppercase tracking-wider text-stone-600 font-semibold">
                <th className="p-3.5">Seq #</th>
                <th className="p-3.5">Action Executed</th>
                <th className="p-3.5">Actor &amp; RBAC Role</th>
                <th className="p-3.5">Case Docket</th>
                <th className="p-3.5">Previous SHA-256 Block</th>
                <th className="p-3.5">Entry Hash Signature</th>
                <th className="p-3.5 text-right">Timestamp (UTC)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {auditLogs.map((entry) => (
                <tr
                  key={entry.seq}
                  onClick={() => setSelectedEntry(entry)}
                  className="hover:bg-stone-50/60 transition-colors cursor-pointer group"
                >
                  <td className="p-3.5 font-bold text-xs text-orange-600">#{entry.seq}</td>
                  <td className="p-3.5">
                    <span
                      className={`font-semibold text-xs ${
                        entry.action === 'FREEZE_ASSETS'
                          ? 'text-red-600'
                          : entry.action === 'FILE_SAR'
                          ? 'text-amber-600'
                          : 'text-stone-900'
                      }`}
                    >
                      {entry.action}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <div className="space-y-0.5">
                      <span className="text-stone-900 font-medium block">{entry.actorEmail}</span>
                      <span className="text-[10px] text-stone-400">{entry.actorRole}</span>
                    </div>
                  </td>
                  <td className="p-3.5 text-stone-900 font-semibold">{entry.caseId}</td>
                  <td className="p-3.5 text-stone-400 text-[10px] font-mono">
                    {entry.prevHash.substring(0, 16)}...
                  </td>
                  <td className="p-3.5 text-emerald-600 text-[10px] font-mono font-medium">
                    {entry.entryHash.substring(0, 16)}...
                  </td>
                  <td className="p-3.5 text-right text-stone-400 text-[11px]">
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
          className="fixed inset-0 z-50 bg-stone-950/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setSelectedEntry(null)}
        >
          <div
            className="bg-white border border-stone-200 rounded-2xl max-w-xl w-full p-6 space-y-4 font-mono text-xs shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3.5 border-b border-stone-200">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-700 shadow-2xs">
                  <FileCode className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                    IMMUTABLE HASH BLOCK VERIFIER
                  </span>
                  <h2 className="font-sans font-bold text-sm text-stone-900">
                    Block #{selectedEntry.seq}: <span className="text-orange-600 font-mono">{selectedEntry.id}</span>
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Block Metadata */}
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-stone-500 uppercase font-semibold">Action Executed:</span>
                <span className="font-bold text-stone-900">{selectedEntry.action}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-stone-500 uppercase font-semibold">Authorized By:</span>
                <span className="text-stone-900 font-medium">{selectedEntry.actorEmail} ({selectedEntry.actorRole})</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-stone-500 uppercase font-semibold">Timestamp:</span>
                <span className="text-stone-700">{selectedEntry.timestamp}</span>
              </div>
            </div>

            {/* Hashes */}
            <div className="space-y-2">
              <div>
                <span className="text-[10px] text-stone-500 uppercase font-semibold block mb-1">
                  Previous SHA-256 Hash Block:
                </span>
                <div className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 flex items-center justify-between text-[11px] text-stone-600 break-all">
                  <span>{selectedEntry.prevHash}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedEntry.prevHash)}
                    className="p-1 hover:text-stone-900 ml-2 shrink-0 cursor-pointer"
                  >
                    {copiedHash === selectedEntry.prevHash ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-stone-500 uppercase font-semibold block mb-1">
                  Block Entry Hash Signature:
                </span>
                <div className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 flex items-center justify-between text-[11px] text-emerald-600 font-semibold break-all">
                  <span>{selectedEntry.entryHash}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedEntry.entryHash)}
                    className="p-1 hover:text-stone-900 ml-2 shrink-0 cursor-pointer"
                  >
                    {copiedHash === selectedEntry.entryHash ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Raw Payload JSON */}
            <div>
              <span className="text-[10px] text-stone-500 uppercase font-semibold block mb-1">
                Cryptographic Block Payload (Immutable):
              </span>
              <pre className="p-3 rounded-lg bg-stone-50 border border-stone-200 text-[11px] overflow-x-auto text-stone-900 max-h-40 font-mono">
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
