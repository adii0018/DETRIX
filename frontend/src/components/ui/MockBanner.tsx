import React from 'react';
import { AlertTriangle } from 'lucide-react';

export interface MockBannerProps {
  text?: string;
  alwaysShow?: boolean;
}

export const MockBanner: React.FC<MockBannerProps> = ({
  text,
  alwaysShow = false,
}) => {
  const isMock = import.meta.env.VITE_USE_MOCKS === 'true';
  const displayText = text || 'MOCK DATA MODE ACTIVE — Synthetic Fixtures in Use (Rule 1)';

  if (!isMock && !alwaysShow && !text) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full bg-amber-50 text-amber-900 border border-amber-200 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-2xs rounded-xl mb-6 select-none"
    >
      <AlertTriangle className="w-4 h-4 text-amber-700 flex-shrink-0" aria-hidden="true" />
      <span>{displayText}</span>
    </div>
  );
};
