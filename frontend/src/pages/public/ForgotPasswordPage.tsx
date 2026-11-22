import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { authService } from '@/services/authService';
import { ForgotPasswordSchema } from '@/schemas/auth';
import { KeyRound, Mail, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const result = ForgotPasswordSchema.safeParse({ email });
    if (!result.success) {
      setError(result.error.issues[0]?.message || 'Invalid email');
      return;
    }

    setIsLoading(true);
    try {
      await authService.forgotPassword(email);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Recovery dispatch failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 z-10 relative">
      <div className="w-full max-w-md p-6 sm:p-8 rounded-xl bg-surface/90 border border-border-dark backdrop-blur-xl shadow-2xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-full bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan mb-3">
            <KeyRound className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-display font-bold text-2xl text-text-main">Recover Access</h1>
          <p className="font-body text-xs text-text-muted mt-1">
            Dispatch an encrypted recovery token to your registered analyst address
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-red-950/60 border border-critical-red/50 text-xs font-mono text-critical-red flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {submitted ? (
          <div className="text-center space-y-4">
            <div className="p-4 bg-emerald-950/40 border border-success-green/40 rounded-lg text-xs font-mono text-success-green flex flex-col items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-success-green" aria-hidden="true" />
              <span>Recovery token dispatched to <strong>{email}</strong>. Check inbox or security console.</span>
            </div>
            <Link to="/login">
              <Button variant="outline" className="w-full">
                Return to Sign In
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                className="block font-nav text-xs font-medium uppercase tracking-wider text-text-muted mb-1.5"
                htmlFor="email"
              >
                Registered Institutional Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-text-muted absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@enterprise.com"
                  className="w-full pl-9 pr-3 py-2 bg-deep-space border border-border-dark rounded-md text-xs text-text-main font-mono focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan outline-none transition-colors"
                />
              </div>
            </div>

            <Button type="submit" variant="primary" className="w-full mt-2" isLoading={isLoading}>
              Transmit Recovery Token
            </Button>
          </form>
        )}

        {/* Footer */}
        <div className="mt-6 pt-6 border-t border-border-dark text-center text-xs text-text-muted">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-text-muted hover:text-neon-cyan transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
