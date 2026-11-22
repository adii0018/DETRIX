import { create } from 'zustand';
import { User, LoginCredentials, RegisterData } from '@/schemas/auth';
import { authService } from '@/services/authService';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<User>;
  register: (data: RegisterData) => Promise<User>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<User | null>;
  clearError: () => void;
  setUser: (user: User | null) => void;
}

function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('detrix_auth_user');
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set) => {
  const initialUser = getStoredUser();

  return {
    user: initialUser,
    isAuthenticated: Boolean(initialUser),
    isLoading: false,
    error: null,

    login: async (credentials) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authService.login(credentials);
        if (typeof window !== 'undefined') {
          localStorage.setItem('detrix_auth_user', JSON.stringify(response.user));
        }
        set({
          user: response.user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
        return response.user;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Authentication failed';
        set({ error: msg, isLoading: false });
        throw err;
      }
    },

    register: async (data) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authService.register(data);
        if (typeof window !== 'undefined') {
          localStorage.setItem('detrix_auth_user', JSON.stringify(response.user));
        }
        set({
          user: response.user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
        return response.user;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Registration failed';
        set({ error: msg, isLoading: false });
        throw err;
      }
    },

    logout: async () => {
      set({ isLoading: true });
      try {
        await authService.logout();
      } finally {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('detrix_auth_user');
        }
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      }
    },

    checkAuth: async () => {
      try {
        const user = await authService.getCurrentUser();
        if (typeof window !== 'undefined') {
          localStorage.setItem('detrix_auth_user', JSON.stringify(user));
        }
        set({ user, isAuthenticated: true });
        return user;
      } catch {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('detrix_auth_user');
        }
        set({ user: null, isAuthenticated: false });
        return null;
      }
    },

    clearError: () => set({ error: null }),
    setUser: (user) => {
      if (typeof window !== 'undefined') {
        if (user) {
          localStorage.setItem('detrix_auth_user', JSON.stringify(user));
        } else {
          localStorage.removeItem('detrix_auth_user');
        }
      }
      set({ user, isAuthenticated: Boolean(user) });
    },
  };
});
