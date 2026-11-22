import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { UserRole } from '@/schemas/auth';
import { Button } from '@/components/ui/Button';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const location = useLocation();
  const { user, isAuthenticated } = useAuthStore();

  // 1. Unauthenticated: Redirect to login with return target
  if (!isAuthenticated || !user) {
    const returnUrl = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${returnUrl}`} replace />;
  }

  // 2. Role Check: Enforce RBAC permissions
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full p-8 rounded-xl bg-surface border border-critical-red/30 text-center shadow-2xl">
          <div className="inline-flex p-3 rounded-full bg-critical-red/10 text-critical-red mb-4">
            <ShieldAlert className="w-8 h-8" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-display font-bold text-text-main mb-2">
            Access Restricted
          </h2>
          <p className="text-xs text-text-muted mb-4 leading-relaxed font-mono">
            Your current assigned role (<span className="text-neon-cyan">{user.role}</span>) does not have
            sufficient permissions to access this console feature.
          </p>
          <div className="p-3 bg-deep-space rounded border border-border-dark text-[11px] font-mono text-text-muted/70 mb-6">
            REQUIRED ROLES: {allowedRoles.join(' • ')}
          </div>
          <Link to="/app/dashboard">
            <Button variant="secondary" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Dashboard</span>
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
