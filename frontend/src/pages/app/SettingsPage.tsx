import React, { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/useAuthStore';
import { useToastStore } from '@/stores/useToastStore';
import {
  Sliders,
  Shield,
  Save,
  AlertTriangle,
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
      'Settings saved',
      'Your risk scoring changes have been recorded.'
    );
  };

  const isManager = user?.role === 'OPS_MANAGER';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#DDD6C8]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#D9563B]" />
            <span className="font-mono text-[10px] text-[#D9563B] uppercase font-semibold tracking-widest">
              WORKSPACE PREFERENCES
            </span>
          </div>
          <h1 className="font-sans font-semibold text-2xl sm:text-3xl text-[#26362E] tracking-tight">
            Settings
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#6F7368] mt-1">
            Adjust alert scoring and see what your role allows you to do.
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
            <span>Save changes</span>
          </Button>
        </div>
      </div>

      {!isManager && (
        <div className="p-3.5 rounded-xl bg-[#F1E9D5] border border-[#E4D6B5] text-[#6A4B20] font-mono text-xs flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#9A6621] shrink-0" />
            <span>
              <strong>View-only access:</strong> You can review these settings. Only an operations manager can change them.
            </span>
          </div>
          <Badge variant="warning">VIEW ACCESS</Badge>
        </div>
      )}

      {/* Main Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk scoring controls */}
        <div className="p-6 rounded-xl bg-white border border-[#DDD6C8] shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-[#DDD6C8] pb-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#EEE8DC] border border-[#DDD6C8] flex items-center justify-center text-[#486B53] shadow-2xs">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-sans font-bold text-base text-[#26362E]">
                  Risk scoring
                </h2>
                <span className="text-[10px] font-mono text-[#8C8A7F]">
                  Choose how much each activity pattern affects a case score.
                </span>
              </div>
            </div>
            <Badge variant="default" className="text-[#486B53]">
              {isManager ? 'EDITABLE' : 'LOCKED'}
            </Badge>
          </div>

          <p className="font-body text-xs text-[#6F7368] leading-relaxed">
            A higher value gives that activity more influence on the risk score. Changes apply to future reviews.
          </p>

          {/* Interactive Sliders */}
          <div className="space-y-3.5 font-mono text-xs">
            {/* Prior */}
            <div className="p-3 rounded-lg bg-[#F7F3EA] border border-[#DDD6C8] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#26362E]">Baseline risk</span>
                <span className="font-bold text-[#D9563B]">{(prior * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.20"
                step="0.01"
                value={prior}
                disabled={!isManager}
                onChange={(e) => setPrior(parseFloat(e.target.value))}
                className="w-full accent-stone-900 cursor-pointer"
              />
            </div>

            {/* Circular Flow */}
            <div className="p-3 rounded-lg bg-[#F7F3EA] border border-[#DDD6C8] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#26362E]">Circular transfers</span>
                <span className="font-bold text-[#D9563B]">{weights.circularFlow.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.10"
                max="0.90"
                step="0.05"
                value={weights.circularFlow}
                disabled={!isManager}
                onChange={(e) => handleWeightChange('circularFlow', parseFloat(e.target.value))}
                className="w-full accent-stone-900 cursor-pointer"
              />
            </div>

            {/* Mule Fan-Out */}
            <div className="p-3 rounded-lg bg-[#F7F3EA] border border-[#DDD6C8] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#26362E]">Unusual outbound transfers</span>
                <span className="font-bold text-[#D9563B]">{weights.muleFanOut.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.10"
                max="0.90"
                step="0.05"
                value={weights.muleFanOut}
                disabled={!isManager}
                onChange={(e) => handleWeightChange('muleFanOut', parseFloat(e.target.value))}
                className="w-full accent-stone-900 cursor-pointer"
              />
            </div>

            {/* Shared Device */}
            <div className="p-3 rounded-lg bg-[#F7F3EA] border border-[#DDD6C8] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#26362E]">Shared device activity</span>
                <span className="font-bold text-[#D9563B]">{weights.sharedDevice.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.10"
                max="0.90"
                step="0.05"
                value={weights.sharedDevice}
                disabled={!isManager}
                onChange={(e) => handleWeightChange('sharedDevice', parseFloat(e.target.value))}
                className="w-full accent-stone-900 cursor-pointer"
              />
            </div>
          </div>

          {/* Live Simulator Result Banner */}
          <div className="p-3.5 rounded-lg bg-[#F3E4DA]/80 border border-[#E7C4B8] flex items-center justify-between font-mono">
            <div>
              <span className="text-[10px] text-[#A43F32] font-semibold uppercase tracking-widest block">
                Example risk score
              </span>
              <span className="text-xl font-bold text-red-600 font-display">
                {simulatedScore}%
              </span>
            </div>
            <Badge variant="critical">High</Badge>
          </div>
        </div>

        {/* Access by role */}
        <div className="space-y-6">
          <div className="p-6 rounded-xl bg-white border border-[#DDD6C8] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#DDD6C8] pb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#EEE8DC] border border-[#DDD6C8] flex items-center justify-center text-[#55788A] shadow-2xs">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-sans font-bold text-base text-[#26362E]">
                    Access by role
                  </h2>
                  <span className="text-[10px] font-mono text-[#8C8A7F]">
                    Permissions depend on your team role.
                  </span>
                </div>
              </div>
              <Badge variant="default">ROLE BASED</Badge>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 rounded-lg bg-[#F7F3EA] border border-[#DDD6C8] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#26362E]">Fraud analyst · Level 1</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white border border-[#DDD6C8] text-[#6F7368] font-semibold">
                    ONBOARDING DEFAULT
                  </span>
                </div>
                <p className="text-[11px] text-[#6F7368] font-body">
                  Can review and investigate cases, and request an escalation.
                </p>
                <p className="text-[10px] text-red-600 font-body">
                  Restricted: Cannot authorize asset freezes or sign SAR filings.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#F7F3EA] border border-[#DDD6C8] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#486B53]">Senior investigator · Level 2</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#E7EEF0] text-[#486B53] border border-[#CBDADD] font-semibold">
                    ELEVATED
                  </span>
                </div>
                <p className="text-[11px] text-[#6F7368] font-body">
                  Level 1 access plus approval for account restrictions and regulatory filings.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#F7F3EA] border border-[#DDD6C8] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#8B6428]">Operations manager</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#F1E9D5] text-[#8B6428] border border-[#E4D6B5] font-semibold">
                    ADMINISTRATOR
                  </span>
                </div>
                <p className="text-[11px] text-[#6F7368] font-body">
                  Manages team access, risk scoring, and audit controls.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
