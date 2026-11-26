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
      className="relative z-40 w-full bg-amber-500/10 text-amber-900 border-b border-amber-500/25 px-4 py-2 font-mono text-[11px] font-semibold tracking-wide flex items-center justify-between select-none"
    >
      <div className="flex items-center gap-2.5 mx-auto">
        <span className="inline-flex items-center justify-center p-1 rounded-md bg-amber-500/20 text-amber-800">
          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
        <span className="flex items-center gap-2">
          <span className="text-amber-800 font-bold uppercase tracking-wider text-[10px] bg-amber-500/20 px-1.5 py-0.5 rounded">
            SANDBOX
          </span>
          <span>{displayText}</span>
        </span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="p-1 text-amber-800/70 hover:text-amber-900 hover:bg-amber-500/15 rounded-md cursor-pointer transition-colors"
        aria-label="Dismiss banner"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
