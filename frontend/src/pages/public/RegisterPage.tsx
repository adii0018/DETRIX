import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/stores/useAuthStore';
import { RegisterSchema } from '@/schemas/auth';
import {
  ShieldCheck,
  Mail,
  User as UserIcon,
  Building,
  ShieldAlert,
  AlertCircle,
  ArrowRight,
  Check,
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register, isLoading, error, clearError } = useAuthStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  // Real-time password strength calculations
  const passwordCriteria = useMemo(() => {
    return {
      hasLength: password.length >= 8,
      hasUpper: /[A-Z]/.test(password),
      hasLower: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecial: /[^A-Za-z0-9]/.test(password),
    };
  }, [password]);

  const strengthScore = useMemo(() => {
    let score = 0;
    if (passwordCriteria.hasLength) score++;
    if (passwordCriteria.hasUpper) score++;
    if (passwordCriteria.hasLower) score++;
    if (passwordCriteria.hasNumber) score++;
    if (passwordCriteria.hasSpecial) score++;
    return score;
  }, [passwordCriteria]);

  const strengthLabel = useMemo(() => {
    if (strengthScore <= 2) return { text: 'Weak', color: 'bg-red-500' };
    if (strengthScore <= 4) return { text: 'Fair', color: 'bg-amber-500' };
    return { text: 'Secure', color: 'bg-emerald-500' };
  }, [strengthScore]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setValidationError(null);

    // Validate using Zod with Rule 7 role enforcement
    const result = RegisterSchema.safeParse({
      full_name: fullName,
      email,
      organization,
      password,
      role: 'FRAUD_ANALYST_L1', // Rule 7 strict assignment
    });

    if (!result.success) {
      setValidationError(result.error.issues[0]?.message || 'Invalid registration data');
      return;
    }

    try {
      await register(result.data);
      navigate('/app/dashboard');
    } catch {
      // Handled in store
    }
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
            Request Platform Access
          </h1>
          <p className="font-body text-xs text-[#71717A] mt-1">
            Provision analyst credentials on the DETRIX investigation network
          </p>
          <div className="mt-2.5 flex items-center justify-center gap-2">
            <Badge variant="default" className="text-[10px] text-stone-600">
              ROLE: FRAUD_ANALYST_L1 (Rule 7)
            </Badge>
          </div>
        </div>

        {/* Rule 7 Security Notice */}
        <div className="mb-6 p-3.5 bg-stone-50 rounded-xl border border-stone-200 text-[11px] font-mono text-stone-600 flex items-start gap-2.5 shadow-2xs">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="font-body">
            <strong className="text-stone-900 font-semibold">Strict Authorization:</strong> Public registration is restricted to
            Fraud Analyst L1. Senior Investigator (L2) and Ops Manager tiers must be provisioned by an administrator.
          </span>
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

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-600 mb-1" htmlFor="fullName">
              Full Legal Name
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-stone-400 absolute left-3 top-2.5 pointer-events-none" aria-hidden="true" />
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-lg text-xs text-stone-900 font-mono shadow-2xs focus:border-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-300 transition-all font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-600 mb-1" htmlFor="email">
              Institutional Email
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

          <div>
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-600 mb-1" htmlFor="organization">
              Financial Institution / Entity
            </label>
            <div className="relative">
              <Building className="w-4 h-4 text-stone-400 absolute left-3 top-2.5 pointer-events-none" aria-hidden="true" />
              <input
                id="organization"
                type="text"
                required
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="FinTech Global Corp"
                className="w-full pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-lg text-xs text-stone-900 font-mono shadow-2xs focus:border-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-300 transition-all font-medium"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-600" htmlFor="password">
                Password
              </label>
              {password && (
                <span className="text-[10px] font-mono font-medium flex items-center gap-1.5 text-stone-600">
                  <span>Strength:</span>
                  <span className={`inline-block w-2 h-2 rounded-full ${strengthLabel.color}`} />
                  <span className="font-bold">{strengthLabel.text}</span>
                </span>
              )}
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

            {/* Criteria checklist */}
            {password && (
              <div className="grid grid-cols-2 gap-1 mt-2 text-[10px] font-mono text-stone-500">
                <span className={`flex items-center gap-1 ${passwordCriteria.hasLength ? 'text-emerald-600 font-medium' : ''}`}>
                  <Check className="w-3 h-3" /> 8+ characters
                </span>
                <span className={`flex items-center gap-1 ${passwordCriteria.hasUpper ? 'text-emerald-600 font-medium' : ''}`}>
                  <Check className="w-3 h-3" /> Uppercase letter
                </span>
                <span className={`flex items-center gap-1 ${passwordCriteria.hasLower ? 'text-emerald-600 font-medium' : ''}`}>
                  <Check className="w-3 h-3" /> Lowercase letter
                </span>
                <span className={`flex items-center gap-1 ${passwordCriteria.hasNumber ? 'text-emerald-600 font-medium' : ''}`}>
                  <Check className="w-3 h-3" /> Digit / special char
                </span>
              </div>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-3"
            isLoading={isLoading}
          >
            <span>Request Access Credentials</span>
            <ArrowRight className="w-4 h-4" />
          </Button>

          <div className="text-center pt-2">
            <span className="text-xs text-stone-500 font-body">
              Already provisioned?{' '}
              <Link to="/login" className="text-orange-600 font-semibold hover:underline">
                Sign In
              </Link>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
};
