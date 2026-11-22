import React, { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { Magnet } from '@/components/ui/Magnet';
import { ScrambleText } from '@/components/typography/ScrambleText';
import { SplitHeadline } from '@/components/typography/SplitHeadline';
import { SplitParagraph } from '@/components/typography/SplitParagraph';
import { RefreshCw, Sparkles, Terminal } from 'lucide-react';

export const TypeLabPage: React.FC = () => {
  const [scrambleKey, setScrambleKey] = useState(0);

  return (
    <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8 space-y-16">
      <div>
        <Badge variant="default" className="text-neon-cyan border-neon-cyan/40">
          DEVELOPMENT & DESIGN SYSTEM LAB
        </Badge>
        <h1 className="font-display font-black text-4xl sm:text-6xl text-text-main mt-4">
          Kinetic Typography & Token Diagnostics
        </h1>
        <p className="font-body text-base text-text-muted mt-2 max-w-2xl">
          Visual test bench validating fluid scale, variable font axes, GSAP SplitText, ScrambleTextPlugin,
          and Magnet interactions.
        </p>
      </div>

      {/* Kinetic Typography Interactive Showcase */}
      <section className="space-y-8 p-8 rounded-2xl bg-surface/80 border border-border-dark backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-neon-cyan" aria-hidden="true" />
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-neon-cyan">
              Interactive Kinetic Text Reveals
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setScrambleKey((k) => k + 1)}
            className="flex items-center gap-1.5 text-xs font-mono"
          >
            <RefreshCw className="w-3.5 h-3.5 text-neon-cyan" aria-hidden="true" />
            <span>Replay Scramble</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-6 rounded-xl bg-deep-space border border-border-dark space-y-4">
            <span className="text-[11px] font-mono text-text-muted block">GSAP SPLITTEXT CHARACTER REVEAL</span>
            <SplitHeadline as="h3" key={`split-${scrambleKey}`} className="text-2xl sm:text-3xl text-text-main">
              Kinetic Character Decomposition
            </SplitHeadline>
            <SplitParagraph key={`para-${scrambleKey}`} className="text-xs sm:text-sm text-text-muted">
              Lines and words are split smoothly using split-type, revealing with organic staggered transforms
              while guaranteeing DOM restoration upon unmount.
            </SplitParagraph>
          </div>

          <div className="p-6 rounded-xl bg-deep-space border border-border-dark space-y-4">
            <span className="text-[11px] font-mono text-text-muted block">GSAP SCRAMBLETEXT FORENSIC CIPHER</span>
            <div className="space-y-3 font-mono text-sm">
              <div className="flex items-center justify-between p-2 rounded bg-surface border border-border-dark">
                <span className="text-text-muted text-xs">Entity Hash:</span>
                <span className="text-neon-cyan font-bold">
                  <ScrambleText
                    key={`scramble-1-${scrambleKey}`}
                    text="DEV-f3a9-9021b4-x8"
                    triggerOnScroll={false}
                    duration={1.2}
                  />
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-surface border border-border-dark">
                <span className="text-text-muted text-xs">Risk Signature:</span>
                <span className="text-critical-red font-bold">
                  <ScrambleText
                    key={`scramble-2-${scrambleKey}`}
                    text="CRITICAL_CYCLE_PULSE_DETECTED"
                    triggerOnScroll={false}
                    duration={1.5}
                  />
                </span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-surface border border-border-dark">
                <span className="text-text-muted text-xs">Audit Hash Chain:</span>
                <span className="text-success-green font-bold">
                  <ScrambleText
                    key={`scramble-3-${scrambleKey}`}
                    text="SHA256: 8f4a19b2c3e4..."
                    triggerOnScroll={false}
                    duration={1.8}
                  />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Magnet Interactions Showcase */}
      <section className="space-y-6">
        <h2 className="font-subhead text-xs font-bold uppercase tracking-widest text-text-muted">
          Magnetic Cursor Physics (React Bits)
        </h2>
        <div className="flex flex-wrap items-center gap-6 p-8 rounded-2xl bg-surface/50 border border-border-dark">
          <Magnet magnetStrength={0.4}>
            <Button variant="primary" size="lg">
              Primary Magnetic Attraction
            </Button>
          </Magnet>

          <Magnet magnetStrength={0.25}>
            <Button variant="secondary" size="lg">
              <Terminal className="w-4 h-4 mr-2" aria-hidden="true" />
              <span>Secondary Magnet</span>
            </Button>
          </Magnet>

          <Magnet magnetStrength={0.5}>
            <Badge variant="risk" className="px-4 py-2 text-xs">
              Magnetic Risk Pill
            </Badge>
          </Magnet>
        </div>
      </section>

      {/* Font Family Spectrum */}
      <section className="space-y-8">
        <h2 className="font-subhead text-xs font-bold uppercase tracking-widest text-text-muted">
          Font Families & Editorial Roles
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SpotlightCard>
            <span className="font-mono text-xs text-neon-cyan">DISPLAY (Hero / Section Headings)</span>
            <h3 className="font-display font-black text-3xl text-text-main mt-2 mb-1">
              Bricolage Grotesque
            </h3>
            <p className="font-display text-sm text-text-muted">
              Variable wght (200-800), wdth (75-100), opsz (12-96). High-impact visual kinetic typography.
            </p>
          </SpotlightCard>

          <SpotlightCard>
            <span className="font-mono text-xs text-electric-violet">NAV / BUTTONS / LABELS</span>
            <h3 className="font-nav font-bold text-3xl text-text-main mt-2 mb-1">
              Satoshi Variable
            </h3>
            <p className="font-nav text-sm text-text-muted">
              Self-hosted Fontshare Variable Font (300-900). Crisp geometric uppercase tracking.
            </p>
          </SpotlightCard>

          <SpotlightCard>
            <span className="font-mono text-xs text-success-green">BODY PROSE & TABLES</span>
            <h3 className="font-body font-normal text-3xl text-text-main mt-2 mb-1">
              Geist Sans
            </h3>
            <p className="font-body text-sm text-text-muted">
              Neutral, dense, high-legibility corporate system prose engineered by Vercel.
            </p>
          </SpotlightCard>

          <SpotlightCard>
            <span className="font-mono text-xs text-warning-amber">TECHNICAL SUBHEADS & STATIONS</span>
            <h3 className="font-subhead font-bold text-3xl text-text-main mt-2 mb-1">
              Space Grotesk
            </h3>
            <p className="font-subhead text-sm text-text-muted">
              Fixed width axis, variable wght (300-700) for forensic station markers.
            </p>
          </SpotlightCard>
        </div>
      </section>

      {/* Entity Tokens Spectrum */}
      <section className="space-y-6">
        <h2 className="font-subhead text-xs font-bold uppercase tracking-widest text-text-muted">
          Shared Entity Design Tokens (Three.js & Cytoscape)
        </h2>

        <div className="flex flex-wrap gap-4">
          <Badge variant="entity" entityType="account">Account (Cyan / Rounded-Box)</Badge>
          <Badge variant="entity" entityType="device">Device (Violet / Hexagon)</Badge>
          <Badge variant="entity" entityType="ip">IP Address (Blue / Ellipse)</Badge>
          <Badge variant="entity" entityType="phone">Phone (Teal / Pentagon)</Badge>
          <Badge variant="entity" entityType="transaction">Transaction (Slate / Diamond)</Badge>
          <Badge variant="risk">CRITICAL RISK (Red #EF4444)</Badge>
          <Badge variant="success">CLEARED (Green #34D399)</Badge>
          <Badge variant="synthetic">SYNTHETIC FIXTURE</Badge>
        </div>
      </section>

      {/* Outline Numerals */}
      <section className="space-y-6">
        <h2 className="font-subhead text-xs font-bold uppercase tracking-widest text-text-muted">
          Outline Numerals (Section 7.5)
        </h2>

        <div className="flex items-center gap-8">
          <span className="outline-numeral font-display font-black text-6xl">01</span>
          <span className="outline-numeral font-display font-black text-6xl active">02</span>
          <span className="outline-numeral font-display font-black text-6xl">03</span>
          <span className="outline-numeral font-display font-black text-6xl">04</span>
          <span className="outline-numeral font-display font-black text-6xl">05</span>
          <span className="outline-numeral font-display font-black text-6xl">06</span>
        </div>
      </section>
    </div>
  );
};
