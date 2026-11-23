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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-2 border-[#121110]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#FF4A1C] animate-pulse" />
            <span className="font-mono text-[10px] text-[#FF4A1C] uppercase font-bold tracking-widest">
              MISSION CONTROL // TIGERGRAPH SAVANNA V4.1
            </span>
          </div>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-[#121110] tracking-tight">
            Forensic Operations Center
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#57534E] mt-1 font-medium">
            Real-time topology intelligence, Bayesian Noisy-OR triage, and supervised asset protection
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/app/cases">
            <Button variant="secondary" size="sm" className="gap-2">
              <FolderGit2 className="w-4 h-4 text-[#FF4A1C]" />
              <span>Case Queue</span>
            </Button>
          </Link>
          <Link to="/app/investigation/CASE-84920">
            <Button variant="primary" size="sm" className="gap-2">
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
            accent: 'border-[#121110] bg-[#FAF7F0]',
            iconColor: 'text-[#FF4A1C]',
          },
          {
            label: 'Pending Fraud Alerts',
            value: '38',
            change: '5 critical syndicates',
            sub: 'Awaiting human sign-off',
            icon: AlertCircle,
            accent: 'border-[#121110] bg-[#FAF7F0]',
            iconColor: 'text-[#D97706]',
          },
          {
            label: 'Rings Disrupted',
            value: '6',
            change: '$3.4M capital saved',
            sub: 'Sub-40ms traversal',
            icon: ShieldCheck,
            accent: 'border-[#121110] bg-[#FAF7F0]',
            iconColor: 'text-[#16A34A]',
          },
          {
            label: 'Turnaround Latency',
            value: '4.2m',
            change: 'Deterministic engine',
            sub: 'Zero LLM hallucination',
            icon: TrendingUp,
            accent: 'border-[#121110] bg-[#FAF7F0]',
            iconColor: 'text-[#2A3CFF]',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className={`p-5 rounded-2xl border-2 ${kpi.accent} shadow-[4px_4px_0px_#121110] hover:shadow-[6px_6px_0px_#FF4A1C] hover:-translate-y-0.5 transition-all flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted font-bold">
                  {kpi.label}
                </span>
                <div className="w-8 h-8 rounded-lg bg-white border border-[#121110] flex items-center justify-center shadow-[1px_1px_0px_#121110]">
                  <Icon className={`w-4 h-4 ${kpi.iconColor}`} aria-hidden="true" />
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-baseline justify-between">
                  <span className="font-display font-black text-3xl text-[#121110]">{kpi.value}</span>
                  <span className="font-mono text-xs font-bold text-[#FF4A1C]">{kpi.change}</span>
                </div>
                <div className="font-mono text-[10px] text-text-muted mt-1">{kpi.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Live Radar HUD & Ingestion Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Priority Alert Ingestion Queue */}
        <div className="lg:col-span-2 rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[6px_6px_0px_#121110] overflow-hidden flex flex-col">
          <div className="p-4 border-b-2 border-[#121110] bg-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#FAF7F0] border border-[#121110] flex items-center justify-center text-[#FF4A1C]">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display font-black text-base text-[#121110]">
                  Priority Ingestion &amp; Triage Stream
                </h2>
                <span className="text-[10px] font-mono text-text-muted">
                  Deterministic Bayesian Risk (Rule 1 &amp; Rule 2)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-xs">
              {(['ALL', 'CRITICAL', 'WARNING'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setFilterPriority(tier)}
                  className={`px-2.5 py-1 rounded-lg border font-bold text-[10px] transition-all cursor-pointer ${
                    filterPriority === tier
                      ? 'bg-[#121110] text-[#FAF7F0] border-[#121110] shadow-[2px_2px_0px_#FF4A1C]'
                      : 'bg-white text-text-muted border-[#121110]/30 hover:border-[#121110]'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y-1.5 divide-[#121110]/15 font-mono text-xs flex-1 bg-[#FAF7F0]">
            {filteredAlerts.map((row) => (
              <div
                key={row.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white transition-colors"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div className="flex flex-col min-w-[75px]">
                    <span className="font-black text-xs text-[#FF4A1C]">{row.id}</span>
                    <span className="text-[10px] text-text-muted">{row.time}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#121110]">{row.name}</span>
                      <Badge variant="entity" entityType="account" size="sm">
                        {row.account}
                      </Badge>
                    </div>
                    <div className="text-[11px] text-text-muted flex items-center gap-2 mt-0.5">
                      <span>{row.type}</span>
                      <span>•</span>
                      <span className="text-[#121110] font-bold">{row.amount}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 self-end sm:self-auto w-full sm:w-auto">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-text-muted uppercase font-bold">SCORE:</span>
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
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#FF4A1C]" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-[#E7E2D5]/40 border-t-1.5 border-[#121110] px-4 flex items-center justify-between font-mono text-[11px] text-text-muted">
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#FF4A1C]" />
              Kafka consumer lag: 0ms // Ingestion buffer normal
            </span>
            <Link to="/app/cases" className="text-[#FF4A1C] hover:underline font-bold">
              View All 38 Dockets &rarr;
            </Link>
          </div>
        </div>

        {/* Right Column (1 Col): Live Engine Telemetry & Cluster Monitor */}
        <div className="space-y-6">
          {/* Tactical Status Card */}
          <div className="p-5 rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[6px_6px_0px_#121110] space-y-4">
            <div className="flex items-center justify-between border-b-1.5 border-[#121110] pb-3">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#FF4A1C] animate-pulse" />
                <h3 className="font-display font-black text-sm uppercase text-[#121110]">
                  TigerGraph Cluster Status
                </h3>
              </div>
              <Badge variant="success" dot>
                ONLINE
              </Badge>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#121110] shadow-[1px_1px_0px_#121110]">
                <span className="text-text-muted">Savanna Graph REST:</span>
                <span className="font-bold text-[#16A34A] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 9000 OK (11ms)
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#121110] shadow-[1px_1px_0px_#121110]">
                <span className="text-text-muted">GSQL Installed Queries:</span>
                <span className="font-bold text-[#121110]">8 Parameterized</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#121110] shadow-[1px_1px_0px_#121110]">
                <span className="text-text-muted">ChromaDB Policy Vector:</span>
                <span className="font-bold text-[#2A3CFF]">32 Statutes Active</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#121110] shadow-[1px_1px_0px_#121110]">
                <span className="text-text-muted">Deterministic Engine:</span>
                <span className="font-bold text-[#FF4A1C]">Python Noisy-OR v1</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#DC2626] text-[#7F1D1D] font-mono text-[11px] leading-relaxed">
              <span className="font-bold block text-[#DC2626] mb-0.5">RULE 5 COMPLIANCE ALERT:</span>
              3 emergency asset freeze recommendations require verified human signature.
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div className="p-5 rounded-2xl bg-white border-2 border-[#121110] shadow-[4px_4px_0px_#121110] space-y-3">
            <h3 className="font-display font-black text-sm uppercase text-[#121110]">
              Forensic Shortcuts
            </h3>
            <div className="grid grid-cols-2 gap-2 font-mono text-xs">
              <Link
                to="/app/decisions"
                className="p-3 rounded-xl bg-[#FAF7F0] border border-[#121110] hover:bg-[#FF4A1C] hover:text-white transition-all text-center font-bold shadow-[2px_2px_0px_#121110]"
              >
                Sign Decisions
              </Link>
              <Link
                to="/app/audit-logs"
                className="p-3 rounded-xl bg-[#FAF7F0] border border-[#121110] hover:bg-[#FF4A1C] hover:text-white transition-all text-center font-bold shadow-[2px_2px_0px_#121110]"
              >
                Verify Hash Chain
              </Link>
              <Link
                to="/app/compliance"
                className="p-3 rounded-xl bg-[#FAF7F0] border border-[#121110] hover:bg-[#FF4A1C] hover:text-white transition-all text-center font-bold shadow-[2px_2px_0px_#121110]"
              >
                AML Statutes
              </Link>
              <Link
                to="/app/settings"
                className="p-3 rounded-xl bg-[#FAF7F0] border border-[#121110] hover:bg-[#FF4A1C] hover:text-white transition-all text-center font-bold shadow-[2px_2px_0px_#121110]"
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
