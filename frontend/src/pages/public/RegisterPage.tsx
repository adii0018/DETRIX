import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/stores/useAuthStore';
import { RegisterSchema } from '@/schemas/auth';
import {
  ShieldCheck,
  Lock,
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
    if (strengthScore <= 2) return { text: 'Weak', color: 'bg-[#DC2626]' };
    if (strengthScore <= 4) return { text: 'Fair', color: 'bg-[#D97706]' };
    return { text: 'Secure', color: 'bg-[#16A34A]' };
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
      <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-[#FAF7F0] border-2 border-[#121110] shadow-[8px_8px_0px_#121110] transition-all">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-xl bg-white border-1.5 border-[#121110] text-[#FF4A1C] shadow-[2px_2px_0px_#121110] mb-3">
            <ShieldCheck className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-[#121110] uppercase tracking-tight">
            Request Platform Access
          </h1>
          <p className="font-body text-xs text-[#57534E] mt-1 font-medium">
            Provision analyst credentials on the DETRIX investigation network
          </p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <Badge variant="default" className="text-[10px] text-[#FF4A1C]">
              ROLE: FRAUD_ANALYST_L1 (Rule 7)
            </Badge>
          </div>
        </div>

        {/* Rule 7 Security Notice */}
        <div className="mb-6 p-3.5 bg-white rounded-xl border-1.5 border-[#121110] text-[11px] font-mono text-[#57534E] flex items-start gap-2.5 shadow-[2px_2px_0px_#121110]">
          <ShieldAlert className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong className="text-[#121110]">Strict Authorization:</strong> Public registration is restricted to
            Fraud Analyst L1. Senior Investigator (L2) and Ops Manager tiers must be provisioned by an administrator.
          </span>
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

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#121110] mb-1.5" htmlFor="fullName">
              Full Legal Name
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-[#FF4A1C] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full pl-9 pr-3 py-2.5 bg-white border-1.5 border-[#121110] rounded-xl text-xs text-[#121110] font-mono shadow-[2px_2px_0px_#121110] focus:border-[#FF4A1C] focus:shadow-[3px_3px_0px_#FF4A1C] outline-none transition-all font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#121110] mb-1.5" htmlFor="email">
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
                placeholder="analyst@enterprise.com"
                className="w-full pl-9 pr-3 py-2.5 bg-white border-1.5 border-[#121110] rounded-xl text-xs text-[#121110] font-mono shadow-[2px_2px_0px_#121110] focus:border-[#FF4A1C] focus:shadow-[3px_3px_0px_#FF4A1C] outline-none transition-all font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#121110] mb-1.5" htmlFor="organization">
              Organization / Institution
            </label>
            <div className="relative">
              <Building className="w-4 h-4 text-[#FF4A1C] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="organization"
                type="text"
                required
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Cyber Forensics Bank Ltd"
                className="w-full pl-9 pr-3 py-2.5 bg-white border-1.5 border-[#121110] rounded-xl text-xs text-[#121110] font-mono shadow-[2px_2px_0px_#121110] focus:border-[#FF4A1C] focus:shadow-[3px_3px_0px_#FF4A1C] outline-none transition-all font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#121110] mb-1.5" htmlFor="password">
              Secure Password
            </label>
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

            {/* Password Strength Indicator */}
            {password.length > 0 && (
              <div className="mt-2 space-y-1.5 font-mono text-[10px]">
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">Password Security:</span>
                  <span className="font-bold text-[#121110]">{strengthLabel.text}</span>
                </div>
                <div className="h-1.5 w-full bg-[#E7E2D5] rounded-full overflow-hidden flex">
                  <div
                    className={`h-full ${strengthLabel.color} transition-all duration-300`}
                    style={{ width: `${(strengthScore / 5) * 100}%` }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-1 text-[9px] text-text-muted pt-1">
                  <span className={passwordCriteria.hasLength ? 'text-[#16A34A] flex items-center gap-1 font-bold' : ''}>
                    {passwordCriteria.hasLength ? <Check className="w-2.5 h-2.5" /> : '•'} 8+ Characters
                  </span>
                  <span className={passwordCriteria.hasUpper ? 'text-[#16A34A] flex items-center gap-1 font-bold' : ''}>
                    {passwordCriteria.hasUpper ? <Check className="w-2.5 h-2.5" /> : '•'} Uppercase Letter
                  </span>
                  <span className={passwordCriteria.hasNumber ? 'text-[#16A34A] flex items-center gap-1 font-bold' : ''}>
                    {passwordCriteria.hasNumber ? <Check className="w-2.5 h-2.5" /> : '•'} Number (0-9)
                  </span>
                  <span className={passwordCriteria.hasSpecial ? 'text-[#16A34A] flex items-center gap-1 font-bold' : ''}>
                    {passwordCriteria.hasSpecial ? <Check className="w-2.5 h-2.5" /> : '•'} Special Character
                  </span>
                </div>
              </div>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-2"
            isLoading={isLoading}
          >
            <span>Complete Registration</span>
            <ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" />
          </Button>
        </form>

        {/* Footer Link */}
        <div className="mt-6 pt-5 border-t-1.5 border-[#121110]/20 text-center text-xs font-mono text-text-muted">
          <span>Already authorized? </span>
          <Link to="/login" className="text-[#FF4A1C] hover:underline font-bold">
            Sign In &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};
