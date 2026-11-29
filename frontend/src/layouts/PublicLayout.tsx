import React, { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { SkipLink } from '@/components/ui/SkipLink';
import { Button } from '@/components/ui/Button';
import { initPublicSmoothScroll, destroyPublicSmoothScroll } from '@/lib/lenis';
import { initGlobalPointerListener } from '@/stores/usePointerStore';
import { useReducedMotionStore } from '@/stores/useReducedMotionStore';
import { siteConfig } from '@/config/siteConfig';
import { ShieldCheck, Menu, X, ArrowUpRight, ArrowUp } from 'lucide-react';

export const PublicLayout: React.FC = () => {
  const prefersReducedMotion = useReducedMotionStore((s) => s.prefersReducedMotion);
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [announcementVisible, setAnnouncementVisible] = useState(siteConfig.sections.announcement);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const cleanupPointer = initGlobalPointerListener();
    initPublicSmoothScroll(prefersReducedMotion);

    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      cleanupPointer();
      destroyPublicSmoothScroll();
      window.removeEventListener('scroll', onScroll);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#18181B] flex flex-col relative selection:bg-[#FF4A1C]/15 selection:text-[#FF4A1C] overflow-x-hidden">
      <SkipLink />

      {/* A. AURA Announcement Bar */}
      {announcementVisible && (
        <div className="bg-[#18181B] text-[#FAFAF8] border-b border-[#27272A] px-4 py-2 text-xs">
          <div className="max-w-[1320px] mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 mx-auto sm:mx-0">
              <span className="px-2 py-0.5 rounded-full bg-[#FF4A1C] text-white font-mono text-[10px] font-semibold tracking-wide">
                {siteConfig.announcement.badge}
              </span>
              <span className="font-body text-xs text-zinc-200 truncate">
                {siteConfig.announcement.message}
              </span>
              <Link
                to={siteConfig.announcement.ctaHref}
                className="hidden md:inline-flex items-center gap-1 font-mono text-[11px] text-white underline underline-offset-4 hover:text-[#FF4A1C] transition-colors shrink-0"
              >
                <span>{siteConfig.announcement.ctaLabel}</span>
                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setAnnouncementVisible(false)}
              className="text-zinc-400 hover:text-white p-0.5 rounded transition-colors shrink-0 cursor-pointer"
              aria-label="Dismiss announcement"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* B. AURA Sticky Navbar */}
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 ${
          scrolled
            ? 'bg-[#FAFAF8]/90 backdrop-blur-md border-b border-[#E4E4E7] shadow-[0_1px_12px_rgba(0,0,0,0.03)]'
            : 'bg-[#FAFAF8]/75 backdrop-blur-sm border-b border-[#E4E4E7]/60'
        }`}
      >
        <nav
          className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between"
          aria-label="Public Navigation"
        >
          {/* Brand Logo */}
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2.5 font-sans font-semibold text-lg tracking-tight text-[#18181B] hover:opacity-85 transition-opacity group"
            >
              <div className="w-8 h-8 rounded-lg bg-[#18181B] text-white flex items-center justify-center shadow-xs group-hover:bg-[#FF4A1C] transition-colors">
                <ShieldCheck className="w-4.5 h-4.5" aria-hidden="true" />
              </div>
              <span className="font-sans font-bold tracking-tight text-lg text-[#18181B]">
                {siteConfig.brand.name}
              </span>
            </Link>

            <div className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] text-[11px] font-mono text-[#71717A]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>GSQL Sentinel Active</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-[#71717A]">
            {siteConfig.navigation.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="hover:text-[#18181B] transition-colors py-1"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            <Link to="/login">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5]"
              >
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button
                variant="primary"
                size="sm"
                className="text-xs font-medium rounded-full px-4"
              >
                <span>Request Access</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="sm:hidden p-2 rounded-lg border border-[#E4E4E7] bg-white text-[#18181B] hover:bg-[#F4F4F5] transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle mobile navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            aria-label="Mobile Navigation Menu"
            className="sm:hidden bg-[#FFFFFF] border-b border-[#E4E4E7] px-4 py-5 space-y-4 shadow-lg"
          >
            <div className="flex flex-col space-y-2.5 text-sm font-medium text-[#18181B]">
              {siteConfig.navigation.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 px-3 rounded-lg hover:bg-[#F4F4F5] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="pt-3 border-t border-[#E4E4E7] flex flex-col gap-2.5">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full justify-center">
                  Sign In
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" className="w-full justify-center">
                  Request Access
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1 flex flex-col relative z-10">
        <Outlet />
      </main>

      {/* N. AURA Editorial Footer */}
      <footer className="bg-[#FFFFFF] border-t border-[#E4E4E7] py-14 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-[1320px] mx-auto space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Brand Summary */}
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#18181B] text-white flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                </div>
                <span className="font-sans font-bold text-base text-[#18181B]">
                  {siteConfig.brand.name}
                </span>
                <span className="text-xs font-mono text-[#71717A]">— {siteConfig.brand.tagline}</span>
              </div>
              <p className="text-sm text-[#71717A] max-w-md leading-relaxed">
                {siteConfig.brand.description}
              </p>
            </div>

            {/* Platform Links */}
            <div className="md:col-span-3 space-y-3">
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#18181B] font-semibold">
                Platform
              </h3>
              <ul className="space-y-2 text-sm text-[#71717A]">
                <li>
                  <Link to="/#intelligence" className="hover:text-[#18181B] transition-colors">
                    Problem &amp; Solution
                  </Link>
                </li>
                <li>
                  <Link to="/#features" className="hover:text-[#18181B] transition-colors">
                    Capabilities
                  </Link>
                </li>
                <li>
                  <Link to="/#how-it-works" className="hover:text-[#18181B] transition-colors">
                    Pipeline Architecture
                  </Link>
                </li>
                <li>
                  <Link to="/#technology" className="hover:text-[#18181B] transition-colors">
                    Interactive Workbench
                  </Link>
                </li>
              </ul>
            </div>

            {/* Governance & Legal */}
            <div className="md:col-span-2 space-y-3">
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#18181B] font-semibold">
                Governance
              </h3>
              <ul className="space-y-2 text-sm text-[#71717A]">
                <li>
                  <Link to="/privacy" className="hover:text-[#18181B] transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-[#18181B] transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link to="/type-lab" className="hover:text-[#18181B] transition-colors">
                    Kinetic Type Lab
                  </Link>
                </li>
              </ul>
            </div>

            {/* Back to Top */}
            <div className="md:col-span-2 flex md:justify-end items-start">
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E4E4E7] bg-[#FAFAF8] text-xs font-mono text-[#18181B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
                aria-label="Back to top"
              >
                <span>Back to top</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E4E4E7] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A] font-mono">
            <span>{siteConfig.footer.copyright}</span>
            <span>Deterministic Noisy-OR • TigerGraph GSQL • SHA-256 Chain</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
