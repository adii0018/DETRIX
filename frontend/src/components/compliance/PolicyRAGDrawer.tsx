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
      className="fixed inset-0 z-50 bg-[#121110]/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-lg h-full bg-[#FAF7F0] border-l-2 border-[#121110] flex flex-col shadow-[ -8px_0px_0px_#121110] overflow-hidden font-mono ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-4 border-b-1.5 border-[#121110] flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FAF7F0] border-1.5 border-[#121110] flex items-center justify-center text-[#FF4A1C] shadow-[2px_2px_0px_#121110]">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                CHROMADB VECTOR POLICY RAG
              </span>
              <h2 className="font-display font-black text-sm text-[#121110] truncate max-w-[280px]">
                {citation.id}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-main hover:bg-[#E7E2D5] border border-transparent hover:border-[#121110] transition-colors"
            aria-label="Close policy drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs" data-lenis-prevent="true">
          {/* Similarity & Category Banner */}
          <div className="p-4 rounded-xl bg-white border-1.5 border-[#121110] shadow-[3px_3px_0px_#121110] flex items-center justify-between">
            <div>
              <span className="text-[9px] text-text-muted uppercase font-bold tracking-widest block">
                SEMANTIC VECTOR SIMILARITY
              </span>
              <span className="text-2xl font-black text-[#FF4A1C] font-display">
                {similarityPct}% match
              </span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-text-muted uppercase font-bold tracking-widest block">
                REGULATORY BODY
              </span>
              <Badge variant="info" className="mt-0.5">
                {citation.category}
              </Badge>
            </div>
          </div>

          {/* Title & Statutory Basis */}
          <div className="p-4 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-2">
            <h3 className="font-display font-black text-base text-[#121110] leading-snug">
              {citation.title}
            </h3>
            <div className="flex items-center gap-1.5 text-text-muted text-[11px]">
              <BookOpen className="w-3.5 h-3.5 text-[#2A3CFF]" />
              <span className="font-bold text-[#121110]">Statute / Regulation:</span>
              <span className="text-[#FF4A1C] font-black">{citation.statute}</span>
            </div>
          </div>

          {/* Official Regulatory Excerpt */}
          <div className="p-4 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-2">
            <span className="text-[10px] text-text-muted uppercase font-bold tracking-wider flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5 text-[#16A34A]" />
              Statutory Excerpt &amp; Rule Guidance
            </span>
            <blockquote className="border-l-3 border-[#FF4A1C] pl-3 py-1 font-mono text-[11px] text-[#121110] italic leading-relaxed bg-[#FAF7F0] rounded-r-lg">
              &ldquo;{citation.excerpt}&rdquo;
            </blockquote>
          </div>

          {/* Copy Citation & Close Buttons */}
          <div className="space-y-2 pt-2">
            <Button
              variant="secondary"
              size="sm"
              className="w-full justify-center gap-2 font-mono text-xs shadow-[2px_2px_0px_#121110]"
              onClick={handleCopyCitation}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#16A34A]" />
                  <span className="text-[#16A34A] font-bold">Citation Copied to Clipboard</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#121110]" />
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
