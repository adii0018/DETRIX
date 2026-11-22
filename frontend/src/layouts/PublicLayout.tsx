import React, { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { SkipLink } from '@/components/ui/SkipLink';
import { Button } from '@/components/ui/Button';
import { KineticBackground } from '@/components/common/KineticBackground';
import { AwwwardsCursor } from '@/components/common/AwwwardsCursor';
import { initPublicSmoothScroll, destroyPublicSmoothScroll } from '@/lib/lenis';
import { initGlobalPointerListener } from '@/stores/usePointerStore';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';
import { ShieldAlert, Menu, X } from 'lucide-react';

export const PublicLayout: React.FC = () => {
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [timeUtc, setTimeUtc] = useState<string>('');

  useEffect(() => {
    // 1. Initialize global pointer coordinates for parallax
    const cleanupPointer = initGlobalPointerListener();

    // 2. Initialize Lenis smooth scroll (disabled if reduced motion)
    initPublicSmoothScroll(prefersReducedMotion);

    // 3. Live UTC clock
    const updateTime = () => {
      const now = new Date();
      setTimeUtc(now.toISOString().substring(11, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => {
      cleanupPointer();
      destroyPublicSmoothScroll();
      clearInterval(interval);
    };
  }, [prefersReducedMotion]);

  // Scroll to top on route change & close mobile menu
  useEffect(() => {
    window.scrollTo(0, 0);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#F1EDE2] text-[#121110] flex flex-col relative selection:bg-[#FF4A1C] selection:text-[#121110]">
      <SkipLink />

      {/* Custom Signature Ember Cursor */}
      <AwwwardsCursor />

      {/* Tactile Analog Grain & Architectural Coordinate Background */}
      <KineticBackground />

      {/* Public Header / Editorial Paper Navbar */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#F1EDE2]/90 border-b border-[#121110] transition-colors">
        <nav
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between"
          aria-label="Public Navigation"
        >
          {/* Brand Logo & Editorial Metadata */}
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-3 font-display font-black text-2xl tracking-normal text-[#121110] hover:text-[#FF4A1C] transition-colors group"
              data-cursor-text="HOME"
            >
              <div className="p-2 rounded-md bg-[#FAF7F0] border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] group-hover:border-[#FF4A1C] group-hover:shadow-[2px_2px_0px_#FF4A1C] transition-all">
                <ShieldAlert className="w-5 h-5 text-[#FF4A1C]" aria-hidden="true" />
              </div>
              <span className="font-display tracking-tight text-3xl font-normal uppercase">DETRIX</span>
            </Link>

            <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F0] border border-[#121110]/20 text-[11px] font-mono text-[#57534E] font-medium">
              <span className="w-2 h-2 rounded-full bg-[#FF4A1C] animate-pulse" />
              <span>GSQL SENTINEL ONLINE</span>
            </div>
          </div>

          {/* Desktop Editorial Section Anchors */}
          <div className="hidden md:flex items-center gap-8 font-mono text-xs uppercase tracking-wider text-[#121110] font-bold">
            <Link
              to="/#intelligence"
              className="hover:text-[#FF4A1C] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[#FF4A1C] hover:after:w-full after:transition-all"
              data-cursor-text="GO"
            >
              01 / Intelligence
            </Link>
            <Link
              to="/#how-it-works"
              className="hover:text-[#FF4A1C] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[#FF4A1C] hover:after:w-full after:transition-all"
              data-cursor-text="GO"
            >
              02 / Architecture
            </Link>
            <Link
              to="/#technology"
              className="hover:text-[#FF4A1C] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[#FF4A1C] hover:after:w-full after:transition-all"
              data-cursor-text="GO"
            >
              03 / Workbench
            </Link>
            <Link
              to="/type-lab"
              className="hover:text-[#FF4A1C] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[#FF4A1C] hover:after:w-full after:transition-all"
              data-cursor-text="LAB"
            >
              04 / Type Lab
            </Link>
          </div>

          {/* Desktop Action CTAs */}
          <div className="hidden sm:flex items-center gap-4">
            <Link to="/login" data-cursor-text="LOGIN">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs font-mono uppercase text-[#121110] font-bold hover:text-[#FF4A1C]"
              >
                Sign In
              </Button>
            </Link>
            <Link to="/register" data-cursor-text="JOIN">
              <button
                type="button"
                className="bg-[#121110] hover:bg-[#FF4A1C] text-[#FAF7F0] font-mono text-xs uppercase font-bold px-5 py-2.5 border-1.5 border-[#121110] shadow-[3px_3px_0px_#121110] hover:shadow-[3px_3px_0px_#121110] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-all cursor-pointer rounded-none"
              >
                Request Access
              </button>
            </Link>
          </div>

          {/* Mobile Hamburger Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2.5 border-1.5 border-[#121110] bg-[#FAF7F0] text-[#121110] shadow-[2px_2px_0px_#121110] min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
            aria-label="Toggle mobile navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </nav>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className="md:hidden border-b-2 border-[#121110] bg-[#FAF7F0] px-6 py-8 space-y-6 font-mono text-sm uppercase tracking-wider"
            aria-label="Mobile Navigation Menu"
          >
            <div className="flex flex-col space-y-4">
              <Link
                to="/#intelligence"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-3 border border-[#121110]/20 hover:border-[#121110] hover:bg-[#F1EDE2] hover:text-[#FF4A1C] transition-colors min-h-[44px] flex items-center font-bold"
              >
                01 / Intelligence
              </Link>
              <Link
                to="/#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-3 border border-[#121110]/20 hover:border-[#121110] hover:bg-[#F1EDE2] hover:text-[#FF4A1C] transition-colors min-h-[44px] flex items-center font-bold"
              >
                02 / Architecture
              </Link>
              <Link
                to="/#technology"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-3 border border-[#121110]/20 hover:border-[#121110] hover:bg-[#F1EDE2] hover:text-[#FF4A1C] transition-colors min-h-[44px] flex items-center font-bold"
              >
                03 / Workbench
              </Link>
              <Link
                to="/type-lab"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-3 border border-[#121110]/20 hover:border-[#121110] hover:bg-[#F1EDE2] hover:text-[#FF4A1C] transition-colors min-h-[44px] flex items-center font-bold"
              >
                04 / Type Lab
              </Link>
            </div>

            <div className="pt-6 border-t border-[#121110] flex flex-col gap-3">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="w-full">
                <Button variant="secondary" size="md" className="w-full justify-center min-h-[44px] bg-[#FAF7F0] border-1.5 border-[#121110] text-[#121110] font-bold">
                  Sign In
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="w-full">
                <Button variant="primary" size="md" className="w-full justify-center min-h-[44px] bg-[#121110] hover:bg-[#FF4A1C] text-[#FAF7F0] font-bold border-1.5 border-[#121110]">
                  Request Access
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 relative z-10">
        <Outlet />
      </main>

      {/* Public Footer */}
      <footer className="relative z-10 border-t-2 border-[#121110] bg-[#E7E2D5] py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 text-xs text-[#57534E] font-mono">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-[#FAF7F0] border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110]">
              <ShieldAlert className="w-4 h-4 text-[#FF4A1C]" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[#121110] font-normal tracking-wide text-lg font-display uppercase block">DETRIX</span>
              <span className="text-[11px] text-[#57534E]">Autonomous Graph Fraud-Investigation Platform</span>
            </div>
          </div>

          <div className="flex items-center gap-8 font-bold text-[#121110]">
            <Link to="/#privacy" className="hover:text-[#FF4A1C] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/#terms" className="hover:text-[#FF4A1C] transition-colors">
              Terms of Service
            </Link>
            <Link to="/type-lab" className="hover:text-[#FF4A1C] transition-colors">
              Kinetic Type Lab
            </Link>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-[#57534E]">
            <span className="px-3 py-1 bg-[#FAF7F0] border-1.5 border-[#121110] text-[#121110] font-bold">
              {timeUtc}
            </span>
            <span>&copy; {new Date().getFullYear()} DETRIX Technologies.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
