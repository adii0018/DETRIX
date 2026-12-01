import React, { useState, useMemo } from 'react';
import {
  FileCheck,
  Search,
  BookOpen,
  Scale,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { PolicyCitation } from '@/schemas/decisions';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PolicyRAGDrawer } from '@/components/compliance/PolicyRAGDrawer';

const ALL_COMPLIANCE_POLICIES: PolicyCitation[] = [
  {
    id: 'AML-RULE-2026-SEC4',
    title: 'Rapid Velocity Multi-Hop Fund Splitting Protocol',
    category: 'BSA / AML',
    similarity: 0.942,
    statute: '31 CFR § 1010.311 & FATF Recommendation 16',
    excerpt:
      'Where funds traverse three or more distinct legal entity nodes within an elapsed duration of less than 60 minutes with an aggregate amount exceeding $10,000, investigators must initiate immediate secondary review and consider asset preservation hold.',
  },
  {
    id: 'FINCEN-SAR-31CFR',
    title: 'Mandatory Suspicious Activity Reporting (SAR) Filing Thresholds',
    category: 'FinCEN SAR',
    similarity: 0.918,
    statute: '31 U.S.C. 5318(g)',
    excerpt:
      'A financial institution must file a Suspicious Activity Report (Form SAR) no later than 30 calendar days after initial detection of facts that constitute a basis for filing, including suspected structuring, layering, and identity obfuscation.',
  },
  {
    id: 'OFAC-FRZ-03',
    title: 'Emergency Asset Freeze & Sanctions Escalation Protocol',
    category: 'Sanctions & Asset Hold',
    similarity: 0.885,
    statute: 'OFAC 31 CFR Part 501',
    excerpt:
      'Requires immediate freezing of all accounts, property, and interests in property that come within the possession or control of any financial institution upon confirmation of designated entity nexus or sanctioned jurisdictional routing.',
  },
  {
    id: 'KYC-CIP-02',
    title: 'Customer Identification Discrepancies & Hardware Fingerprint Collusion',
    category: 'KYC / Digital Identity',
    similarity: 0.824,
    statute: 'FFIEC IT Examination Handbook - Authentication § 3',
    excerpt:
      'Concurrent authentication sessions across disparate beneficial ownership profiles originating from identical hardware MAC/fingerprints or proxy autonomous systems indicate syndicate collusion requiring supervisory escalation.',
  },
  {
    id: 'FATF-REC-16',
    title: 'Cross-Border Wire Transfers & Travel Rule Intermediary Transparency',
    category: 'FATF Standards',
    similarity: 0.865,
    statute: 'FATF Recommendation 16 & Interpretive Note',
    excerpt:
      'Originating and beneficiary financial institutions must obtain, verify, and transmit originator and beneficiary information alongside electronic fund transfers without intentional truncation or obfuscation.',
  },
  {
    id: 'EU-6AMLD-ART07',
    title: 'Corporate Criminal Liability & Beneficial Ownership Concealment',
    category: 'EU Directives',
    similarity: 0.81,
    statute: 'Directive (EU) 2018/1673 (6AMLD)',
    excerpt:
      'Extends criminal liability to legal persons where the lack of supervision or control by a leading person made possible the commission of money laundering offenses for the benefit of that legal person.',
  },
];

export const CompliancePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCitation, setSelectedCitation] = useState<PolicyCitation | null>(null);

  const filteredPolicies = useMemo(() => {
    if (!searchQuery.trim()) return ALL_COMPLIANCE_POLICIES;
    const q = searchQuery.toLowerCase();
    return ALL_COMPLIANCE_POLICIES.filter(
      (p) =>
        p.id.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.statute.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="pb-5 border-b border-[#DDD6C8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Scale className="w-4 h-4 text-[#D9563B]" />
            <span className="font-mono text-[10px] text-[#D9563B] uppercase font-semibold tracking-widest">
              REFERENCE LIBRARY
            </span>
          </div>
          <h1 className="font-sans font-semibold text-2xl sm:text-3xl text-[#26362E] tracking-tight">
            Compliance guidance
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#6F7368] mt-1">
            Find relevant policies and review their official source citations.
          </p>
        </div>

      </div>

      {/* Search Bar */}
      <div className="p-3.5 rounded-xl bg-white border border-[#DDD6C8] shadow-xs flex items-center justify-between gap-3 font-mono text-xs">
        <div className="relative flex-1 flex items-center">
          <Search className="w-4 h-4 text-[#8C8A7F] absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search policies by topic or citation…"
            className="w-full h-9 pl-10 pr-8 bg-[#F7F3EA] border border-[#DDD6C8] rounded-lg text-xs font-mono text-[#26362E] placeholder:text-[#8C8A7F] focus:bg-white focus:outline-none focus:border-stone-400 shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 text-[#8C8A7F] hover:text-[#26362E] p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Policy List */}
      <div className="rounded-xl bg-white border border-[#DDD6C8] shadow-xs overflow-hidden font-mono text-xs divide-y divide-[#EEE8DC]">
        <div className="p-3.5 bg-[#F7F3EA]/75 border-b border-[#DDD6C8] flex items-center justify-between font-mono text-xs font-semibold text-[#6F7368] uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#6F7368]" />
            <span>Policies ({filteredPolicies.length})</span>
          </div>
          <span className="text-[11px] text-[#8C8A7F] font-normal">Best matches first</span>
        </div>

        {filteredPolicies.map((pol) => (
          <div
            key={pol.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F7F3EA]/60 transition-colors"
          >
            <div className="space-y-2 max-w-3xl">
              <div className="flex items-center gap-2.5">
                <FileCheck className="w-4 h-4 text-[#486B53] shrink-0" />
                <span className="font-bold text-[#D9563B] text-sm font-mono">{pol.id}</span>
                <Badge variant="default" size="sm">
                  {pol.category}
                </Badge>
                <span className="text-[10px] text-[#8C8A7F] font-medium font-mono">
                  {(pol.similarity * 100).toFixed(1)}% match
                </span>
              </div>
              <h3 className="font-sans font-bold text-base text-[#26362E]">
                {pol.title}
              </h3>
              <p className="text-[11px] text-[#6F7368] italic border-l-2 border-orange-500 pl-3 py-1 bg-[#F7F3EA] rounded-r-lg font-body">
                &ldquo;{pol.excerpt}&rdquo;
              </p>
              <span className="text-[10px] text-[#55788A] font-medium block font-mono">
                Statute: {pol.statute}
              </span>
            </div>

            <div className="self-end sm:self-center shrink-0">
              <Button
                variant="secondary"
                size="sm"
                className="gap-1.5 text-xs font-mono"
                onClick={() => setSelectedCitation(pol)}
              >
              <span>View policy details</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#6F7368]" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Policy Drawer */}
      <PolicyRAGDrawer
        citation={selectedCitation}
        onClose={() => setSelectedCitation(null)}
      />
    </div>
  );
};
