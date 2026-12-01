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
  const displayText = text || 'Sample workspace — information shown here is for demonstration only.';

  if (dismissed || (!isMock && !alwaysShow && !text)) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative z-40 w-full bg-[#F1E9D5] text-[#6A4B20] border-b border-[#E4D6B5] px-4 py-2 text-xs font-medium flex items-center justify-between select-none"
    >
      <div className="flex items-center gap-2.5 mx-auto">
        <span className="inline-flex items-center justify-center p-1 rounded-md bg-[#E4D6B5] text-[#8B6428]">
          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
        <span className="flex items-center gap-2">
          <span className="text-[#6A4B20] font-semibold uppercase tracking-wider text-[10px] bg-[#E4D6B5] px-1.5 py-0.5 rounded">
            Sample data
          </span>
          <span>{displayText}</span>
        </span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="p-1 text-[#8B6428] hover:text-[#6A4B20] hover:bg-[#E4D6B5] rounded-md cursor-pointer transition-colors"
        aria-label="Dismiss banner"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
