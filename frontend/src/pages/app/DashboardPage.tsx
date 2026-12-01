import React, { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  FolderGit2,
  Network,
  ShieldCheck,
  Activity,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Scale,
  BookOpen,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const [filterPriority, setFilterPriority] = useState<'ALL' | 'CRITICAL' | 'WARNING'>('ALL');

  const alerts = [
    {
      id: 'ALT-1092',
      account: 'ACC-84920',
      name: 'Apex Liquidity Services Ltd',
      type: 'Circular transfer pattern',
      score: 0.894,
      tier: 'CRITICAL',
      amount: '$450,000',
      time: '12m ago',
    },
    {
      id: 'ALT-1093',
      account: 'ACC-10294',
      name: 'Vortex Global Remittance',
      type: 'Unusual account connections',
      score: 0.628,
      tier: 'WARNING',
      amount: '$182,400',
      time: '34m ago',
    },
    {
      id: 'ALT-1094',
      account: 'ACC_FRAUD_SHDEV_01',
      name: 'Titan Freight Global',
      type: 'Shared device activity',
      score: 0.842,
      tier: 'CRITICAL',
      amount: '$79,500',
      time: '1h ago',
    },
    {
      id: 'ALT-1095',
      account: 'ACC_RING_01',
      name: 'Krona Merchant Vault',
      type: 'Rapid transaction pattern',
      score: 0.778,
      tier: 'WARNING',
      amount: '$310,000',
      time: '2h ago',
    },
  ];

  const filteredAlerts = alerts.filter((a) => filterPriority === 'ALL' || a.tier === filterPriority);

  const metrics = [
    { label: 'Cases in review', value: '14', note: '+3 added today', icon: FolderGit2, tone: 'bg-[#EEE8DC] text-[#486B53]' },
    { label: 'High-priority alerts', value: '38', note: '5 need attention first', icon: AlertCircle, tone: 'bg-[#F3E4DA] text-[#B94738]' },
    { label: 'Fraud rings disrupted', value: '6', note: '$3.4M in flagged activity', icon: ShieldCheck, tone: 'bg-[#E5ECE4] text-[#486B53]' },
    { label: 'Average review time', value: '4.2m', note: 'Across recent cases', icon: TrendingUp, tone: 'bg-[#F1E9D5] text-[#8B6428]' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-8 text-[#26362E]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#DDD6C8]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#D9563B]" aria-hidden="true" />
            <span className="font-mono text-[10px] text-[#6F7368] uppercase font-semibold tracking-widest">
              Your team overview
            </span>
          </div>
          <h1 className="font-display font-semibold text-2xl sm:text-3xl text-[#26362E] tracking-tight">
            Fraud operations
          </h1>
          <p className="font-body text-sm text-[#6F7368] mt-1">
            Review new alerts, investigate connected accounts, and record decisions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/app/cases">
            <Button variant="secondary" size="sm" className="gap-2 rounded-full border-[#DDD6C8]">
              <FolderGit2 className="w-4 h-4" />
              <span>Open case queue</span>
            </Button>
          </Link>
          <Link to="/app/investigation/CASE-84920">
            <Button variant="primary" size="sm" className="gap-2 rounded-full">
              <Network className="w-4 h-4" />
              <span>Start an investigation</span>
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="p-4 rounded-2xl bg-[#FFFCF6] border border-[#DDD6C8] shadow-[0_2px_8px_rgba(38,54,46,0.04)] flex flex-col justify-between min-h-32">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#6F7368]">{metric.label}</span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${metric.tone}`}>
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2">
                <span className="font-display font-semibold text-2xl text-[#26362E]">{metric.value}</span>
                <span className="text-[11px] text-[#6F7368] text-right">{metric.note}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 rounded-2xl bg-[#FFFCF6] border border-[#DDD6C8] shadow-[0_2px_8px_rgba(38,54,46,0.04)] overflow-hidden flex flex-col" aria-labelledby="alerts-title">
          <div className="p-4 border-b border-[#DDD6C8] bg-[#F7F3EA] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#E5ECE4] text-[#486B53] flex items-center justify-center">
                <Activity className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 id="alerts-title" className="font-display font-semibold text-base text-[#26362E]">Alerts to review</h2>
                <p className="text-xs text-[#6F7368]">Start with the highest-risk activity.</p>
              </div>
            </div>

            <div className="flex items-center gap-1 bg-[#EEE8DC] p-1 rounded-xl border border-[#DDD6C8] text-xs" aria-label="Filter alerts">
              {([
                ['ALL', 'All alerts'],
                ['CRITICAL', 'High priority'],
                ['WARNING', 'Review'],
              ] as const).map(([tier, label]) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setFilterPriority(tier)}
                  aria-pressed={filterPriority === tier}
                  className={`px-2.5 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                    filterPriority === tier ? 'bg-[#FFFCF6] text-[#26362E] shadow-sm' : 'text-[#6F7368] hover:text-[#26362E]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#EEE8DC] flex-1">
            {filteredAlerts.map((row) => (
              <article key={row.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F7F3EA]/70 transition-colors">
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <div className="flex flex-col min-w-[72px]">
                    <span className="font-mono font-semibold text-xs text-[#B94738]">{row.id}</span>
                    <span className="text-[11px] text-[#8C8A7F]">{row.time}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-[#26362E]">{row.name}</span>
                      <Badge variant="entity" entityType="account" size="sm">{row.account}</Badge>
                    </div>
                    <div className="text-xs text-[#6F7368] flex items-center gap-2 mt-1">
                      <span>{row.type}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#26362E] font-medium">{row.amount}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 self-end sm:self-auto w-full sm:w-auto">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#6F7368]">Risk</span>
                    <Badge variant={row.tier === 'CRITICAL' ? 'critical' : 'warning'} dot className="text-xs">
                      {(row.score * 100).toFixed(1)}%
                    </Badge>
                  </div>
                  <Link to={`/app/investigation/CASE-${row.account.replace('ACC-', '')}`}>
                    <Button variant="secondary" size="sm" className="gap-1 py-1 px-3 text-xs">
                      <span>Review</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Button>
                  </Link>
                </div>
              </article>
            ))}
            {filteredAlerts.length === 0 && (
              <p className="p-8 text-center text-sm text-[#6F7368]">No alerts match this filter.</p>
            )}
          </div>

          <div className="p-3.5 bg-[#F7F3EA] border-t border-[#DDD6C8] px-4 flex items-center justify-between gap-3 text-xs text-[#6F7368]">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#486B53]" />New alerts are ready for review</span>
            <Link to="/app/cases" className="text-[#486B53] hover:text-[#26362E] font-semibold inline-flex items-center gap-1">
              View case queue <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="p-5 rounded-2xl bg-[#E8EEE6] border border-[#D2DDCF] space-y-4" aria-labelledby="next-title">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FFFCF6] text-[#486B53] flex items-center justify-center">
                <AlertCircle className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 id="next-title" className="font-display font-semibold text-base text-[#26362E]">Needs your attention</h2>
                <p className="text-xs text-[#6F7368]">Some actions need an analyst decision.</p>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FFFCF6]/80 border border-[#D2DDCF] text-sm text-[#4B5C4D] leading-relaxed">
              <span className="font-semibold text-[#26362E] block mb-1">3 recommendations are waiting for approval</span>
              Review the evidence and record a decision before any action is taken.
            </div>
            <Link to="/app/decisions" className="inline-flex items-center gap-2 text-sm font-semibold text-[#486B53] hover:text-[#26362E]">
              Review decisions <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </section>

          <section className="p-5 rounded-2xl bg-[#FFFCF6] border border-[#DDD6C8] shadow-[0_2px_8px_rgba(38,54,46,0.04)] space-y-3" aria-labelledby="shortcuts-title">
            <h2 id="shortcuts-title" className="font-display font-semibold text-base text-[#26362E]">Quick links</h2>
            <div className="space-y-2">
              <Link to="/app/cases" className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F7F3EA] border border-[#EEE8DC] text-sm text-[#26362E] hover:border-[#C9D5C6] transition-colors">
                <span className="flex items-center gap-2"><FolderGit2 className="w-4 h-4 text-[#486B53]" />Browse cases</span><ArrowRight className="w-4 h-4 text-[#6F7368]" />
              </Link>
              <Link to="/app/decisions" className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F7F3EA] border border-[#EEE8DC] text-sm text-[#26362E] hover:border-[#C9D5C6] transition-colors">
                <span className="flex items-center gap-2"><Scale className="w-4 h-4 text-[#486B53]" />Pending decisions</span><ArrowRight className="w-4 h-4 text-[#6F7368]" />
              </Link>
              <Link to="/app/compliance" className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F7F3EA] border border-[#EEE8DC] text-sm text-[#26362E] hover:border-[#C9D5C6] transition-colors">
                <span className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-[#486B53]" />Compliance guidance</span><ArrowRight className="w-4 h-4 text-[#6F7368]" />
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
