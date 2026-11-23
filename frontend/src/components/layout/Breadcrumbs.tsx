import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, ShieldCheck } from 'lucide-react';

const ROUTE_LABELS: Record<string, string> = {
  app: 'Console',
  dashboard: 'Executive Dashboard',
  cases: 'Case Queue',
  investigation: 'Graph Investigation',
  decisions: 'Decision Governance',
  compliance: 'Compliance Policies',
  'audit-logs': 'Cryptographic Audit Trail',
  settings: 'System Governance',
};

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);

  // If on /app root or dashboard
  if (pathSegments.length <= 1) {
    return (
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-mono text-text-muted select-none">
        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#FAF7F0] border border-[#121110]/30 shadow-[1px_1px_0px_#121110] text-[#FF4A1C] font-bold">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>DETRIX</span>
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-[#121110]/30" />
        <span className="text-text-main font-bold">Executive Dashboard</span>
      </nav>
    );
  }

  let cumulativePath = '';

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-mono text-text-muted select-none flex-wrap">
      <Link
        to="/app/dashboard"
        className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#FAF7F0] border border-[#121110]/30 shadow-[1px_1px_0px_#121110] text-[#121110] hover:text-[#FF4A1C] hover:border-[#FF4A1C] transition-all"
      >
        <ShieldCheck className="w-3.5 h-3.5 text-[#FF4A1C]" aria-hidden="true" />
        <span className="font-bold">DETRIX</span>
      </Link>

      {pathSegments.slice(1).map((segment, index, arr) => {
        cumulativePath += `/${segment}`;
        const isLast = index === arr.length - 1;
        const label = ROUTE_LABELS[segment] || segment.toUpperCase();

        return (
          <React.Fragment key={cumulativePath}>
            <ChevronRight className="w-3.5 h-3.5 text-[#121110]/30" />
            {isLast ? (
              <span
                className="px-2 py-0.5 rounded-md bg-[#121110] text-[#FAF7F0] font-bold tracking-tight shadow-[1px_1px_0px_#FF4A1C] truncate max-w-[220px]"
                aria-current="page"
              >
                {label}
              </span>
            ) : (
              <Link
                to={`/app${cumulativePath}`}
                className="text-text-muted hover:text-text-main transition-colors truncate max-w-[150px] font-medium"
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
