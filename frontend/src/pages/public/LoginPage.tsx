import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/stores/useAuthStore';
import { LoginSchema } from '@/schemas/auth';
import { ShieldCheck, Lock, Mail, AlertCircle, ArrowRight, UserCheck } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/app/dashboard';

  const { login, isLoading, error, clearError } = useAuthStore();

  const [email, setEmail] = useState('analyst@detrix.ai');
  const [password, setPassword] = useState('Password123!');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setValidationError(null);

    // Validate using Zod
    const result = LoginSchema.safeParse({ email, password });
    if (!result.success) {
      setValidationError(result.error.issues[0]?.message || 'Invalid input');
      return;
    }

    try {
      await login(result.data);
      navigate(redirectUrl);
    } catch {
      // Handled in store
    }
  };

  const handleQuickFill = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    clearError();
    setValidationError(null);
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 z-10 relative">
      <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[8px_8px_0px_#121110] transition-all">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-xl bg-white border-1.5 border-[#121110] text-[#FF4A1C] shadow-[2px_2px_0px_#121110] mb-3">
            <ShieldCheck className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-[#121110] uppercase tracking-tight">
            Sign In to DETRIX
          </h1>
          <p className="font-body text-xs text-[#57534E] mt-1 font-medium">
            Access the agentic graph investigation workspace
          </p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <Badge variant="default" className="text-[10px] text-[#FF4A1C]">
              SECURE SESSION (httpOnly)
            </Badge>
          </div>
        </div>

        {/* Demo Account Quick Switcher */}
        <div className="mb-6 p-3.5 rounded-xl bg-white border-1.5 border-[#121110] shadow-[2px_2px_0px_#121110]">
          <span className="text-[10px] font-mono uppercase text-[#121110] font-bold block mb-2 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-[#FF4A1C]" />
            <span>Fast Demo Sign-In (Select Role):</span>
          </span>
          <div className="grid grid-cols-3 gap-2 text-[10px] font-mono">
            <button
              type="button"
              onClick={() => handleQuickFill('analyst@detrix.ai')}
              className={`p-2 rounded-lg border-1.5 text-center transition-all cursor-pointer font-bold ${
                email === 'analyst@detrix.ai'
                  ? 'border-[#121110] bg-[#FF4A1C] text-white shadow-[2px_2px_0px_#121110]'
                  : 'border-[#121110]/30 bg-[#FAF7F0] text-text-muted hover:border-[#121110] hover:text-[#121110]'
              }`}
            >
              Analyst L1
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('investigator@detrix.ai')}
              className={`p-2 rounded-lg border-1.5 text-center transition-all cursor-pointer font-bold ${
                email === 'investigator@detrix.ai'
                  ? 'border-[#121110] bg-[#2A3CFF] text-white shadow-[2px_2px_0px_#121110]'
                  : 'border-[#121110]/30 bg-[#FAF7F0] text-text-muted hover:border-[#121110] hover:text-[#121110]'
              }`}
            >
              L2 Lead
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('manager@detrix.ai')}
              className={`p-2 rounded-lg border-1.5 text-center transition-all cursor-pointer font-bold ${
                email === 'manager@detrix.ai'
                  ? 'border-[#121110] bg-[#D97706] text-white shadow-[2px_2px_0px_#121110]'
                  : 'border-[#121110]/30 bg-[#FAF7F0] text-text-muted hover:border-[#121110] hover:text-[#121110]'
              }`}
            >
              Manager
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {(error || validationError) && (
          <div
            role="alert"
            className="mb-4 p-3.5 rounded-xl bg-[#FEF2F2] border-1.5 border-[#DC2626] text-xs font-mono text-[#DC2626] font-bold flex items-start gap-2 shadow-[2px_2px_0px_#DC2626]"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <span>{validationError || error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#121110] mb-1.5"
              htmlFor="email"
            >
              Institutional Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#FF4A1C] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@detrix.ai"
                className="w-full pl-9 pr-3 py-2.5 bg-white border-1.5 border-[#121110] rounded-xl text-xs text-[#121110] font-mono shadow-[2px_2px_0px_#121110] focus:border-[#FF4A1C] focus:shadow-[3px_3px_0px_#FF4A1C] outline-none transition-all font-bold"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#121110]"
                htmlFor="password"
              >
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-[10px] font-mono text-[#FF4A1C] hover:underline font-bold"
              >
                Forgot credentials?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#FF4A1C] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3 py-2.5 bg-white border-1.5 border-[#121110] rounded-xl text-xs text-[#121110] font-mono shadow-[2px_2px_0px_#121110] focus:border-[#FF4A1C] focus:shadow-[3px_3px_0px_#FF4A1C] outline-none transition-all font-bold"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-2"
            isLoading={isLoading}
          >
            <span>Authenticate Session</span>
            <ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" />
          </Button>
        </form>

        {/* Footer Link */}
        <div className="mt-6 pt-5 border-t-1.5 border-[#121110]/20 text-center text-xs font-mono text-text-muted">
          <span>Need an analyst account? </span>
          <Link to="/register" className="text-[#FF4A1C] hover:underline font-bold">
            Self-Register (L1) &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};
