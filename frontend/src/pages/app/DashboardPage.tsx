import React from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowUpRight, FolderGit2, Network, ShieldCheck } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-dark">
        <div>
          <h1 className="font-display font-bold text-2xl text-text-main">Forensic Operations Center</h1>
          <p className="font-body text-xs text-text-muted mt-1">
            Real-time graph intelligence, triage alerts, and active syndicate investigations
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/app/cases">
            <Button variant="secondary" size="sm" className="gap-1.5">
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>View Case Queue</span>
            </Button>
          </Link>
          <Link to="/app/investigation/CASE-84920">
            <Button variant="primary" size="sm" className="gap-1.5">
              <Network className="w-3.5 h-3.5" />
              <span>Launch Graph Investigation</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Investigations', value: '14', change: '+2 today', icon: Network, color: 'text-neon-cyan' },
          { label: 'Pending Fraud Alerts', value: '38', change: '5 critical', icon: AlertCircle, color: 'text-warning-amber' },
          { label: 'Rings Disrupted', value: '6', change: 'Syndicates', icon: ShieldCheck, color: 'text-success-green' },
          { label: 'Avg Turnaround', value: '4.2m', change: 'Deterministic', icon: ArrowUpRight, color: 'text-electric-violet' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="p-4 rounded-lg bg-surface border border-border-dark flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-nav text-xs uppercase tracking-wider text-text-muted">{kpi.label}</span>
                <Icon className={`w-4 h-4 ${kpi.color}`} aria-hidden="true" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-display font-black text-2xl text-text-main">{kpi.value}</span>
                <span className="font-mono text-[11px] text-text-muted">{kpi.change}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Triage Alert Queue Snapshot */}
      <div className="rounded-lg bg-surface border border-border-dark overflow-hidden">
        <div className="p-4 border-b border-border-dark flex items-center justify-between">
          <h2 className="font-display font-semibold text-sm text-text-main">Priority Alert Ingestion Queue</h2>
          <Badge variant="synthetic">SYNTHETIC FEED</Badge>
        </div>
        <div className="divide-y divide-border-dark font-mono text-xs">
          {[
            { id: 'ALT-1092', account: 'ACC_MULE_EXIT', type: 'Mule Fan-Out Velocity', score: '0.92', status: 'PENDING' },
            { id: 'ALT-1093', account: 'ACC_FRAUD_SHDEV_01', type: 'Shared Device Farm', score: '0.84', status: 'IN_REVIEW' },
            { id: 'ALT-1094', account: 'ACC_RING_01', type: 'Circular Transfer Corridor', score: '0.78', status: 'ANALYZING' },
          ].map((row) => (
            <div key={row.id} className="p-4 flex items-center justify-between hover:bg-surface-light transition-colors">
              <div className="flex items-center gap-4">
                <span className="font-bold text-neon-cyan">{row.id}</span>
                <Badge variant="entity" entityType="account">{row.account}</Badge>
                <span className="text-text-muted hidden md:inline">{row.type}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-critical-red">{row.score} RISK</span>
                <Link to={`/app/investigation/${row.id}`}>
                  <Button variant="outline" size="sm">Investigate</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
