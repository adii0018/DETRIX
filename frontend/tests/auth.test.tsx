import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter, MemoryRouter, Routes, Route } from 'react-router-dom';
import { LoginSchema, RegisterSchema, ForgotPasswordSchema } from '../src/schemas/auth';
import { authService } from '../src/services/authService';
import { useAuthStore } from '../src/stores/useAuthStore';
import { ProtectedRoute } from '../src/components/auth/ProtectedRoute';
import { LoginPage } from '../src/pages/public/LoginPage';
import { RegisterPage } from '../src/pages/public/RegisterPage';

describe('Phase F5 - Public Routes & Authentication Flow', () => {
  beforeEach(() => {
    useAuthStore.getState().setUser(null);
    useAuthStore.getState().clearError();
    localStorage.clear();
  });

  describe('Zod Authentication Schemas', () => {
    it('validates correct login credentials', () => {
      const valid = LoginSchema.safeParse({
        email: 'analyst@detrix.ai',
        password: 'Password123!',
      });
      expect(valid.success).toBe(true);
    });

    it('rejects invalid email formats', () => {
      const invalid = LoginSchema.safeParse({
        email: 'not-an-email',
        password: 'Password123!',
      });
      expect(invalid.success).toBe(false);
    });

    it('enforces Rule 7: public registration strictly forbids L2 or Manager roles', () => {
      const l2Attempt = RegisterSchema.safeParse({
        full_name: 'Marcus Vance',
        email: 'marcus@bank.com',
        organization: 'Security Bank',
        password: 'SecurePassword123!',
        role: 'SENIOR_INVESTIGATOR_L2',
      });
      expect(l2Attempt.success).toBe(false);

      const managerAttempt = RegisterSchema.safeParse({
        full_name: 'Elena Rostova',
        email: 'elena@bank.com',
        organization: 'Security Bank',
        password: 'SecurePassword123!',
        role: 'OPS_MANAGER',
      });
      expect(managerAttempt.success).toBe(false);

      const validL1 = RegisterSchema.safeParse({
        full_name: 'Jane Doe',
        email: 'jane@bank.com',
        organization: 'Security Bank',
        password: 'SecurePassword123!',
        role: 'FRAUD_ANALYST_L1',
      });
      expect(validL1.success).toBe(true);
    });

    it('validates password complexity (uppercase, lowercase, number, symbol)', () => {
      const weakPassword = RegisterSchema.safeParse({
        full_name: 'Jane Doe',
        email: 'jane@bank.com',
        organization: 'Security Bank',
        password: 'password', // Missing upper, number, symbol
        role: 'FRAUD_ANALYST_L1',
      });
      expect(weakPassword.success).toBe(false);
    });

    it('validates forgot password email format', () => {
      expect(ForgotPasswordSchema.safeParse({ email: 'valid@detrix.ai' }).success).toBe(true);
      expect(ForgotPasswordSchema.safeParse({ email: 'invalid' }).success).toBe(false);
    });
  });

  describe('Auth Service & Mock Adapter', () => {
    it('authenticates mock analyst credentials and sets FRAUD_ANALYST_L1', async () => {
      const res = await authService.login({
        email: 'analyst@detrix.ai',
        password: 'Password123!',
      });
      expect(res.user.email).toBe('analyst@detrix.ai');
      expect(res.user.role).toBe('FRAUD_ANALYST_L1');
    });

    it('authenticates mock investigator credentials and sets SENIOR_INVESTIGATOR_L2', async () => {
      const res = await authService.login({
        email: 'investigator@detrix.ai',
        password: 'Password123!',
      });
      expect(res.user.role).toBe('SENIOR_INVESTIGATOR_L2');
    });

    it('rejects incorrect password with 401 ApiError', async () => {
      await expect(
        authService.login({
          email: 'analyst@detrix.ai',
          password: 'WrongPassword!',
        })
      ).rejects.toThrow('Invalid email or password');
    });

    it('dispatches forgot password recovery message', async () => {
      const res = await authService.forgotPassword('analyst@detrix.ai');
      expect(res.message).toContain('analyst@detrix.ai');
    });
  });

  describe('Zustand Auth Store', () => {
    it('manages login lifecycle, setting user and authentication flag', async () => {
      expect(useAuthStore.getState().isAuthenticated).toBe(false);

      await useAuthStore.getState().login({
        email: 'analyst@detrix.ai',
        password: 'Password123!',
      });

      expect(useAuthStore.getState().isAuthenticated).toBe(true);
      expect(useAuthStore.getState().user?.email).toBe('analyst@detrix.ai');
    });

    it('manages logout lifecycle, clearing state and localStorage', async () => {
      await useAuthStore.getState().login({
        email: 'analyst@detrix.ai',
        password: 'Password123!',
      });

      expect(useAuthStore.getState().isAuthenticated).toBe(true);

      await useAuthStore.getState().logout();

      expect(useAuthStore.getState().isAuthenticated).toBe(false);
      expect(useAuthStore.getState().user).toBeNull();
    });
  });

  describe('ProtectedRoute & RBAC Authorization', () => {
    it('redirects unauthenticated users to login with redirect param', () => {
      render(
        <MemoryRouter initialEntries={['/app/cases']}>
          <Routes>
            <Route
              path="/app/cases"
              element={
                <ProtectedRoute>
                  <div>Secret Case Dossier</div>
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<div>Login Screen</div>} />
          </Routes>
        </MemoryRouter>
      );

      expect(screen.queryByText('Secret Case Dossier')).not.toBeInTheDocument();
      expect(screen.getByText('Login Screen')).toBeInTheDocument();
    });

    it('renders protected content when authenticated', () => {
      useAuthStore.getState().setUser({
        id: 'usr_test_1',
        email: 'analyst@detrix.ai',
        full_name: 'Test Analyst',
        role: 'FRAUD_ANALYST_L1',
        is_active: true,
      });

      render(
        <MemoryRouter initialEntries={['/app/cases']}>
          <Routes>
            <Route
              path="/app/cases"
              element={
                <ProtectedRoute>
                  <div>Secret Case Dossier</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      );

      expect(screen.getByText('Secret Case Dossier')).toBeInTheDocument();
    });

    it('enforces RBAC blocking L1 analysts from Manager-only routes', () => {
      useAuthStore.getState().setUser({
        id: 'usr_test_1',
        email: 'analyst@detrix.ai',
        full_name: 'Test Analyst',
        role: 'FRAUD_ANALYST_L1',
        is_active: true,
      });

      render(
        <MemoryRouter initialEntries={['/app/admin']}>
          <Routes>
            <Route
              path="/app/admin"
              element={
                <ProtectedRoute allowedRoles={['OPS_MANAGER']}>
                  <div>Ops Manager Command Deck</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      );

      expect(screen.queryByText('Ops Manager Command Deck')).not.toBeInTheDocument();
      expect(screen.getByText('Access Restricted')).toBeInTheDocument();
      expect(screen.getByText(/FRAUD_ANALYST_L1/i)).toBeInTheDocument();
    });
  });

  describe('Login & Register UI Pages', () => {
    it('renders login page with demo role quick fill controls', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      expect(screen.getByText('Sign In to DETRIX')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Analyst L1/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /L2 Lead/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Manager/i })).toBeInTheDocument();
    });

    it('renders register page with Rule 7 disclaimer and password strength gauge', () => {
      render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      expect(screen.getByText('Request Platform Access')).toBeInTheDocument();
      expect(screen.getByText(/Public registration is restricted to Fraud Analyst L1/i)).toBeInTheDocument();
    });
  });
});
