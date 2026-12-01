import React from 'react';
import { siteConfig } from '@/config/siteConfig';

export const TechStackSection: React.FC = () => {
  if (!siteConfig.sections.technology) return null;

  return (
    <section
      id="stack"
      aria-label="Technology Stack"
      className="bg-[#F7F3EA] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-b border-[#DDD6C8] scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto space-y-12">
        <div className="max-w-2xl space-y-3">
          <span className="font-mono text-xs uppercase tracking-widest text-[#D9563B] font-medium block">
            05 / Technology Stack
          </span>
          <h2
            className="font-sans font-semibold tracking-[-0.025em] text-[#26362E] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}
          >
            Engineered with{' '}
            <span className="italic font-normal" style={{ fontFamily: 'var(--font-serif)' }}>
              verified
            </span>{' '}
            open &amp; graph infrastructure.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {siteConfig.technologies.map((group) => (
            <div
              key={group.category}
              className="p-6 rounded-2xl bg-[#FFFCF6] border border-[#DDD6C8] space-y-4"
            >
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#26362E] font-semibold pb-3 border-b border-[#DDD6C8]">
                {group.category}
              </h3>
              <ul className="space-y-3">
                {group.items.map((tech) => (
                  <li key={tech.name} className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-sans font-medium text-[#26362E]">{tech.name}</span>
                    <span className="font-mono text-[11px] text-[#6F7368]">{tech.role}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
