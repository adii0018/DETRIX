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
      <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-[#FFFFFF] border border-[#E4E4E7] shadow-[0_16px_48px_-16px_rgba(24,24,27,0.08)] transition-all">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-xl bg-[#FAFAF8] border border-[#E4E4E7] text-[#18181B] shadow-2xs mb-3">
            <KeyRound className="w-7 h-7 text-[#FF4A1C]" aria-hidden="true" />
          </div>
          <h1 className="font-sans font-semibold text-2xl text-[#18181B] tracking-tight">
            Recover{' '}
            <span className="italic font-normal" style={{ fontFamily: 'var(--font-serif)' }}>
              Access
            </span>
          </h1>
          <p className="font-body text-xs text-[#71717A] mt-1">
            Dispatch an encrypted recovery token to your registered analyst address
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-mono text-red-600 font-medium flex items-start gap-2 shadow-2xs"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {submitted ? (
          <div className="text-center space-y-4">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-mono text-emerald-800 flex flex-col items-center gap-2 shadow-2xs">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" aria-hidden="true" />
              <span className="font-body">Recovery token dispatched to <strong className="font-mono text-emerald-950">{email}</strong>. Check inbox or security console.</span>
            </div>
            <Link to="/login">
              <Button variant="secondary" className="w-full">
                Return to Sign In
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
                htmlFor="email"
              >
                Registered Institutional Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-2.5 pointer-events-none" aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@enterprise.com"
                  className="w-full pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-lg text-xs text-stone-900 font-mono shadow-2xs focus:border-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-300 transition-all font-medium"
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
              <span>Dispatch Security Token</span>
            </Button>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-stone-500 hover:text-stone-900 font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to authentication</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
