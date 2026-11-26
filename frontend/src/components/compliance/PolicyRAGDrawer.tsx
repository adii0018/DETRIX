import React, { useState } from 'react';
import {
  FileCheck,
  X,
  Copy,
  Check,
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
      className="fixed inset-0 z-50 bg-stone-950/40 backdrop-blur-xs flex justify-end animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-lg h-full bg-white border-l border-stone-200 flex flex-col shadow-2xl overflow-hidden font-mono ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-stone-800 shadow-xs">
              <Scale className="w-5 h-5 text-stone-700" />
            </div>
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                CHROMADB VECTOR POLICY RAG
              </span>
              <h2 className="font-sans font-bold text-sm text-stone-900 truncate max-w-[280px]">
                {citation.id}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors"
            aria-label="Close policy drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs" data-lenis-prevent="true">
          {/* Similarity & Category Banner */}
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[9px] text-stone-500 uppercase font-semibold tracking-widest block">
                SEMANTIC VECTOR SIMILARITY
              </span>
              <span className="text-2xl font-bold text-orange-600 font-display">
                {similarityPct}% match
              </span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-stone-500 uppercase font-semibold tracking-widest block">
                REGULATORY BODY
              </span>
              <Badge variant="info" className="mt-0.5">
                {citation.category}
              </Badge>
            </div>
          </div>

          {/* Title & Statutory Basis */}
          <div className="p-4 rounded-xl bg-white border border-stone-200 shadow-xs space-y-2">
            <h3 className="font-sans font-bold text-base text-stone-900 leading-snug">
              {citation.title}
            </h3>
            <div className="flex items-center gap-1.5 text-stone-500 text-[11px]">
              <BookOpen className="w-3.5 h-3.5 text-blue-600" />
              <span className="font-medium text-stone-800">Statute / Regulation:</span>
              <span className="text-orange-600 font-semibold">{citation.statute}</span>
            </div>
          </div>

          {/* Official Regulatory Excerpt */}
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 shadow-xs space-y-2">
            <span className="text-[10px] text-stone-500 uppercase font-semibold tracking-wider flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
              Statutory Excerpt &amp; Rule Guidance
            </span>
            <blockquote className="border-l-2 border-orange-500 pl-3 py-1 font-mono text-[11px] text-stone-800 italic leading-relaxed bg-white rounded-r-lg">
              &ldquo;{citation.excerpt}&rdquo;
            </blockquote>
          </div>

          {/* Copy Citation & Close Buttons */}
          <div className="space-y-2 pt-2">
            <Button
              variant="secondary"
              size="sm"
              className="w-full justify-center gap-2 font-mono text-xs"
              onClick={handleCopyCitation}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">Citation Copied to Clipboard</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-stone-600" />
                  <span>Copy Legal Citation</span>
                </>
              )}
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="w-full justify-center gap-2 font-mono text-xs"
              onClick={onClose}
            >
              Done
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
