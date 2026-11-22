import React, { useState } from 'react';
import {
  FileCheck,
  X,
  Copy,
  Check,
  ShieldAlert,
  BookOpen,
  Scale,
} from 'lucide-react';
import { PolicyCitation } from '@/schemas/decisions';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export interface PolicyRAGDrawerProps {
  citation: PolicyCitation | null;
  onClose: () => void;
  className?: string;
}

export const PolicyRAGDrawer: React.FC<PolicyRAGDrawerProps> = ({
  citation,
  onClose,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  if (!citation) return null;

  const handleCopyCitation = () => {
    const text = `[Regulatory Citation ${citation.id}] ${citation.title}\nStatute: ${citation.statute}\nExcerpt: "${citation.excerpt}"`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const similarityPct = (citation.similarity * 100).toFixed(1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Policy RAG Regulatory Citation Inspector"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex justify-end"
    >
      <div
        className={`w-full max-w-lg h-full bg-surface border-l border-border-dark flex flex-col shadow-2xl overflow-hidden font-mono ${className}`}
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-border-dark flex items-center justify-between bg-surface-light/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-neon-cyan/10 border border-neon-cyan/40 flex items-center justify-center text-neon-cyan">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] uppercase text-text-muted">ChromaDB Vector Retrieval</span>
              <h2 className="font-display font-semibold text-sm text-text-main truncate max-w-[280px]">
                {citation.id}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-text-muted hover:text-text-main hover:bg-surface-light transition-colors"
            aria-label="Close policy drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Similarity & Category Banner */}
          <div className="p-3.5 rounded-xl bg-deep-space border border-border-dark flex items-center justify-between">
            <div>
              <span className="text-[10px] text-text-muted uppercase block">Semantic Relevance</span>
              <span className="text-xl font-black text-neon-cyan font-display">
                {similarityPct}% match
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-text-muted uppercase block">Category</span>
              <Badge variant="info" size="sm">
                {citation.category}
              </Badge>
            </div>
          </div>

          {/* Title & Legal Statute */}
          <div className="space-y-1.5">
            <h3 className="font-display font-bold text-base text-text-main">
              {citation.title}
            </h3>
            <div className="flex items-center gap-1.5 text-text-muted text-[11px]">
              <BookOpen className="w-3.5 h-3.5 text-electric-violet" />
              <span>Statute: {citation.statute}</span>
            </div>
          </div>

          {/* Verified Regulatory Excerpt */}
          <div className="p-4 rounded-lg bg-deep-space/80 border border-border-dark space-y-2">
            <div className="flex items-center justify-between text-[11px] text-text-muted font-bold uppercase">
              <span>Policy Excerpt (Source Text)</span>
              <FileCheck className="w-3.5 h-3.5 text-success-green" />
            </div>
            <p className="text-text-main leading-relaxed italic text-[11px] border-l-2 border-neon-cyan/60 pl-3">
              "{citation.excerpt}"
            </p>
          </div>

          {/* Compliance Application Guidance */}
          <div className="p-3.5 rounded-lg bg-surface-light border border-border-dark space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-warning-amber flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              Investigator Obligation
            </span>
            <p className="text-[11px] text-text-muted leading-relaxed">
              When this policy matches with &gt;85% confidence against detected graph cycles or shared hardware clusters,
              investigators are legally required to document rationale prior to closing or freezing.
            </p>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-4 border-t border-border-dark bg-surface-light/40 flex items-center justify-between gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleCopyCitation}
            className="w-full justify-center gap-2 font-mono text-xs"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-success-green" />
                <span>Citation Copied to Clipboard</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Legal Citation</span>
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="font-mono text-xs"
          >
            Done
          </Button>
        </div>
      </div>
    </div>
  );
};
