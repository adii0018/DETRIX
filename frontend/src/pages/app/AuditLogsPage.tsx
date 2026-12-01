import React, { useState } from 'react';
import {
  CheckCircle2,
  ShieldAlert,
  Hash,
  History,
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

  const formatRole = (role: string) => role
    .replace('FRAUD_ANALYST_L1', 'Fraud analyst · Level 1')
    .replace('SENIOR_INVESTIGATOR_L2', 'Senior investigator · Level 2')
    .replace('OPS_MANAGER', 'Operations manager');

  const formatAction = (action: string) => action
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Page Header */}
      <div className="pb-5 border-b border-[#DDD6C8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Hash className="w-4 h-4 text-[#D9563B]" />
            <span className="font-mono text-[10px] text-[#D9563B] uppercase font-semibold tracking-widest">
              RECORD OF ACTIONS
            </span>
          </div>
          <h1 className="font-sans font-semibold text-2xl sm:text-3xl text-[#26362E] tracking-tight">
            Activity log
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#6F7368] mt-1">
            Review past actions and check that the record is intact.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {verificationResult.verified ? (
            <Badge variant="success" className="gap-2 py-1 px-3 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#486B53]" />
              <span>Record verified</span>
            </Badge>
          ) : (
            <Badge variant="critical" className="gap-2 py-1 px-3 text-xs">
              <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
              <span>Record issue at entry #{verificationResult.brokenAtSeq}</span>
            </Badge>
          )}

          <Button
            variant="secondary"
            size="sm"
            onClick={handleVerify}
            disabled={verifying}
            className="font-mono text-xs gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#6F7368] ${verifying ? 'animate-spin' : ''}`} />
            <span>Verify record</span>
          </Button>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="rounded-xl bg-white border border-[#DDD6C8] shadow-xs overflow-hidden font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DDD6C8] bg-[#F7F3EA]/75 font-mono text-[11px] uppercase tracking-wider text-[#6F7368] font-semibold">
                <th className="p-3.5">Entry</th>
                <th className="p-3.5">Action</th>
                <th className="p-3.5">Done by</th>
                <th className="p-3.5">Case</th>
                <th className="p-3.5 text-right">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEE8DC] bg-white">
              {auditLogs.map((entry) => (
                <tr
                  key={entry.seq}
                  onClick={() => setSelectedEntry(entry)}
                  className="hover:bg-[#F7F3EA]/60 transition-colors cursor-pointer group"
                >
                  <td className="p-3.5 font-bold text-xs text-[#D9563B]">#{entry.seq}</td>
                  <td className="p-3.5">
                    <span
                      className={`font-semibold text-xs ${
                        entry.action === 'FREEZE_ASSETS'
                          ? 'text-red-600'
                          : entry.action === 'FILE_SAR'
                          ? 'text-[#9A6621]'
                          : 'text-[#26362E]'
                      }`}
                    >
                      {formatAction(entry.action)}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <div className="space-y-0.5">
                      <span className="text-[#26362E] font-medium block">{entry.actorEmail}</span>
                      <span className="text-[10px] text-[#8C8A7F]">{formatRole(entry.actorRole)}</span>
                    </div>
                  </td>
                  <td className="p-3.5 text-[#26362E] font-semibold">{entry.caseId}</td>
                  <td className="p-3.5 text-right text-[#8C8A7F] text-[11px]">
                    {new Date(entry.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activity details */}
      {selectedEntry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Activity details"
          className="fixed inset-0 z-50 bg-[#26362E]/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setSelectedEntry(null)}
        >
          <div
            className="bg-white border border-[#DDD6C8] rounded-2xl max-w-xl w-full p-6 space-y-4 font-mono text-xs shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3.5 border-b border-[#DDD6C8]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#EEE8DC] border border-[#DDD6C8] flex items-center justify-center text-[#486B53] shadow-2xs">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6F7368]">
                    ACTIVITY DETAILS
                  </span>
                  <h2 className="font-sans font-bold text-sm text-[#26362E]">
                    Entry #{selectedEntry.seq}: <span className="text-[#D9563B] font-mono">{selectedEntry.id}</span>
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                className="p-1 rounded-md text-[#8C8A7F] hover:text-[#26362E] hover:bg-[#EEE8DC] transition-colors"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Action details */}
            <div className="p-3.5 rounded-xl bg-[#F7F3EA] border border-[#DDD6C8] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#6F7368] uppercase font-semibold">Action</span>
                <span className="font-bold text-[#26362E]">{formatAction(selectedEntry.action)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#6F7368] uppercase font-semibold">Done by</span>
                <span className="text-[#26362E] font-medium">{selectedEntry.actorEmail} ({formatRole(selectedEntry.actorRole)})</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#6F7368] uppercase font-semibold">Timestamp:</span>
                <span className="text-[#486B53]">{selectedEntry.timestamp}</span>
              </div>
            </div>

            {/* Hashes */}
            <div className="space-y-2">
              <div>
                <span className="text-[10px] text-[#6F7368] uppercase font-semibold block mb-1">
                  Previous entry
                </span>
                <div className="p-2.5 rounded-lg bg-[#F7F3EA] border border-[#DDD6C8] flex items-center justify-between text-[11px] text-[#6F7368] break-all">
                  <span>{selectedEntry.prevHash}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedEntry.prevHash)}
                    className="p-1 hover:text-[#26362E] ml-2 shrink-0 cursor-pointer"
                  >
                    {copiedHash === selectedEntry.prevHash ? <Check className="w-3.5 h-3.5 text-[#486B53]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-[#6F7368] uppercase font-semibold block mb-1">
                  This entry
                </span>
                <div className="p-2.5 rounded-lg bg-[#F7F3EA] border border-[#DDD6C8] flex items-center justify-between text-[11px] text-[#486B53] font-semibold break-all">
                  <span>{selectedEntry.entryHash}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedEntry.entryHash)}
                    className="p-1 hover:text-[#26362E] ml-2 shrink-0 cursor-pointer"
                  >
                    {copiedHash === selectedEntry.entryHash ? <Check className="w-3.5 h-3.5 text-[#486B53]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="secondary" size="sm" onClick={() => setSelectedEntry(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
