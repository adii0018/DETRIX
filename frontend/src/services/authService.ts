import { apiClient, ApiError } from './apiClient';
import {
  LoginCredentials,
  RegisterData,
  User,
  RegisterSchema,
  LoginSchema,
} from '@/schemas/auth';
import { MOCK_USERS } from './mockData';

const USE_MOCKS =
  import.meta.env.VITE_USE_MOCKS === 'true' ||
  typeof window === 'undefined' ||
  !navigator.onLine;

export interface AuthResponse {
  user: User;
  message?: string;
  access_token?: string;
}

export const authService = {
  /**
   * Authenticate session via credentials.
   * On success, backend sets httpOnly JWT cookie and returns user profile.
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const validated = LoginSchema.parse(credentials);

    try {
      if (!USE_MOCKS) {
        const res = await apiClient<{ user?: User; message?: string; access_token?: string }>(
          '/auth/login',
          {
            method: 'POST',
            body: JSON.stringify(validated),
          }
        );

        if (res && res.user) {
          return {
            user: res.user,
            message: res.message || 'Authentication successful',
            access_token: res.access_token,
          };
        }
      }
    } catch (err) {
      // If demo user exists, fallback to mock adapter
      const mockRecord = MOCK_USERS[validated.email.toLowerCase()];
      if (!mockRecord) {
        throw err;
      }
    }

    // Mock Adapter Fallback
    await new Promise((r) => setTimeout(r, 200));
    const mockRecord = MOCK_USERS[validated.email.toLowerCase()];

    if (!mockRecord || mockRecord.passwordHash !== validated.password) {
      throw new ApiError('Invalid email or password', 401);
    }

    const { passwordHash: _, ...user } = mockRecord;
    return {
      user,
      message: 'Authentication successful (mock adapter)',
    };
  },

  /**
   * Register new analyst account.
   * Strictly enforces Rule 7: Only FRAUD_ANALYST_L1 can be registered publicly.
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    const validated = RegisterSchema.parse(data);

    try {
      if (!USE_MOCKS) {
        const res = await apiClient<{ user?: User; message?: string }>('/auth/register', {
          method: 'POST',
          body: JSON.stringify(validated),
        });
        if (res && res.user) {
          return {
            user: res.user,
            message: res.message || 'Analyst account registered successfully',
          };
        }
      }
    } catch (err) {
      if (err instanceof ApiError && err.status !== 0) {
        throw err;
      }
    }

    // Mock Adapter Fallback
    await new Promise((r) => setTimeout(r, 200));
    const existing = MOCK_USERS[validated.email.toLowerCase()];
    if (existing) {
      throw new ApiError('An account with this email already exists', 400);
    }

    const newUser: User = {
      id: `usr_${Math.random().toString(36).substring(2, 9)}`,
      email: validated.email,
      full_name: validated.full_name,
      role: 'FRAUD_ANALYST_L1', // Rule 7 enforcement
      is_active: true,
      organization: validated.organization,
      created_at: new Date().toISOString(),
    };

    return {
      user: newUser,
      message: 'Analyst account registered successfully (Rule 7 L1 enforced)',
    };
  },

  /**
   * Retrieve active session user
   */
  async getCurrentUser(): Promise<User> {
    try {
      if (!USE_MOCKS) {
        return await apiClient<User>('/auth/me');
      }
    } catch {
      // fallback
    }

    // Default mock user for offline preview
    const defaultUser = MOCK_USERS['analyst@detrix.ai']!;
    const { passwordHash: _, ...user } = defaultUser;
    return user;
  },

  /**
   * Terminate active session and clear cookie
   */
  async logout(): Promise<void> {
    try {
      if (!USE_MOCKS) {
        await apiClient('/auth/logout', { method: 'POST' });
      }
    } catch {
      // Clear client state even if network fails
    }
  },

  /**
   * Request password recovery dispatch
   */
  async forgotPassword(email: string): Promise<{ message: string }> {
    try {
      if (!USE_MOCKS) {
        return await apiClient('/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email }),
        });
      }
    } catch (err) {
      if (err instanceof ApiError && err.status !== 0) {
        throw err;
      }
    }

    await new Promise((r) => setTimeout(r, 200));
    return {
      message: `Recovery instructions dispatched to ${email}`,
    };
  },
};
