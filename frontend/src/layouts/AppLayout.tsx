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
    { label: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
    { label: 'Cases', path: '/app/cases', icon: FolderGit2 },
    { label: 'Decisions', path: '/app/decisions', icon: Scale },
    { label: 'Compliance', path: '/app/compliance', icon: FileCheck2 },
    { label: 'Activity', path: '/app/audit-logs', icon: History },
    { label: 'Settings', path: '/app/settings', icon: Settings },
  ];

  const roleLabel = user?.role
    ?.replace('FRAUD_ANALYST_', 'Fraud analyst · ')
    .replace('SENIOR_INVESTIGATOR_', 'Senior investigator · ')
    .replace('ADMIN', 'Administrator') || 'Analyst';

  return (
    <div className="min-h-screen bg-[#F7F3EA] text-[#26362E] flex flex-col font-body selection:bg-[#D9563B]/15 selection:text-[#26362E]">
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
            className="fixed inset-0 z-40 bg-[#26362E]/35 backdrop-blur-xs md:hidden"
            aria-hidden="true"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed md:static inset-y-0 left-0 z-50 w-64 border-r border-[#DDD6C8] bg-[#FFFCF6] flex flex-col select-none flex-shrink-0 transform transition-transform duration-200 ease-in-out md:translate-x-0 ${
            mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          aria-label="Application Navigation"
        >
          {/* App Header Logo */}
          <div className="h-16 border-b border-[#DDD6C8] px-4 flex items-center justify-between bg-[#FFFCF6]">
            <Link
              to="/app/dashboard"
              className="flex items-center gap-2.5 font-display font-semibold text-lg tracking-tight text-[#26362E] group"
            >
              <div className="w-8 h-8 rounded-xl bg-[#26362E] text-[#FFFCF6] flex items-center justify-center shadow-xs group-hover:bg-[#D9563B] transition-colors">
                <ShieldCheck className="w-4.5 h-4.5" aria-hidden="true" />
              </div>
              <span className="font-display font-bold tracking-tight text-lg text-[#26362E]">DETRIX</span>
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="md:hidden p-1 text-[#6F7368] hover:text-[#26362E]"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" data-lenis-prevent="true">
            <div className="px-2.5 pb-2 text-[10px] font-mono uppercase tracking-wider text-[#8C8A7F] font-medium">
              Workspace
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all min-h-[40px] ${
                    isActive
                      ? 'bg-[#E5ECE4] text-[#26362E] shadow-xs'
                      : 'text-[#6F7368] hover:text-[#26362E] hover:bg-[#F7F3EA]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-[#D9563B]' : 'text-[#8C8A7F]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Session Profile & Security Badge */}
          <div className="p-3 border-t border-[#DDD6C8] bg-[#F7F3EA] flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              <div className="w-8 h-8 rounded-full bg-[#EEE8DC] border border-[#DDD6C8] text-[#26362E] flex items-center justify-center font-mono font-semibold text-xs flex-shrink-0">
                <User className="w-4 h-4 text-[#6F7368]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-[#26362E] truncate">
                  {user?.full_name || 'Authorized Analyst'}
                </span>
                <span className="text-[10px] text-[#6F7368] font-medium truncate">
                  {roleLabel}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="text-[#8C8A7F] hover:text-[#B94738] p-1.5 rounded-lg hover:bg-[#FFFCF6] transition-colors cursor-pointer"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Main Application Body */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* App Topbar */}
          <header className="h-16 border-b border-[#DDD6C8] bg-[#F7F3EA]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3 flex-shrink-0 z-10">
            {/* Left: Mobile Toggle, Breadcrumbs & Search */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="md:hidden p-2 rounded-lg text-[#6F7368] hover:text-[#26362E] hover:bg-[#EEE8DC] min-w-[36px] min-h-[36px] flex items-center justify-center border border-[#DDD6C8]"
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
                className="flex items-center gap-2 max-w-sm w-full bg-[#FFFCF6] border border-[#DDD6C8] rounded-full px-3.5 py-1.5 text-xs text-[#6F7368] hover:border-[#B8C9B6] hover:text-[#26362E] transition-all cursor-pointer text-left shadow-2xs"
                aria-label="Open Command Search Palette"
              >
                <Search className="w-3.5 h-3.5 text-[#8C8A7F]" aria-hidden="true" />
                <span className="truncate flex-1 font-mono text-[11px]">
                  Search cases and accounts (⌘K)…
                </span>
                <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[9px] font-mono bg-[#F7F3EA] border border-[#DDD6C8] rounded text-[#6F7368] font-medium">
                  ⌘K
                </kbd>
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFCF6] text-[#6F7368] border border-[#DDD6C8] text-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-[#486B53]" aria-hidden="true" />
              <span>{roleLabel}</span>
            </div>
          </header>

          {/* App Content Page Container */}
          <main
            id="main-content"
            className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#F7F3EA] relative"
            data-lenis-prevent="true"
          >
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
