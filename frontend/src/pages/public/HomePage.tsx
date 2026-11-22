import React from 'react';
import { HeroSection } from '@/components/landing/HeroSection';
import { KineticMarquee } from '@/components/common/KineticMarquee';
import { ProblemSection } from '@/components/landing/ProblemSection';
import { WorkflowSection } from '@/components/landing/WorkflowSection';
import { CapabilitiesDemoSection } from '@/components/landing/CapabilitiesDemoSection';
import { FinalCtaSection } from '@/components/landing/FinalCtaSection';

export const HomePage: React.FC = () => {
  return (
    <div className="flex flex-col">
      <HeroSection />
      <KineticMarquee />
      <ProblemSection />
      <WorkflowSection />
      <CapabilitiesDemoSection />
      <FinalCtaSection />
    </div>
  );
};
