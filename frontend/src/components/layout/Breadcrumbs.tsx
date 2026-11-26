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
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-mono text-stone-500 select-none">
        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-stone-100 text-[#FF4A1C] font-semibold text-[11px]">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>DETRIX</span>
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-stone-300" />
        <span className="text-stone-800 font-semibold text-[11px]">Executive Dashboard</span>
      </nav>
    );
  }

  let cumulativePath = '';

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-mono text-stone-500 select-none flex-wrap">
      <Link
        to="/app/dashboard"
        className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 hover:text-[#FF4A1C] transition-colors text-[11px] font-medium"
      >
        <ShieldCheck className="w-3.5 h-3.5 text-[#FF4A1C]" aria-hidden="true" />
        <span>DETRIX</span>
      </Link>

      {pathSegments.slice(1).map((segment, index, arr) => {
        cumulativePath += `/${segment}`;
        const isLast = index === arr.length - 1;
        const label = ROUTE_LABELS[segment] || segment.toUpperCase();

        return (
          <React.Fragment key={cumulativePath}>
            <ChevronRight className="w-3.5 h-3.5 text-stone-300" />
            {isLast ? (
              <span
                className="px-2 py-0.5 rounded-md bg-stone-900 text-white font-medium text-[11px] truncate max-w-[220px]"
                aria-current="page"
              >
                {label}
              </span>
            ) : (
              <Link
                to={`/app${cumulativePath}`}
                className="text-stone-500 hover:text-stone-900 transition-colors truncate max-w-[150px] font-medium text-[11px]"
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
