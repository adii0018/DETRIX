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
    if (strengthScore <= 2) return { text: 'Weak', color: 'bg-critical-red' };
    if (strengthScore <= 4) return { text: 'Fair', color: 'bg-warning-amber' };
    return { text: 'Secure', color: 'bg-success-green' };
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
      setValidationError(result.error.issues[0]?.message || 'Invalid input');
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
      <div className="w-full max-w-md p-6 sm:p-8 rounded-xl bg-surface/90 border border-border-dark backdrop-blur-xl shadow-2xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-full bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan mb-3">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-display font-bold text-2xl text-text-main">Request Platform Access</h1>
          <p className="font-body text-xs text-text-muted mt-1">
            Provision analyst credentials on the DETRIX investigation network
          </p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <Badge variant="default" className="text-[10px] text-neon-cyan border-neon-cyan/30">
              ROLE: FRAUD_ANALYST_L1 (Rule 7)
            </Badge>
          </div>
        </div>

        {/* Rule 7 Security Notice */}
        <div className="mb-6 p-3 bg-deep-space rounded-lg border border-border-dark text-[11px] text-text-muted flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-warning-amber flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong className="text-text-main">Strict Authorization:</strong> Public registration is restricted to
            Fraud Analyst L1. Senior Investigator (L2) and Ops Manager tiers must be provisioned by an administrator.
          </span>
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

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-nav text-xs font-medium uppercase tracking-wider text-text-muted mb-1.5" htmlFor="fullName">
              Full Legal Name
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-text-muted absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full pl-9 pr-3 py-2 bg-deep-space border border-border-dark rounded-md text-xs text-text-main font-mono focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block font-nav text-xs font-medium uppercase tracking-wider text-text-muted mb-1.5" htmlFor="email">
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
                placeholder="analyst@enterprise.com"
                className="w-full pl-9 pr-3 py-2 bg-deep-space border border-border-dark rounded-md text-xs text-text-main font-mono focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block font-nav text-xs font-medium uppercase tracking-wider text-text-muted mb-1.5" htmlFor="organization">
              Organization / Institution
            </label>
            <div className="relative">
              <Building className="w-4 h-4 text-text-muted absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="organization"
                type="text"
                required
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Cyber Forensics Bank Ltd"
                className="w-full pl-9 pr-3 py-2 bg-deep-space border border-border-dark rounded-md text-xs text-text-main font-mono focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block font-nav text-xs font-medium uppercase tracking-wider text-text-muted mb-1.5" htmlFor="password">
              Secure Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-text-muted absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars with uppercase, number & symbol"
                className="w-full pl-9 pr-3 py-2 bg-deep-space border border-border-dark rounded-md text-xs text-text-main font-mono focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan outline-none transition-colors"
              />
            </div>

            {/* Password Strength Gauge */}
            {password.length > 0 && (
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-text-muted">Password Strength:</span>
                  <span className="text-text-main font-bold">{strengthLabel.text}</span>
                </div>
                <div className="w-full h-1.5 bg-deep-space rounded-full overflow-hidden flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <div
                      key={level}
                      className={`h-full flex-1 transition-colors duration-300 ${
                        level <= strengthScore ? strengthLabel.color : 'bg-surface-light/40'
                      }`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1 text-[10px] font-mono text-text-muted pt-1">
                  <span className={`flex items-center gap-1 ${passwordCriteria.hasLength ? 'text-success-green' : ''}`}>
                    <Check className="w-3 h-3" /> 8+ Characters
                  </span>
                  <span className={`flex items-center gap-1 ${passwordCriteria.hasUpper ? 'text-success-green' : ''}`}>
                    <Check className="w-3 h-3" /> Uppercase Letter
                  </span>
                  <span className={`flex items-center gap-1 ${passwordCriteria.hasNumber ? 'text-success-green' : ''}`}>
                    <Check className="w-3 h-3" /> Number
                  </span>
                  <span className={`flex items-center gap-1 ${passwordCriteria.hasSpecial ? 'text-success-green' : ''}`}>
                    <Check className="w-3 h-3" /> Special Character
                  </span>
                </div>
              </div>
            )}
          </div>

          <Button type="submit" variant="primary" className="w-full mt-2 group" isLoading={isLoading}>
            <span>Submit Registration</span>
            <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Button>
        </form>

        {/* Footer */}
        <div className="mt-6 pt-6 border-t border-border-dark text-center text-xs text-text-muted font-body">
          Already registered?{' '}
          <Link to="/login" className="text-neon-cyan font-medium hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
