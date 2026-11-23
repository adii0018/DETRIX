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
      <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[8px_8px_0px_#121110] transition-all">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-xl bg-white border-1.5 border-[#121110] text-[#FF4A1C] shadow-[2px_2px_0px_#121110] mb-3">
            <KeyRound className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-[#121110] uppercase tracking-tight">
            Recover Access
          </h1>
          <p className="font-body text-xs text-[#57534E] mt-1 font-medium">
            Dispatch an encrypted recovery token to your registered analyst address
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mb-4 p-3.5 rounded-xl bg-[#FEF2F2] border-1.5 border-[#DC2626] text-xs font-mono text-[#DC2626] font-bold flex items-start gap-2 shadow-[2px_2px_0px_#DC2626]"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {submitted ? (
          <div className="text-center space-y-4">
            <div className="p-4 bg-[#F0FDF4] border-1.5 border-[#16A34A] rounded-xl text-xs font-mono text-[#166534] flex flex-col items-center gap-2 shadow-[2px_2px_0px_#16A34A]">
              <CheckCircle2 className="w-6 h-6 text-[#16A34A]" aria-hidden="true" />
              <span>Recovery token dispatched to <strong>{email}</strong>. Check inbox or security console.</span>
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
                className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#121110] mb-1.5"
                htmlFor="email"
              >
                Registered Institutional Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#FF4A1C] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@enterprise.com"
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
              <span>Dispatch Security Token</span>
            </Button>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-text-muted hover:text-[#121110] font-bold"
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
