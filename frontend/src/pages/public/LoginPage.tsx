import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/stores/useAuthStore';
import { LoginSchema } from '@/schemas/auth';
import { ShieldCheck, Mail, AlertCircle, UserCheck } from 'lucide-react';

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
      <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-[#FFFFFF] border border-[#E4E4E7] shadow-[0_16px_48px_-16px_rgba(24,24,27,0.08)] transition-all">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-xl bg-[#FAFAF8] border border-[#E4E4E7] text-[#18181B] shadow-2xs mb-3">
            <ShieldCheck className="w-7 h-7 text-[#FF4A1C]" aria-hidden="true" />
          </div>
          <h1 className="font-sans font-semibold text-2xl text-[#18181B] tracking-tight">
            Sign In to DETRIX
          </h1>
          <p className="font-body text-xs text-[#71717A] mt-1">
            Access the agentic graph investigation workspace
          </p>
          <div className="mt-2.5 flex items-center justify-center gap-2">
            <Badge variant="default" className="text-[10px] text-stone-600">
              SECURE SESSION (httpOnly)
            </Badge>
          </div>
        </div>

        {/* Demo Account Quick Switcher */}
        <div className="mb-6 p-3.5 rounded-xl bg-stone-50 border border-stone-200/80">
          <span className="text-[10px] font-mono uppercase text-stone-500 font-semibold block mb-2 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-stone-600" />
            <span>Fast Demo Sign-In (Select Role):</span>
          </span>
          <div className="grid grid-cols-3 gap-2 text-[10px] font-mono">
            <button
              type="button"
              onClick={() => handleQuickFill('analyst@detrix.ai')}
              className={`p-2 rounded-lg border text-center transition-all cursor-pointer font-semibold ${
                email === 'analyst@detrix.ai'
                  ? 'border-stone-900 bg-stone-900 text-white shadow-xs'
                  : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900'
              }`}
            >
              Analyst L1
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('investigator@detrix.ai')}
              className={`p-2 rounded-lg border text-center transition-all cursor-pointer font-semibold ${
                email === 'investigator@detrix.ai'
                  ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                  : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900'
              }`}
            >
              L2 Lead
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('manager@detrix.ai')}
              className={`p-2 rounded-lg border text-center transition-all cursor-pointer font-semibold ${
                email === 'manager@detrix.ai'
                  ? 'border-amber-600 bg-amber-600 text-white shadow-xs'
                  : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900'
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
            className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-mono text-red-600 font-medium flex items-start gap-2 shadow-2xs"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" aria-hidden="true" />
            <span>{validationError || error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
              htmlFor="email"
            >
              Institutional Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@detrix.ai"
                className="w-full pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-lg text-xs text-stone-900 font-mono shadow-2xs focus:border-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-300 transition-all font-medium"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-600"
                htmlFor="password"
              >
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-[10px] font-mono text-orange-600 hover:underline font-semibold"
              >
                Forgot credentials?
              </Link>
            </div>
            <div className="relative">
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-xs text-stone-900 font-mono shadow-2xs focus:border-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-300 transition-all font-medium"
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
            <span>Sign In to Station</span>
          </Button>

          <div className="text-center pt-2">
            <span className="text-xs text-stone-500 font-body">
              Need access credentials?{' '}
              <Link to="/register" className="text-orange-600 font-semibold hover:underline">
                Request Access
              </Link>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
};
