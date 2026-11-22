import React, { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { AppLayout } from '@/layouts/AppLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AnchorRedirect } from '@/components/common/AnchorRedirect';

// Route-level lazy loading
const HomePage = lazy(() => import('@/pages/public/HomePage').then((m) => ({ default: m.HomePage })));
const LoginPage = lazy(() => import('@/pages/public/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('@/pages/public/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const TypeLabPage = lazy(() => import('@/pages/public/TypeLabPage').then((m) => ({ default: m.TypeLabPage })));

const DashboardPage = lazy(() => import('@/pages/app/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const CasesPage = lazy(() => import('@/pages/app/CasesPage').then((m) => ({ default: m.CasesPage })));
const InvestigationPage = lazy(() => import('@/pages/app/InvestigationPage').then((m) => ({ default: m.InvestigationPage })));
const DecisionsPage = lazy(() => import('@/pages/app/DecisionsPage').then((m) => ({ default: m.DecisionsPage })));
const CompliancePage = lazy(() => import('@/pages/app/CompliancePage').then((m) => ({ default: m.CompliancePage })));
const AuditLogsPage = lazy(() => import('@/pages/app/AuditLogsPage').then((m) => ({ default: m.AuditLogsPage })));
const SettingsPage = lazy(() => import('@/pages/app/SettingsPage').then((m) => ({ default: m.SettingsPage })));

const SuspenseLoader: React.FC = () => (
  <div className="min-h-[50vh] flex items-center justify-center font-mono text-xs text-neon-cyan animate-pulse">
    <span>LOADING DETRIX DOCKET...</span>
  </div>
);

export const router = createBrowserRouter([
  // Public & Landing Routes (PublicLayout with Persistent Background Canvas & Lenis)
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<SuspenseLoader />}>
            <HomePage />
          </Suspense>
        ),
      },
      {
        path: 'login',
        element: (
          <Suspense fallback={<SuspenseLoader />}>
            <LoginPage />
          </Suspense>
        ),
      },
      {
        path: 'register',
        element: (
          <Suspense fallback={<SuspenseLoader />}>
            <RegisterPage />
          </Suspense>
        ),
      },
      {
        path: 'forgot-password',
        element: (
          <Suspense fallback={<SuspenseLoader />}>
            <ForgotPasswordPage />
          </Suspense>
        ),
      },
      {
        path: 'type-lab',
        element: (
          <Suspense fallback={<SuspenseLoader />}>
            <TypeLabPage />
          </Suspense>
        ),
      },
      // Section Anchor Redirects (Section 8)
      { path: 'intelligence', element: <AnchorRedirect targetAnchor="intelligence" /> },
      { path: 'how-it-works', element: <AnchorRedirect targetAnchor="how-it-works" /> },
      { path: 'technology', element: <AnchorRedirect targetAnchor="technology" /> },
      { path: 'about', element: <AnchorRedirect targetAnchor="how-it-works" /> },
    ],
  },

  // App Routes (Dense, Functional, Native Scrolling, No Canvas, Protected via RBAC)
  {
    path: '/app',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/app/dashboard" replace /> },
      {
        path: 'dashboard',
        element: (
          <Suspense fallback={<SuspenseLoader />}>
            <DashboardPage />
          </Suspense>
        ),
      },
      {
        path: 'cases',
        element: (
          <Suspense fallback={<SuspenseLoader />}>
            <CasesPage />
          </Suspense>
        ),
      },
      {
        path: 'cases/:caseId',
        element: (
          <Suspense fallback={<SuspenseLoader />}>
            <InvestigationPage />
          </Suspense>
        ),
      },
      {
        path: 'investigation/:caseId',
        element: (
          <Suspense fallback={<SuspenseLoader />}>
            <InvestigationPage />
          </Suspense>
        ),
      },
      {
        path: 'decisions',
        element: (
          <Suspense fallback={<SuspenseLoader />}>
            <DecisionsPage />
          </Suspense>
        ),
      },
      {
        path: 'compliance',
        element: (
          <Suspense fallback={<SuspenseLoader />}>
            <CompliancePage />
          </Suspense>
        ),
      },
      {
        path: 'audit-logs',
        element: (
          <Suspense fallback={<SuspenseLoader />}>
            <AuditLogsPage />
          </Suspense>
        ),
      },
      {
        path: 'settings',
        element: (
          <Suspense fallback={<SuspenseLoader />}>
            <SettingsPage />
          </Suspense>
        ),
      },
    ],
  },

  // Catch-all
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
