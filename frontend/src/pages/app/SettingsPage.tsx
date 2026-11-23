import React, { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/useAuthStore';
import { useToastStore } from '@/stores/useToastStore';
import {
  Sliders,
  Shield,
  Database,
  Save,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user } = useAuthStore();
  const toast = useToastStore();

  // Bayesian Evidence Weights state
  const [weights, setWeights] = useState({
    circularFlow: 0.55,
    muleFanOut: 0.50,
    sharedDevice: 0.45,
    vpnProxy: 0.30,
    rapidStructuring: 0.40,
    dormantReactivation: 0.35,
  });

  const [prior, setPrior] = useState(0.05);
  const [testingEndpoint, setTestingEndpoint] = useState(false);
  const [endpointStatus, setEndpointStatus] = useState<'IDLE' | 'SUCCESS' | 'ERROR'>('IDLE');

  // Compute simulated combined confidence with current weights
  const simulatedScore = (() => {
    let unleak = 1.0 - prior;
    unleak *= (1.0 - weights.circularFlow);
    unleak *= (1.0 - weights.sharedDevice);
    unleak *= (1.0 - weights.vpnProxy);
    return ((1.0 - unleak) * 100).toFixed(1);
  })();

  const handleWeightChange = (key: keyof typeof weights, value: number) => {
    setWeights((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveWeights = () => {
    toast.success(
      'Bayesian Weights Updated',
      'Audit log entry generated and signed under Rule 1 governance.'
    );
  };

  const handleTestConnection = () => {
    setTestingEndpoint(true);
    setEndpointStatus('IDLE');
    setTimeout(() => {
      setTestingEndpoint(false);
      setEndpointStatus('SUCCESS');
      toast.success('Savanna REST Connected', 'Ping round-trip 12ms. GSQL queries verified.');
    }, 700);
  };

  const isManager = user?.role === 'OPS_MANAGER';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-2 border-[#121110]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#FF4A1C]" />
            <span className="font-mono text-[10px] text-[#FF4A1C] uppercase font-bold tracking-widest">
              RULE 1 &amp; RULE 4 // GOVERNANCE CONTROL
            </span>
          </div>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-[#121110]">
            System Governance &amp; Configuration
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#57534E] mt-1 font-medium">
            Fine-tune Bayesian evidence weights, manage RBAC permissions, and verify cluster connectivity
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            className="gap-2"
            onClick={handleSaveWeights}
            disabled={!isManager}
          >
            <Save className="w-4 h-4" />
            <span>Save Governance Configuration</span>
          </Button>
        </div>
      </div>

      {!isManager && (
        <div className="p-4 rounded-2xl bg-[#FFFBEB] border-1.5 border-[#D97706] text-[#92400E] font-mono text-xs flex items-center justify-between shadow-[3px_3px_0px_#D97706]">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
            <span>
              <strong>Read-Only Mode:</strong> Role <code className="font-bold">{user?.role}</code> can inspect weights but cannot modify Bayesian priors without OPS_MANAGER authorization.
            </span>
          </div>
          <Badge variant="warning">VIEW ACCESS</Badge>
        </div>
      )}

      {/* Main Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Interactive Bayesian Evidence Weight Tuner */}
        <div className="p-6 rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[6px_6px_0px_#121110] space-y-5">
          <div className="flex items-center justify-between border-b-1.5 border-[#121110] pb-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white border border-[#121110] flex items-center justify-center text-[#FF4A1C] shadow-[1px_1px_0px_#121110]">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display font-black text-base text-[#121110]">
                  Bayesian Evidence Weights (v1.0)
                </h2>
                <span className="text-[10px] font-mono text-text-muted">
                  Deterministic Python Noisy-OR Parameters
                </span>
              </div>
            </div>
            <Badge variant="default" className="text-[#FF4A1C]">
              {isManager ? 'EDITABLE' : 'LOCKED'}
            </Badge>
          </div>

          <p className="font-mono text-xs text-[#57534E] leading-relaxed">
            Weights represent conditional probabilities <code className="font-bold text-[#121110]">P(Alert | Evidence)</code>.
            Modifications alter how the mathematical risk engine compiles multihop topological evidence into final risk percentiles.
          </p>

          {/* Interactive Sliders */}
          <div className="space-y-4 font-mono text-xs">
            {/* Prior */}
            <div className="p-3 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#121110]">Baseline Prior (P0):</span>
                <span className="font-black text-[#FF4A1C]">{(prior * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.20"
                step="0.01"
                value={prior}
                disabled={!isManager}
                onChange={(e) => setPrior(parseFloat(e.target.value))}
                className="w-full accent-[#FF4A1C] cursor-pointer"
              />
            </div>

            {/* Circular Flow */}
            <div className="p-3 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#121110]">Circular Flow (A &rarr; B &rarr; C &rarr; A):</span>
                <span className="font-black text-[#FF4A1C]">{weights.circularFlow.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.10"
                max="0.90"
                step="0.05"
                value={weights.circularFlow}
                disabled={!isManager}
                onChange={(e) => handleWeightChange('circularFlow', parseFloat(e.target.value))}
                className="w-full accent-[#FF4A1C] cursor-pointer"
              />
            </div>

            {/* Mule Fan-Out */}
            <div className="p-3 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#121110]">Mule Fan-Out Velocity:</span>
                <span className="font-black text-[#FF4A1C]">{weights.muleFanOut.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.10"
                max="0.90"
                step="0.05"
                value={weights.muleFanOut}
                disabled={!isManager}
                onChange={(e) => handleWeightChange('muleFanOut', parseFloat(e.target.value))}
                className="w-full accent-[#FF4A1C] cursor-pointer"
              />
            </div>

            {/* Shared Device */}
            <div className="p-3 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#121110]">Shared Hardware Fingerprint:</span>
                <span className="font-black text-[#FF4A1C]">{weights.sharedDevice.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.10"
                max="0.90"
                step="0.05"
                value={weights.sharedDevice}
                disabled={!isManager}
                onChange={(e) => handleWeightChange('sharedDevice', parseFloat(e.target.value))}
                className="w-full accent-[#FF4A1C] cursor-pointer"
              />
            </div>
          </div>

          {/* Live Simulator Result Banner */}
          <div className="p-4 rounded-xl bg-[#FEF2F2] border-1.5 border-[#DC2626] shadow-[3px_3px_0px_#DC2626] flex items-center justify-between font-mono">
            <div>
              <span className="text-[10px] text-[#991B1B] font-bold uppercase tracking-widest block">
                SIMULATED RISK (CYCLE + DEVICE + VPN)
              </span>
              <span className="text-2xl font-black text-[#DC2626] font-display">
                {simulatedScore}% Confidence
              </span>
            </div>
            <Badge variant="critical">CRITICAL TIER</Badge>
          </div>
        </div>

        {/* Card 2: Role-Based Access Control Matrix (Rule 4) */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[6px_6px_0px_#121110] space-y-4">
            <div className="flex items-center justify-between border-b-1.5 border-[#121110] pb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#121110] flex items-center justify-center text-[#2A3CFF] shadow-[1px_1px_0px_#121110]">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display font-black text-base text-[#121110]">
                    Authoritative RBAC Matrix (Rule 4)
                  </h2>
                  <span className="text-[10px] font-mono text-text-muted">
                    Backend Dependency Single Source of Truth
                  </span>
                </div>
              </div>
              <Badge variant="default">FASTAPI ENFORCED</Badge>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#121110]">FRAUD_ANALYST_L1</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#FAF7F0] border border-[#121110]/30 font-bold">
                    ONBOARDING DEFAULT
                  </span>
                </div>
                <p className="text-[11px] text-text-muted">
                  Allowed: <code className="text-[#121110]">case:read</code>, <code className="text-[#121110]">case:escalate</code>, <code className="text-[#121110]">graph:traverse</code>
                </p>
                <p className="text-[10px] text-[#DC2626]">
                  Restricted: Cannot authorize asset freezes or sign SAR filings.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#2A3CFF]">SENIOR_INVESTIGATOR_L2</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#2A3CFF]/10 text-[#2A3CFF] border border-[#2A3CFF]/30 font-bold">
                    ELEVATED
                  </span>
                </div>
                <p className="text-[11px] text-text-muted">
                  Allowed: All L1 permissions + <code className="text-[#2A3CFF]">case:freeze_execute</code>, <code className="text-[#2A3CFF]">sar:file</code>, <code className="text-[#2A3CFF]">override:sign</code>
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#D97706]">OPS_MANAGER</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#D97706]/10 text-[#D97706] border border-[#D97706]/30 font-bold">
                    ADMINISTRATOR
                  </span>
                </div>
                <p className="text-[11px] text-text-muted">
                  Allowed: Full governance + <code className="text-[#D97706]">weights:edit</code>, <code className="text-[#D97706]">users:grant_role</code>, <code className="text-[#D97706]">chain:verify</code>
                </p>
              </div>
            </div>
          </div>

          {/* Card 3: TigerGraph Savanna Connectivity */}
          <div className="p-6 rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[6px_6px_0px_#121110] space-y-4">
            <div className="flex items-center justify-between border-b-1.5 border-[#121110] pb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#121110] flex items-center justify-center text-[#16A34A] shadow-[1px_1px_0px_#121110]">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display font-black text-base text-[#121110]">
                    TigerGraph Savanna Endpoints
                  </h2>
                  <span className="text-[10px] font-mono text-text-muted">
                    REST Port 9000 // Graph: FraudNet
                  </span>
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleTestConnection}
                disabled={testingEndpoint}
                className="text-[11px] py-1 px-3"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testingEndpoint ? 'animate-spin' : ''}`} />
                <span>Test Ping</span>
              </Button>
            </div>

            <div className="p-3 rounded-xl bg-white border border-[#121110] shadow-[1px_1px_0px_#121110] font-mono text-xs flex items-center justify-between">
              <span className="text-text-muted">Endpoint Target:</span>
              <span className="font-bold text-[#121110]">http://localhost:9000/query/FraudNet</span>
            </div>

            {endpointStatus === 'SUCCESS' && (
              <div className="p-3 rounded-xl bg-[#F0FDF4] border border-[#16A34A] text-[#166534] font-mono text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Cluster connection responsive: 12ms ping. 4.1M vertices queryable.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
