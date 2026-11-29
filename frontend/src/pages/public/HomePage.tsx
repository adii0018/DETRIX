import React from 'react';
import { HeroSection } from '@/components/landing/HeroSection';
import { TrustStripSection } from '@/components/landing/TrustStripSection';
import { ProblemSection } from '@/components/landing/ProblemSection';
import { BentoFeaturesSection } from '@/components/landing/BentoFeaturesSection';
import { CapabilitiesDemoSection } from '@/components/landing/CapabilitiesDemoSection';
import { WorkflowSection } from '@/components/landing/WorkflowSection';
import { TechStackSection } from '@/components/landing/TechStackSection';
import { FaqSection } from '@/components/landing/FaqSection';
import { FinalCtaSection } from '@/components/landing/FinalCtaSection';

export const HomePage: React.FC = () => {
  return (
    <div className="flex flex-col">
      <HeroSection />
      <TrustStripSection />
      <ProblemSection />
      <BentoFeaturesSection />
      <CapabilitiesDemoSection />
      <WorkflowSection />
      <TechStackSection />
      <FaqSection />
      <FinalCtaSection />
    </div>
  );
};
