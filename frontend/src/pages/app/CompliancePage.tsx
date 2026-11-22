import React, { useState, useMemo } from 'react';
import {
  FileCheck,
  Search,
  BookOpen,
  ExternalLink,
  Download,
  Scale,
  X,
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
    <div className="space-y-6 max-w-7xl mx-auto pb-6">
      {/* Header */}
      <div className="pb-4 border-b border-border-dark flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Scale className="w-6 h-6 text-neon-cyan" />
            <h1 className="font-display font-bold text-2xl text-text-main">
              Regulatory Compliance &amp; Policy RAG
            </h1>
          </div>
          <p className="font-body text-xs text-text-muted mt-1">
            Active compliance rules, ChromaDB semantic vector store index, and statutory citations (Rule 2)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="info">CHROMADB VECTOR INDEX</Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              toast.info('Compliance Export', 'Exporting consolidated AML/CFT regulatory corpus...')
            }
            className="font-mono text-xs gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Corpus</span>
          </Button>
        </div>
      </div>

      {/* Search Input */}
      <div className="p-3.5 rounded-xl bg-surface border border-border-dark flex items-center justify-between gap-3 font-mono text-xs">
        <div className="relative flex-1 flex items-center">
          <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search semantic policy index: e.g. 'structuring', 'asset hold', 'FATF'..."
            className="w-full h-9 pl-9 pr-8 bg-deep-space border border-border-dark rounded-md text-xs font-mono text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 text-text-muted hover:text-text-main"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Policy List */}
      <div className="rounded-xl bg-surface border border-border-dark overflow-hidden font-mono text-xs divide-y divide-border-dark">
        <div className="p-4 bg-surface-light/40 flex items-center justify-between font-nav text-xs font-bold text-text-main uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-neon-cyan" />
            <span>Indexed Regulatory Policies ({filteredPolicies.length})</span>
          </div>
          <span className="text-[11px] text-text-muted">CHROMA EMBEDDINGS: 384-DIM</span>
        </div>

        {filteredPolicies.map((pol) => (
          <div
            key={pol.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-light/25 transition-colors"
          >
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex items-center gap-2.5">
                <FileCheck className="w-4 h-4 text-neon-cyan shrink-0" />
                <span className="font-bold text-neon-cyan text-sm">{pol.id}</span>
                <Badge variant="default" size="sm">
                  {pol.category}
                </Badge>
                <span className="text-[10px] text-text-muted">
                  {(pol.similarity * 100).toFixed(1)}% base relevance
                </span>
              </div>
              <h3 className="font-display font-semibold text-sm text-text-main">
                {pol.title}
              </h3>
              <p className="text-[11px] text-text-muted line-clamp-2 italic border-l-2 border-border-dark pl-2.5">
                "{pol.excerpt}"
              </p>
              <span className="text-[10px] text-electric-violet block">
                Statute: {pol.statute}
              </span>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSelectedCitation(pol)}
              className="shrink-0 font-mono text-xs gap-1.5 self-start sm:self-center"
            >
              <span>View Citation</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </div>
        ))}
      </div>

      {/* Policy Citation Drawer */}
      <PolicyRAGDrawer
        citation={selectedCitation}
        onClose={() => setSelectedCitation(null)}
      />
    </div>
  );
};
