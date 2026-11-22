import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { MockBanner } from '@/components/ui/MockBanner';
import { SkipLink } from '@/components/ui/SkipLink';
import { Badge } from '@/components/ui/Badge';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { useAuthStore } from '@/stores/useAuthStore';
import {
  LayoutDashboard,
  FolderGit2,
  Scale,
  FileCheck2,
  History,
  Settings,
  ShieldCheck,
  Search,
  LogOut,
  Database,
  Server,
  Menu,
  X,
} from 'lucide-react';

export const AppLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Global Keyboard Shortcut: ⌘K or Ctrl+K opens Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
    { label: 'Case Queue', path: '/app/cases', icon: FolderGit2 },
    { label: 'Decision Center', path: '/app/decisions', icon: Scale },
    { label: 'Compliance Policies', path: '/app/compliance', icon: FileCheck2 },
    { label: 'Audit Trail', path: '/app/audit-logs', icon: History },
    { label: 'Settings', path: '/app/settings', icon: Settings },
  ];

  const roleColor =
    user?.role === 'OPS_MANAGER'
      ? 'border-warning-amber text-warning-amber'
      : user?.role === 'SENIOR_INVESTIGATOR_L2'
      ? 'border-electric-violet text-electric-violet'
      : 'border-neon-cyan text-neon-cyan';

  return (
    <div className="min-h-screen bg-deep-space text-text-main flex flex-col font-body selection:bg-neon-cyan/20 selection:text-neon-cyan">
      <SkipLink />
      <MockBanner />

      {/* Global Command Palette & Toasts */}
      <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <ToastContainer />

      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile Backdrop */}
        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs md:hidden"
            aria-hidden="true"
          />
        )}

        {/* Sidebar (Desktop persistent, Mobile off-canvas drawer) */}
        <aside
          className={`fixed md:static inset-y-0 left-0 z-50 w-64 border-r border-border-dark bg-surface flex flex-col select-none flex-shrink-0 transform transition-transform duration-200 ease-in-out md:translate-x-0 ${
            mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          aria-label="Application Navigation"
        >
          {/* App Header Logo */}
          <div className="h-14 border-b border-border-dark px-4 flex items-center justify-between">
            <Link
              to="/app/dashboard"
              className="flex items-center gap-2 font-display font-bold text-lg text-text-main"
            >
              <ShieldCheck className="w-5 h-5 text-neon-cyan" aria-hidden="true" />
              <span>DETRIX</span>
            </Link>
            <div className="flex items-center gap-2">
              <Badge variant="default" className="text-[10px] tracking-widest text-neon-cyan border-neon-cyan/30">
                CONSOLE
              </Badge>
              {/* Close Mobile Sidebar */}
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="md:hidden p-1 text-text-muted hover:text-text-main"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto" data-lenis-prevent="true">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md font-nav text-xs uppercase tracking-wider font-medium transition-colors min-h-[44px] ${
                    isActive
                      ? 'bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/30 font-semibold shadow-xs'
                      : 'text-text-muted hover:text-text-main hover:bg-surface-light'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Session Profile & Role */}
          <div className="p-3 border-t border-border-dark bg-deep-space/50 flex items-center justify-between">
            <div className="flex flex-col min-w-0 pr-2">
              <span className="text-xs font-semibold text-text-main truncate">
                {user?.full_name || 'Authorized Analyst'}
              </span>
              <span className={`text-[10px] font-mono truncate ${roleColor}`}>
                {user?.role || 'FRAUD_ANALYST_L1'}
              </span>
            </div>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="text-text-muted hover:text-critical-red p-2 rounded transition-colors cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Main Application Body */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* App Topbar */}
          <header className="h-14 border-b border-border-dark bg-surface/50 px-4 sm:px-6 flex items-center justify-between gap-3">
            {/* Left: Mobile Menu Toggle, Breadcrumbs & Quick Search Trigger */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {/* Mobile Hamburger Toggle */}
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="md:hidden p-2 rounded text-text-muted hover:text-text-main hover:bg-surface-light min-w-[44px] min-h-[44px] flex items-center justify-center"
                aria-label="Open navigation sidebar"
                aria-expanded={mobileSidebarOpen}
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="hidden sm:block">
                <Breadcrumbs />
              </div>

              {/* Clickable Quick Command Search Trigger */}
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="flex items-center gap-2 max-w-sm w-full bg-deep-space/80 border border-border-dark rounded px-3 py-1.5 text-xs text-text-muted hover:border-border-light hover:text-text-main transition-colors cursor-pointer text-left min-h-[36px]"
                aria-label="Open Command Search Palette"
              >
                <Search className="w-3.5 h-3.5 text-neon-cyan" aria-hidden="true" />
                <span className="truncate flex-1 font-mono text-[11px]">
                  Search cases, accounts, or ⌘K...
                </span>
                <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[9px] font-mono bg-surface border border-border-dark rounded text-text-muted">
                  ⌘K
                </kbd>
              </button>
            </div>

            {/* Right: Live Infrastructure Health Indicators */}
            <div className="flex items-center gap-3 sm:gap-4 text-xs font-mono text-text-muted flex-shrink-0">
              <div className="flex items-center gap-1.5" title="TigerGraph Savanna Graph Database">
                <Database className="w-3.5 h-3.5 text-neon-cyan" />
                <span className="w-1.5 h-1.5 rounded-full bg-success-green animate-pulse" aria-hidden="true" />
                <span className="hidden lg:inline text-[11px]">TigerGraph</span>
              </div>

              <div className="flex items-center gap-1.5" title="MongoDB Atlas Document Store">
                <Server className="w-3.5 h-3.5 text-electric-violet" />
                <span className="w-1.5 h-1.5 rounded-full bg-success-green animate-pulse" aria-hidden="true" />
                <span className="hidden lg:inline text-[11px]">Atlas</span>
              </div>

              <div className={`px-2 py-0.5 rounded border text-[10px] uppercase font-mono ${roleColor}`}>
                {user?.role?.replace('FRAUD_ANALYST_', '').replace('SENIOR_INVESTIGATOR_', '') || 'L1'}
              </div>
            </div>
          </header>

          {/* App Content Page Container */}
          <main
            id="main-content"
            className="flex-1 overflow-y-auto p-4 sm:p-6 bg-deep-space relative"
            data-lenis-prevent="true"
          >
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
