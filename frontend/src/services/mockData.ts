import { User } from '@/schemas/auth';

export const MOCK_USERS: Record<string, User & { passwordHash: string }> = {
  'analyst@detrix.ai': {
    id: 'usr_analyst_001',
    email: 'analyst@detrix.ai',
    full_name: 'Alex Mercer',
    role: 'FRAUD_ANALYST_L1',
    is_active: true,
    organization: 'Global FinTech Security',
    created_at: '2026-01-15T08:30:00Z',
    passwordHash: 'Password123!',
  },
  'investigator@detrix.ai': {
    id: 'usr_investigator_002',
    email: 'investigator@detrix.ai',
    full_name: 'Marcus Vance',
    role: 'SENIOR_INVESTIGATOR_L2',
    is_active: true,
    organization: 'Global FinTech Security',
    created_at: '2025-11-20T10:15:00Z',
    passwordHash: 'Password123!',
  },
  'manager@detrix.ai': {
    id: 'usr_manager_003',
    email: 'manager@detrix.ai',
    full_name: 'Elena Rostova',
    role: 'OPS_MANAGER',
    is_active: true,
    organization: 'Global FinTech Security',
    created_at: '2025-08-01T09:00:00Z',
    passwordHash: 'Password123!',
  },
};

export const DEFAULT_MOCK_USER = MOCK_USERS['analyst@detrix.ai']!;
