import React, { useState, useMemo } from 'react';
import {
  FileCheck,
  Search,
  BookOpen,
  Download,
  Scale,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { PolicyCitation } from '@/schemas/decisions';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PolicyRAGDrawer } from '@/components/compliance/PolicyRAGDrawer';
import { useToastStore } from '@/stores/useToastStore';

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
  const toast = useToastStore();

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
      <div className="pb-5 border-b-2 border-[#121110] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Scale className="w-4 h-4 text-[#FF4A1C]" />
            <span className="font-mono text-[10px] text-[#FF4A1C] uppercase font-bold tracking-widest">
              CHROMADB VECTOR EMBEDDINGS // STATUTORY POLICIES
            </span>
          </div>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-[#121110]">
            Regulatory Compliance &amp; Policy RAG
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#57534E] mt-1 font-medium">
            Active AML/CFT compliance rules, ChromaDB semantic vector store index, and statutory citations
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="info" className="py-1 px-3">
            CHROMADB 384-DIM
          </Badge>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              toast.info('Corpus Downloaded', 'Consolidated AML/CFT regulatory knowledge base exported.')
            }
            className="font-mono text-xs gap-1.5 shadow-[2px_2px_0px_#121110]"
          >
            <Download className="w-3.5 h-3.5 text-[#FF4A1C]" />
            <span>Export Corpus</span>
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4 rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[4px_4px_0px_#121110] flex items-center justify-between gap-3 font-mono text-xs">
        <div className="relative flex-1 flex items-center">
          <Search className="w-4 h-4 text-[#FF4A1C] absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search semantic policy index: e.g. 'structuring', 'asset hold', 'FATF 16'..."
            className="w-full h-10 pl-10 pr-8 bg-white border-1.5 border-[#121110] rounded-xl text-xs font-mono text-[#121110] placeholder:text-text-muted/60 shadow-[2px_2px_0px_#121110] focus:outline-none focus:border-[#FF4A1C]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 text-text-muted hover:text-text-main p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Policy List */}
      <div className="rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[6px_6px_0px_#121110] overflow-hidden font-mono text-xs divide-y-1.5 divide-[#121110]/15">
        <div className="p-4 bg-white border-b-2 border-[#121110] flex items-center justify-between font-mono text-xs font-bold text-[#121110] uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#FF4A1C]" />
            <span>Indexed Regulatory Policies ({filteredPolicies.length})</span>
          </div>
          <span className="text-[11px] text-text-muted font-normal">VECTOR COSINE SIMILARITY</span>
        </div>

        {filteredPolicies.map((pol) => (
          <div
            key={pol.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white transition-colors"
          >
            <div className="space-y-2 max-w-3xl">
              <div className="flex items-center gap-2.5">
                <FileCheck className="w-4 h-4 text-[#FF4A1C] shrink-0" />
                <span className="font-black text-[#FF4A1C] text-sm">{pol.id}</span>
                <Badge variant="default" size="sm">
                  {pol.category}
                </Badge>
                <span className="text-[10px] text-text-muted font-bold">
                  {(pol.similarity * 100).toFixed(1)}% base relevance
                </span>
              </div>
              <h3 className="font-display font-black text-base text-[#121110]">
                {pol.title}
              </h3>
              <p className="text-[11px] text-text-muted italic border-l-2 border-[#FF4A1C] pl-3 py-0.5 bg-white rounded-r-lg">
                &ldquo;{pol.excerpt}&rdquo;
              </p>
              <span className="text-[10px] text-[#2A3CFF] font-bold block">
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
                <span>Inspect RAG Vector</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#FF4A1C]" />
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
