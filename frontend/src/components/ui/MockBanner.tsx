import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export interface MockBannerProps {
  text?: string;
  alwaysShow?: boolean;
}

export const MockBanner: React.FC<MockBannerProps> = ({
  text,
  alwaysShow = false,
}) => {
  const [dismissed, setDismissed] = useState(false);
  const isMock = import.meta.env.VITE_USE_MOCKS === 'true';
  const displayText = text || 'MOCK DATA ENVIRONMENT // SYNTHETIC GRAPH FIXTURES ACTIVE (RULE 1 & 3)';

  if (dismissed || (!isMock && !alwaysShow && !text)) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative z-40 w-full bg-[#FFFBEB] text-[#92400E] border-b-1.5 border-[#121110] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider flex items-center justify-between shadow-[0_2px_0px_#121110] select-none"
    >
      <div className="flex items-center gap-2.5 mx-auto">
        <span className="inline-flex items-center justify-center p-1 rounded bg-[#F59E0B]/20 text-[#B45309] border border-[#F59E0B]/40 animate-pulse">
          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
        <span className="flex items-center gap-2">
          <span className="text-[#B45309] tracking-widest font-black">[SANDBOX]</span>
          <span>{displayText}</span>
        </span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="p-1 text-[#92400E]/70 hover:text-[#92400E] hover:bg-[#FDE68A]/50 rounded cursor-pointer transition-colors"
        aria-label="Dismiss banner"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
