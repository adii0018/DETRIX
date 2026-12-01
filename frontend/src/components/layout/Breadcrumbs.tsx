import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, ShieldCheck } from 'lucide-react';

const ROUTE_LABELS: Record<string, string> = {
  app: 'Workspace',
  dashboard: 'Dashboard',
  cases: 'Cases',
  investigation: 'Investigation',
  decisions: 'Decisions',
  compliance: 'Compliance',
  'audit-logs': 'Activity',
  settings: 'Settings',
};

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);

  // If on /app root or dashboard
  if (pathSegments.length <= 1) {
    return (
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-mono text-[#6F7368] select-none">
        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#EEE8DC] text-[#FF4A1C] font-semibold text-[11px]">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>DETRIX</span>
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-[#B9B4A8]" />
        <span className="text-[#26362E] font-semibold text-[11px]">Dashboard</span>
      </nav>
    );
  }

  let cumulativePath = '';

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-mono text-[#6F7368] select-none flex-wrap">
      <Link
        to="/app/dashboard"
        className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#EEE8DC] text-[#486B53] hover:text-[#D9563B] transition-colors text-[11px] font-medium"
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
            <ChevronRight className="w-3.5 h-3.5 text-[#B9B4A8]" />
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
                className="text-[#6F7368] hover:text-[#26362E] transition-colors truncate max-w-[150px] font-medium text-[11px]"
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
