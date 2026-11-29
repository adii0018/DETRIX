import React from 'react';
import { siteConfig } from '@/config/siteConfig';

export const TrustStripSection: React.FC = () => {
  if (!siteConfig.sections.trust) return null;

  return (
    <section
      aria-label="Architecture Guarantees"
      className="bg-[#FFFFFF] border-b border-[#E4E4E7] py-6 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-[1320px] mx-auto flex flex-wrap items-center justify-between gap-6">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#71717A] font-medium">
          Verified Core Architecture
        </span>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          {siteConfig.trustSignals.map((signal) => (
            <div key={signal.label} className="flex items-center gap-2 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF4A1C]" />
              <span className="font-mono text-[#71717A]">{signal.label}:</span>
              <span className="font-sans font-medium text-[#18181B]">{signal.value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
