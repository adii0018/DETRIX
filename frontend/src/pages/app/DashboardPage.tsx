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
  Radio,
  Zap,
  TrendingUp,
  CheckCircle2,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const [filterPriority, setFilterPriority] = useState<'ALL' | 'CRITICAL' | 'WARNING'>('ALL');

  const alerts = [
    {
      id: 'ALT-1092',
      account: 'ACC-84920',
      name: 'Apex Liquidity Services Ltd',
      type: '3-Hop Circular Velocity Ring',
      score: 0.894,
      tier: 'CRITICAL',
      amount: '$450,000',
      time: '12m ago',
    },
    {
      id: 'ALT-1093',
      account: 'ACC-10294',
      name: 'Vortex Global Remittance',
      type: 'High-Fan-In Mule Corridor',
      score: 0.628,
      tier: 'WARNING',
      amount: '$182,400',
      time: '34m ago',
    },
    {
      id: 'ALT-1094',
      account: 'ACC_FRAUD_SHDEV_01',
      name: 'Titan Freight Global',
      type: 'Hardware Fingerprint Collusion',
      score: 0.842,
      tier: 'CRITICAL',
      amount: '$79,500',
      time: '1h ago',
    },
    {
      id: 'ALT-1095',
      account: 'ACC_RING_01',
      name: 'Krona Merchant Vault',
      type: 'Sub-Second Rapid Structuring',
      score: 0.778,
      tier: 'WARNING',
      amount: '$310,000',
      time: '2h ago',
    },
  ];

  const filteredAlerts = alerts.filter((a) => {
    if (filterPriority === 'ALL') return true;
    return a.tier === filterPriority;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-8">
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#FF4A1C] animate-pulse" />
            <span className="font-mono text-[10px] text-[#FF4A1C] uppercase font-semibold tracking-widest">
              MISSION CONTROL // TIGERGRAPH SAVANNA V4.1
            </span>
          </div>
          <h1 className="font-sans font-semibold text-2xl sm:text-3xl text-[#18181B] tracking-tight">
            Forensic Operations{' '}
            <span className="italic font-normal" style={{ fontFamily: 'var(--font-serif)' }}>
              Center
            </span>
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#71717A] mt-1">
            Real-time topology intelligence, Bayesian Noisy-OR triage, and supervised asset protection
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/app/cases">
            <Button variant="secondary" size="sm" className="gap-2 rounded-full border-[#E4E4E7]">
              <FolderGit2 className="w-4 h-4 text-[#71717A]" />
              <span>Case Queue</span>
            </Button>
          </Link>
          <Link to="/app/investigation/CASE-84920">
            <Button variant="primary" size="sm" className="gap-2 rounded-full">
              <Network className="w-4 h-4" />
              <span>Launch Graph Investigation</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Active Investigations',
            value: '14',
            change: '+3 new today',
            sub: '100% GSQL provenanced',
            icon: Network,
            iconColor: 'text-orange-600',
            iconBg: 'bg-orange-50 border-orange-100',
          },
          {
            label: 'Pending Fraud Alerts',
            value: '38',
            change: '5 critical syndicates',
            sub: 'Awaiting human sign-off',
            icon: AlertCircle,
            iconColor: 'text-amber-600',
            iconBg: 'bg-amber-50 border-amber-100',
          },
          {
            label: 'Rings Disrupted',
            value: '6',
            change: '$3.4M capital saved',
            sub: 'Sub-40ms traversal',
            icon: ShieldCheck,
            iconColor: 'text-emerald-600',
            iconBg: 'bg-emerald-50 border-emerald-100',
          },
          {
            label: 'Turnaround Latency',
            value: '4.2m',
            change: 'Deterministic engine',
            sub: 'Zero LLM hallucination',
            icon: TrendingUp,
            iconColor: 'text-blue-600',
            iconBg: 'bg-blue-50 border-blue-100',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="p-4.5 rounded-xl bg-white border border-stone-200/90 shadow-xs hover:border-stone-300 hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-stone-500 font-semibold">
                  {kpi.label}
                </span>
                <div className={`w-8 h-8 rounded-lg ${kpi.iconBg} border flex items-center justify-center shadow-2xs`}>
                  <Icon className={`w-4 h-4 ${kpi.iconColor}`} aria-hidden="true" />
                </div>
              </div>
              <div className="mt-3">
                <div className="flex items-baseline justify-between">
                  <span className="font-display font-bold text-2xl text-stone-900">{kpi.value}</span>
                  <span className="font-mono text-xs font-semibold text-stone-600">{kpi.change}</span>
                </div>
                <div className="font-mono text-[10px] text-stone-400 mt-1">{kpi.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Live Radar HUD & Ingestion Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Priority Alert Ingestion Queue */}
        <div className="lg:col-span-2 rounded-xl bg-white border border-stone-200/90 shadow-xs overflow-hidden flex flex-col">
          <div className="p-4 border-b border-stone-200/90 bg-stone-50/50 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 shadow-2xs">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-sans font-bold text-sm text-stone-900">
                  Priority Ingestion &amp; Triage Stream
                </h2>
                <span className="text-[10px] font-mono text-stone-500">
                  Deterministic Bayesian Risk (Rule 1 &amp; Rule 2)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 bg-stone-100 p-0.5 rounded-lg border border-stone-200/70 font-mono text-xs">
              {(['ALL', 'CRITICAL', 'WARNING'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setFilterPriority(tier)}
                  className={`px-2.5 py-1 rounded-md font-semibold text-[10px] transition-all cursor-pointer ${
                    filterPriority === tier
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-stone-100 font-mono text-xs flex-1 bg-white">
            {filteredAlerts.map((row) => (
              <div
                key={row.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50/60 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div className="flex flex-col min-w-[75px]">
                    <span className="font-bold text-xs text-orange-600">{row.id}</span>
                    <span className="text-[10px] text-stone-400">{row.time}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-stone-900 font-sans">{row.name}</span>
                      <Badge variant="entity" entityType="account" size="sm">
                        {row.account}
                      </Badge>
                    </div>
                    <div className="text-[11px] text-stone-500 flex items-center gap-2 mt-0.5 font-body">
                      <span>{row.type}</span>
                      <span>•</span>
                      <span className="text-stone-900 font-mono font-semibold">{row.amount}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 self-end sm:self-auto w-full sm:w-auto">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-stone-400 uppercase font-semibold">SCORE:</span>
                    <Badge
                      variant={row.tier === 'CRITICAL' ? 'critical' : 'warning'}
                      dot
                      className="text-xs"
                    >
                      {(row.score * 100).toFixed(1)}%
                    </Badge>
                  </div>
                  <Link to={`/app/investigation/CASE-${row.account.replace('ACC-', '')}`}>
                    <Button variant="secondary" size="sm" className="gap-1 py-1 px-3 text-[11px]">
                      <span>Inspect</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-stone-500" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-stone-50/60 border-t border-stone-200/80 px-4 flex items-center justify-between font-mono text-[11px] text-stone-500">
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Kafka consumer lag: 0ms // Ingestion buffer normal
            </span>
            <Link to="/app/cases" className="text-orange-600 hover:text-orange-700 font-semibold">
              View All 38 Dockets &rarr;
            </Link>
          </div>
        </div>

        {/* Right Column (1 Col): Live Engine Telemetry & Cluster Monitor */}
        <div className="space-y-6">
          {/* Tactical Status Card */}
          <div className="p-5 rounded-xl bg-white border border-stone-200/90 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
                <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-stone-900">
                  TigerGraph Cluster Status
                </h3>
              </div>
              <Badge variant="success" dot>
                ONLINE
              </Badge>
            </div>

            <div className="space-y-2.5 font-mono text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-stone-50 border border-stone-200/70">
                <span className="text-stone-500">Savanna Graph REST:</span>
                <span className="font-semibold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 9000 OK (11ms)
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-stone-50 border border-stone-200/70">
                <span className="text-stone-500">GSQL Installed Queries:</span>
                <span className="font-semibold text-stone-900">8 Parameterized</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-stone-50 border border-stone-200/70">
                <span className="text-stone-500">ChromaDB Policy Vector:</span>
                <span className="font-semibold text-blue-600">32 Statutes Active</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-stone-50 border border-stone-200/70">
                <span className="text-stone-500">Deterministic Engine:</span>
                <span className="font-semibold text-orange-600">Python Noisy-OR v1</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-red-50/70 border border-red-200 text-red-900 font-mono text-[11px] leading-relaxed">
              <span className="font-semibold block text-red-700 mb-0.5">RULE 5 COMPLIANCE ALERT:</span>
              3 emergency asset freeze recommendations require verified human signature.
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div className="p-5 rounded-xl bg-white border border-stone-200/90 shadow-xs space-y-3">
            <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-stone-900">
              Forensic Shortcuts
            </h3>
            <div className="grid grid-cols-2 gap-2 font-mono text-xs">
              <Link
                to="/app/decisions"
                className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 text-stone-800 hover:bg-stone-100 hover:border-stone-300 transition-all text-center font-medium shadow-2xs"
              >
                Sign Decisions
              </Link>
              <Link
                to="/app/audit-logs"
                className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 text-stone-800 hover:bg-stone-100 hover:border-stone-300 transition-all text-center font-medium shadow-2xs"
              >
                Verify Hash Chain
              </Link>
              <Link
                to="/app/compliance"
                className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 text-stone-800 hover:bg-stone-100 hover:border-stone-300 transition-all text-center font-medium shadow-2xs"
              >
                AML Statutes
              </Link>
              <Link
                to="/app/settings"
                className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 text-stone-800 hover:bg-stone-100 hover:border-stone-300 transition-all text-center font-medium shadow-2xs"
              >
                Tune Weights
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
