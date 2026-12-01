import React, { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { SkipLink } from '@/components/ui/SkipLink';
import { Button } from '@/components/ui/Button';
import { destroyPublicSmoothScroll, getLenis, initPublicSmoothScroll } from '@/lib/lenis';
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
    setMobileMenuOpen(false);
    const lenis = getLenis();

    if (!location.hash) {
      if (lenis) {
        lenis.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
      return;
    }

    const targetId = decodeURIComponent(location.hash.slice(1));
    let frameId = 0;
    let attempts = 0;

    const scrollToTarget = () => {
      const target = document.getElementById(targetId);
      if (!target) {
        if (attempts++ < 120) frameId = window.requestAnimationFrame(scrollToTarget);
        return;
      }

      if (lenis) {
        lenis.scrollTo(target);
      } else {
        target.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    };

    frameId = window.requestAnimationFrame(scrollToTarget);
    return () => window.cancelAnimationFrame(frameId);
  }, [location.key, location.pathname, location.hash, prefersReducedMotion]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        document.getElementById('public-mobile-menu-toggle')?.focus();
      }
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileMenuOpen]);

  const scrollToTop = () => {
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0);
      return;
    }

    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const isNavigationItemActive = (href: string) =>
    href.startsWith('/#')
      ? location.pathname === '/' && location.hash === href.slice(1)
      : location.pathname === href;

  const currentValueForLink = (href: string) => {
    if (!isNavigationItemActive(href)) return undefined;
    return href.startsWith('/#') ? 'location' : 'page';
  };

  return (
    <div className="min-h-screen bg-[#F7F3EA] text-[#26362E] flex flex-col relative selection:bg-[#D9563B]/15 selection:text-[#D9563B] overflow-x-clip">
      <SkipLink />

      {/* A. AURA Announcement Bar */}
      {announcementVisible && (
        <div className="bg-[#26362E] text-[#F7F3EA] border-b border-[#27272A] px-4 py-2 text-xs">
          <div className="max-w-[1320px] mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 mx-auto sm:mx-0">
              <span className="px-2 py-0.5 rounded-full bg-[#D9563B] text-white font-mono text-[10px] font-semibold tracking-wide">
                {siteConfig.announcement.badge}
              </span>
              <span className="font-body text-xs text-zinc-200 truncate">
                {siteConfig.announcement.message}
              </span>
              <Link
                to={siteConfig.announcement.ctaHref}
                className="hidden md:inline-flex items-center gap-1 font-mono text-[11px] text-white underline underline-offset-4 hover:text-[#D9563B] transition-colors shrink-0"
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
            ? 'bg-[#F7F3EA]/90 backdrop-blur-md border-b border-[#DDD6C8] shadow-[0_1px_12px_rgba(0,0,0,0.03)]'
            : 'bg-[#F7F3EA]/75 backdrop-blur-sm border-b border-[#DDD6C8]/60'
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
              className="flex items-center gap-2.5 font-sans font-semibold text-lg tracking-tight text-[#26362E] hover:opacity-85 transition-opacity group"
            >
              <div className="w-8 h-8 rounded-lg bg-[#26362E] text-white flex items-center justify-center shadow-xs group-hover:bg-[#D9563B] transition-colors">
                <ShieldCheck className="w-4.5 h-4.5" aria-hidden="true" />
              </div>
              <span className="font-sans font-bold tracking-tight text-lg text-[#26362E]">
                {siteConfig.brand.name}
              </span>
            </Link>

            <div className="hidden 2xl:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EEE8DC] border border-[#DDD6C8] text-[11px] font-mono text-[#6F7368]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>GSQL Sentinel Active</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden xl:flex items-center gap-5 text-sm font-medium text-[#6F7368]">
            {siteConfig.navigation.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                aria-current={currentValueForLink(item.href)}
                className={`hover:text-[#26362E] transition-colors py-1 ${
                  isNavigationItemActive(item.href) ? 'text-[#26362E]' : ''
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden xl:flex items-center gap-3">
            <Link to="/login">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs font-medium text-[#26362E] hover:bg-[#EEE8DC]"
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
            className="xl:hidden p-2 rounded-lg border border-[#DDD6C8] bg-[#FFFCF6] text-[#26362E] hover:bg-[#EEE8DC] transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle mobile navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="public-mobile-menu"
            id="public-mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>

        {/* Mobile Drawer */}
        <div
          id="public-mobile-menu"
          hidden={!mobileMenuOpen}
          className="xl:hidden bg-[#FFFCF6] border-b border-[#DDD6C8] px-4 py-5 space-y-4 shadow-lg"
        >
          <div className="flex flex-col space-y-2.5 text-sm font-medium text-[#26362E]">
            {siteConfig.navigation.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={currentValueForLink(item.href)}
                className={`py-2 px-3 rounded-lg hover:bg-[#EEE8DC] transition-colors ${
                  isNavigationItemActive(item.href) ? 'bg-[#EEE8DC] text-[#26362E]' : ''
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="pt-3 border-t border-[#DDD6C8] flex flex-col gap-2.5">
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
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1 flex flex-col relative z-10">
        <Outlet />
      </main>

      {/* N. AURA Editorial Footer */}
      <footer className="bg-[#FFFCF6] border-t border-[#DDD6C8] py-14 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-[1320px] mx-auto space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Brand Summary */}
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#26362E] text-white flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                </div>
                <span className="font-sans font-bold text-base text-[#26362E]">
                  {siteConfig.brand.name}
                </span>
                <span className="text-xs font-mono text-[#6F7368]">— {siteConfig.brand.tagline}</span>
              </div>
              <p className="text-sm text-[#6F7368] max-w-md leading-relaxed">
                {siteConfig.brand.description}
              </p>
            </div>

            {/* Platform Links */}
            <div className="md:col-span-3 space-y-3">
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#26362E] font-semibold">
                Platform
              </h3>
              <ul className="space-y-2 text-sm text-[#6F7368]">
                <li>
                  <Link to="/#intelligence" className="hover:text-[#26362E] transition-colors">
                    Problem &amp; Solution
                  </Link>
                </li>
                <li>
                  <Link to="/#features" className="hover:text-[#26362E] transition-colors">
                    Capabilities
                  </Link>
                </li>
                <li>
                  <Link to="/#how-it-works" className="hover:text-[#26362E] transition-colors">
                    Pipeline Architecture
                  </Link>
                </li>
                <li>
                  <Link to="/#technology" className="hover:text-[#26362E] transition-colors">
                    Interactive Workbench
                  </Link>
                </li>
              </ul>
            </div>

            {/* Governance & Legal */}
            <div className="md:col-span-2 space-y-3">
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#26362E] font-semibold">
                Governance
              </h3>
              <ul className="space-y-2 text-sm text-[#6F7368]">
                <li>
                  <Link to="/#faq" className="hover:text-[#26362E] transition-colors">
                    Governance FAQ
                  </Link>
                </li>
                <li>
                  <Link to="/#stack" className="hover:text-[#26362E] transition-colors">
                    Technology Stack
                  </Link>
                </li>
                <li>
                  <Link to="/type-lab" className="hover:text-[#26362E] transition-colors">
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#DDD6C8] bg-[#F7F3EA] text-xs font-mono text-[#26362E] hover:bg-[#EEE8DC] transition-colors cursor-pointer"
                aria-label="Back to top"
              >
                <span>Back to top</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-[#DDD6C8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6F7368] font-mono">
            <span>{siteConfig.footer.copyright}</span>
            <span>Deterministic Noisy-OR • TigerGraph GSQL • SHA-256 Chain</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
