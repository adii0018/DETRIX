import { z } from 'zod';

export const USER_ROLES = [
  'FRAUD_ANALYST_L1',
  'SENIOR_INVESTIGATOR_L2',
  'OPS_MANAGER',
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  full_name: z.string().min(1),
  role: z.enum(USER_ROLES),
  is_active: z.boolean().default(true),
  organization: z.string().optional(),
  created_at: z.string().optional(),
});

export type User = z.infer<typeof UserSchema>;

export const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginCredentials = z.infer<typeof LoginSchema>;

/**
 * Rule 7: Public registration can NEVER create L2 or Manager roles.
 * Registration strictly enforces FRAUD_ANALYST_L1.
 */
export const RegisterSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  organization: z.string().min(2, 'Organization name must be at least 2 characters'),
  role: z.literal('FRAUD_ANALYST_L1', {
    message: 'Public registration is strictly restricted to FRAUD_ANALYST_L1 (Rule 7)',
  }),
});

export type RegisterData = z.infer<typeof RegisterSchema>;

export const ForgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export type ForgotPasswordData = z.infer<typeof ForgotPasswordSchema>;
