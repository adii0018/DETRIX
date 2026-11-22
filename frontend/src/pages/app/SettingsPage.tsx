import React from 'react';
import { Badge } from '@/components/ui/Badge';
import { Sliders, Shield } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="pb-4 border-b border-border-dark">
        <h1 className="font-display font-bold text-2xl text-text-main">System Governance & Settings</h1>
        <p className="font-body text-xs text-text-muted mt-1">
          Manage Bayesian evidence weights, user role delegations, and TigerGraph endpoints
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Evidence Weight Tuner Card */}
        <div className="p-6 rounded-lg bg-surface border border-border-dark space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sliders className="w-5 h-5 text-neon-cyan" />
              <h2 className="font-display font-semibold text-base text-text-main">
                Bayesian Evidence Weights (v1.0)
              </h2>
            </div>
            <Badge variant="default" className="text-neon-cyan">MANAGER ACCESS</Badge>
          </div>
          <p className="font-body text-xs text-text-muted">
            Configurable weights used in Bayesian Noisy-OR. Adjustments require OPS_MANAGER authorization and write to the audit log.
          </p>
          <div className="space-y-2 font-mono text-xs">
            <div className="flex justify-between p-2 rounded bg-deep-space border border-border-dark">
              <span>Circular Flow (A-B-C-A)</span>
              <span className="text-neon-cyan font-bold">0.55</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-deep-space border border-border-dark">
              <span>Mule Fan-Out Velocity</span>
              <span className="text-neon-cyan font-bold">0.50</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-deep-space border border-border-dark">
              <span>Shared Device Farm</span>
              <span className="text-neon-cyan font-bold">0.45</span>
            </div>
          </div>
        </div>

        {/* Access Control & RBAC Card */}
        <div className="p-6 rounded-lg bg-surface border border-border-dark space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Shield className="w-5 h-5 text-electric-violet" />
              <h2 className="font-display font-semibold text-base text-text-main">
                Role-Based Permissions (Rule 4)
              </h2>
            </div>
            <Badge variant="default">SINGLE MATRIX</Badge>
          </div>
          <p className="font-body text-xs text-text-muted">
            Authorization source of truth lives strictly in backend dependencies. Frontend renders role-aware controls.
          </p>
          <div className="space-y-2 font-mono text-xs">
            <div className="p-2 rounded bg-deep-space border border-border-dark">
              <span className="font-bold text-text-main">FRAUD_ANALYST_L1:</span> case:read, case:approve, case:reject
            </div>
            <div className="p-2 rounded bg-deep-space border border-border-dark">
              <span className="font-bold text-neon-cyan">SENIOR_INVESTIGATOR_L2:</span> + case:override, sar:prepare
            </div>
            <div className="p-2 rounded bg-deep-space border border-border-dark">
              <span className="font-bold text-warning-amber">OPS_MANAGER:</span> + freeze:execute, weights:edit, users:manage
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
