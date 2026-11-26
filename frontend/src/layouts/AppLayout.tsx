import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { MockBanner } from '@/components/ui/MockBanner';
import { SkipLink } from '@/components/ui/SkipLink';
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
  User,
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
    { label: 'Operations Center', path: '/app/dashboard', icon: LayoutDashboard },
    { label: 'Case Queue', path: '/app/cases', icon: FolderGit2 },
    { label: 'Decision Governance', path: '/app/decisions', icon: Scale },
    { label: 'Compliance Policies', path: '/app/compliance', icon: FileCheck2 },
    { label: 'Audit Trail', path: '/app/audit-logs', icon: History },
    { label: 'System Governance', path: '/app/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#121110] flex flex-col font-body selection:bg-[#FF4A1C]/15 selection:text-[#FF4A1C]">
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
            className="fixed inset-0 z-40 bg-stone-900/40 backdrop-blur-xs md:hidden"
            aria-hidden="true"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed md:static inset-y-0 left-0 z-50 w-64 border-r border-stone-200/90 bg-white flex flex-col select-none flex-shrink-0 transform transition-transform duration-200 ease-in-out md:translate-x-0 ${
            mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          aria-label="Application Navigation"
        >
          {/* App Header Logo */}
          <div className="h-16 border-b border-stone-200/90 px-4 flex items-center justify-between bg-white">
            <Link
              to="/app/dashboard"
              className="flex items-center gap-2.5 font-display font-bold text-lg tracking-tight text-[#121110]"
            >
              <div className="w-8 h-8 rounded-lg bg-[#FF4A1C] text-white flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="tracking-wide font-black">DETRIX</span>
            </Link>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded bg-stone-100 text-stone-600 border border-stone-200">
                v1.0
              </span>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="md:hidden p-1 text-stone-400 hover:text-stone-700"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" data-lenis-prevent="true">
            <div className="px-2.5 pb-2 text-[10px] font-mono uppercase tracking-wider text-stone-400 font-semibold">
              Investigation Suite
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-all min-h-[40px] ${
                    isActive
                      ? 'bg-stone-900 text-white font-semibold shadow-xs'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/80 font-medium'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-[#FF4A1C]' : 'text-stone-400 group-hover:text-stone-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Session Profile & Security Badge */}
          <div className="p-3 border-t border-stone-200/90 bg-stone-50/70 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              <div className="w-8 h-8 rounded-full bg-stone-200 text-stone-700 flex items-center justify-center font-mono font-bold text-xs flex-shrink-0">
                <User className="w-4 h-4 text-stone-600" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-[#121110] truncate">
                  {user?.full_name || 'Authorized Analyst'}
                </span>
                <span className="text-[10px] font-mono text-[#FF4A1C] font-medium truncate">
                  {user?.role || 'FRAUD_ANALYST_L1'}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="text-stone-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-white transition-colors cursor-pointer"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Main Application Body */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* App Topbar */}
          <header className="h-16 border-b border-stone-200/90 bg-white/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3 flex-shrink-0 z-10">
            {/* Left: Mobile Toggle, Breadcrumbs & Search */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="md:hidden p-2 rounded-lg text-stone-500 hover:text-stone-800 hover:bg-stone-100 min-w-[36px] min-h-[36px] flex items-center justify-center border border-stone-200"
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
                className="flex items-center gap-2 max-w-sm w-full bg-stone-50/80 border border-stone-200 rounded-lg px-3 py-1.5 text-xs text-stone-500 hover:border-stone-300 hover:text-stone-800 transition-all cursor-pointer text-left shadow-2xs"
                aria-label="Open Command Search Palette"
              >
                <Search className="w-3.5 h-3.5 text-stone-400" aria-hidden="true" />
                <span className="truncate flex-1 font-mono text-[11px]">
                  Search dockets, accounts (⌘K)...
                </span>
                <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[9px] font-mono bg-white border border-stone-200 rounded text-stone-600 font-medium">
                  ⌘K
                </kbd>
              </button>
            </div>

            {/* Right: Infrastructure Status Pills */}
            <div className="flex items-center gap-2 sm:gap-3 text-xs font-mono text-stone-600 flex-shrink-0">
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stone-50 border border-stone-200/80 text-[11px]"
                title="TigerGraph Savanna Graph Database (Active)"
              >
                <Database className="w-3.5 h-3.5 text-[#FF4A1C]" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                <span className="hidden lg:inline font-medium text-stone-700">TigerGraph</span>
              </div>

              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stone-50 border border-stone-200/80 text-[11px]"
                title="MongoDB Atlas Document Store (Online)"
              >
                <Server className="w-3.5 h-3.5 text-[#2A3CFF]" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                <span className="hidden lg:inline font-medium text-stone-700">Atlas</span>
              </div>

              <div className="px-2.5 py-1 rounded-md bg-stone-100 text-stone-800 border border-stone-200 text-[10px] uppercase font-mono font-semibold tracking-wider">
                {user?.role?.replace('FRAUD_ANALYST_', '').replace('SENIOR_INVESTIGATOR_', '') || 'L1'}
              </div>
            </div>
          </header>

          {/* App Content Page Container */}
          <main
            id="main-content"
            className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#F8F7F4] relative"
            data-lenis-prevent="true"
          >
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
