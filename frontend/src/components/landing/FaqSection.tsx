import React, { useState } from 'react';
import { siteConfig } from '@/config/siteConfig';
import { ChevronDown } from 'lucide-react';

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!siteConfig.sections.faq) return null;

  return (
    <section
      id="faq"
      aria-label="Frequently Asked Questions"
      className="bg-[#FFFFFF] py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#E4E4E7]"
    >
      <div className="max-w-[920px] mx-auto space-y-12">
        <div className="text-center space-y-3">
          <span className="font-mono text-xs uppercase tracking-widest text-[#FF4A1C] font-medium block">
            06 / Governance &amp; FAQ
          </span>
          <h2
            className="font-sans font-semibold tracking-[-0.025em] text-[#18181B] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}
          >
            Architecture &amp; compliance{' '}
            <span className="italic font-normal" style={{ fontFamily: 'var(--font-serif)' }}>
              questions.
            </span>
          </h2>
        </div>

        <div className="divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
          {siteConfig.faq.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <span className="font-sans font-medium text-base sm:text-lg text-[#18181B] group-hover:text-[#FF4A1C] transition-colors">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#71717A] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#18181B]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm sm:text-base text-[#71717A] leading-relaxed pr-8">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
