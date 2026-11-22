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
      <div className="w-full max-w-md p-6 sm:p-8 rounded-xl bg-surface/90 border border-border-dark backdrop-blur-xl shadow-2xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-full bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan mb-3">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-display font-bold text-2xl text-text-main">Sign In to DETRIX</h1>
          <p className="font-body text-xs text-text-muted mt-1">
            Access the agentic graph investigation workspace
          </p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <Badge variant="default" className="text-[10px] text-neon-cyan border-neon-cyan/30">
              SECURE SESSION (httpOnly)
            </Badge>
          </div>
        </div>

        {/* Demo Account Quick Switcher */}
        <div className="mb-6 p-3 rounded-lg bg-deep-space border border-border-dark/80">
          <span className="text-[10px] font-mono uppercase text-text-muted/70 block mb-2 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-neon-cyan" />
            <span>Fast Demo Sign-In (Select Role):</span>
          </span>
          <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
            <button
              type="button"
              onClick={() => handleQuickFill('analyst@detrix.ai')}
              className={`p-1.5 rounded border text-center transition-all cursor-pointer ${
                email === 'analyst@detrix.ai'
                  ? 'border-neon-cyan bg-neon-cyan/10 text-neon-cyan font-bold'
                  : 'border-border-dark text-text-muted hover:border-border-light'
              }`}
            >
              Analyst L1
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('investigator@detrix.ai')}
              className={`p-1.5 rounded border text-center transition-all cursor-pointer ${
                email === 'investigator@detrix.ai'
                  ? 'border-electric-violet bg-electric-violet/10 text-electric-violet font-bold'
                  : 'border-border-dark text-text-muted hover:border-border-light'
              }`}
            >
              L2 Lead
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('manager@detrix.ai')}
              className={`p-1.5 rounded border text-center transition-all cursor-pointer ${
                email === 'manager@detrix.ai'
                  ? 'border-warning-amber bg-warning-amber/10 text-warning-amber font-bold'
                  : 'border-border-dark text-text-muted hover:border-border-light'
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
            className="mb-4 p-3 rounded-lg bg-red-950/60 border border-critical-red/50 text-xs font-mono text-critical-red flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <span>{validationError || error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="block font-nav text-xs font-medium uppercase tracking-wider text-text-muted mb-1.5"
              htmlFor="email"
            >
              Institutional Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-text-muted absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@detrix.ai"
                className="w-full pl-9 pr-3 py-2 bg-deep-space border border-border-dark rounded-md text-xs text-text-main font-mono focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                className="block font-nav text-xs font-medium uppercase tracking-wider text-text-muted"
                htmlFor="password"
              >
                Password
              </label>
              <Link to="/forgot-password" className="text-[11px] font-nav text-neon-cyan hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-text-muted absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3 py-2 bg-deep-space border border-border-dark rounded-md text-xs text-text-main font-mono focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan outline-none transition-colors"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" className="w-full mt-2 group" isLoading={isLoading}>
            <span>Authenticate Session</span>
            <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Button>
        </form>

        {/* Footer */}
        <div className="mt-6 pt-6 border-t border-border-dark text-center text-xs text-text-muted font-body">
          Need an investigator account?{' '}
          <Link to="/register" className="text-neon-cyan font-medium hover:underline">
            Request Access
          </Link>
        </div>
      </div>
    </div>
  );
};
