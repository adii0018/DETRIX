import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const ROUTE_LABELS: Record<string, string> = {
  app: 'Console',
  dashboard: 'Executive Dashboard',
  cases: 'Case Queue',
  investigation: 'Graph Investigation',
  decisions: 'Decision Center',
  compliance: 'Compliance Policies',
  'audit-logs': 'Audit Trail',
  settings: 'System Settings',
};

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);

  // If on /app root or dashboard
  if (pathSegments.length <= 1) {
    return (
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-mono text-text-muted">
        <span className="flex items-center gap-1 text-neon-cyan font-medium">
          <Home className="w-3.5 h-3.5" aria-hidden="true" />
          <span>DETRIX</span>
        </span>
        <ChevronRight className="w-3 h-3 text-text-muted/40" />
        <span className="text-text-main font-semibold">Executive Dashboard</span>
      </nav>
    );
  }

  let cumulativePath = '';

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-mono text-text-muted">
      <Link
        to="/app/dashboard"
        className="flex items-center gap-1 text-text-muted hover:text-neon-cyan transition-colors"
      >
        <Home className="w-3.5 h-3.5" aria-hidden="true" />
        <span>DETRIX</span>
      </Link>

      {pathSegments.slice(1).map((segment, index, arr) => {
        cumulativePath += `/${segment}`;
        const isLast = index === arr.length - 1;
        const label = ROUTE_LABELS[segment] || segment.toUpperCase();

        return (
          <React.Fragment key={cumulativePath}>
            <ChevronRight className="w-3 h-3 text-text-muted/40" />
            {isLast ? (
              <span className="text-text-main font-semibold truncate max-w-[200px]" aria-current="page">
                {label}
              </span>
            ) : (
              <Link
                to={`/app${cumulativePath}`}
                className="text-text-muted hover:text-text-main transition-colors truncate max-w-[150px]"
              >
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
