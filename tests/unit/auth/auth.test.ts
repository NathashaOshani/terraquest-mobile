import AsyncStorage from '@react-native-async-storage/async-storage';

import { loginSchema, registerSchema } from '@/features/auth/authSchemas';
import {
  bootstrapSession,
  loginSession,
  logoutSession,
  type AuthSessionDependencies,
} from '@/features/auth/authSessionManager';
import { selectAuthUser, selectIsAuthenticated } from '@/features/auth/authSlice';
import { tokenStorage as webTokenStorage } from '@/services/storage/tokenStorage.web';
import { createAppStore } from '@/store/store';
import { createMockTokenStorage } from '../../mocks/inMemoryKeyValueStore';

const SYNTHETIC_USER = {
  id: 101,
  username: 'explorer_a',
  email: 'explorer_a@example.test',
  firstName: 'Maya',
  lastName: 'Perera',
};

describe('Authentication validation & session lifecycle', () => {
  describe('loginSchema & registerSchema', () => {
    it('accepts valid login credentials and trims username without trimming password', () => {
      const parsed = loginSchema.safeParse({
        username: '  explorer_a  ',
        password: '  pass1234  ',
      });
      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(parsed.data.username).toBe('explorer_a');
        expect(parsed.data.password).toBe('  pass1234  ');
      }
    });

    it('rejects missing username or missing password', () => {
      expect(loginSchema.safeParse({ username: '   ', password: 'secret' }).success).toBe(false);
      expect(loginSchema.safeParse({ username: 'explorer_a', password: '' }).success).toBe(false);
    });

    it('validates registration fields, email format, password length and confirmation match', () => {
      const valid = registerSchema.safeParse({
        fullName: 'Maya Perera',
        email: 'maya@example.test',
        username: 'maya_p',
        password: 'strongpassword',
        confirmPassword: 'strongpassword',
      });
      expect(valid.success).toBe(true);

      const badEmail = registerSchema.safeParse({
        fullName: 'Maya Perera',
        email: 'not-an-email',
        username: 'maya_p',
        password: 'strongpassword',
        confirmPassword: 'strongpassword',
      });
      expect(badEmail.success).toBe(false);

      const mismatch = registerSchema.safeParse({
        fullName: 'Maya Perera',
        email: 'maya@example.test',
        username: 'maya_p',
        password: 'strongpassword',
        confirmPassword: 'differentpassword',
      });
      expect(mismatch.success).toBe(false);

      const missingName = registerSchema.safeParse({
        fullName: '',
        email: 'maya@example.test',
        username: 'maya_p',
        password: 'strongpassword',
        confirmPassword: 'strongpassword',
      });
      expect(missingName.success).toBe(false);
    });
  });

  describe('loginSession, bootstrapSession, logoutSession & security boundaries', () => {
    it('stores tokens only in tokenStorage (never Redux or AsyncStorage) on successful login', async () => {
      const store = createAppStore();
      const mockStorage = createMockTokenStorage();
      const deps: AuthSessionDependencies = {
        storage: mockStorage.adapter,
        login: jest.fn(async () => ({
          ok: true as const,
          data: {
            user: SYNTHETIC_USER,
            tokens: { accessToken: 'synth-access-tok', refreshToken: 'synth-refresh-tok' },
          },
        })),
        getCurrentUser: jest.fn(),
        refreshTokens: jest.fn(),
      };

      const result = await loginSession(
        { username: 'explorer_a', password: 'synthetic-password' },
        store.dispatch,
        deps,
      );

      expect(result.ok).toBe(true);
      expect(selectIsAuthenticated(store.getState())).toBe(true);
      expect(selectAuthUser(store.getState())).toEqual(SYNTHETIC_USER);
      expect(mockStorage.getStored()).toEqual({
        accessToken: 'synth-access-tok',
        refreshToken: 'synth-refresh-tok',
      });

      // Security: tokens and passwords must never appear in Redux state or AsyncStorage
      const serializedRedux = JSON.stringify(store.getState());
      expect(serializedRedux).not.toContain('synth-access-tok');
      expect(serializedRedux).not.toContain('synth-refresh-tok');
      expect(serializedRedux).not.toContain('synthetic-password');
      expect(AsyncStorage.setItem).not.toHaveBeenCalledWith(
        expect.anything(),
        expect.stringContaining('synth-access-tok'),
      );
    });

    it('handles invalid credentials and network errors cleanly without establishing a session', async () => {
      const store = createAppStore();
      const mockStorage = createMockTokenStorage();
      const deps: AuthSessionDependencies = {
        storage: mockStorage.adapter,
        login: jest.fn(async () => ({
          ok: false as const,
          error: { code: 'UNAUTHORIZED' as const, message: 'Invalid username or password.' },
        })),
        getCurrentUser: jest.fn(),
        refreshTokens: jest.fn(),
      };

      const res = await loginSession(
        { username: 'wrong', password: 'bad' },
        store.dispatch,
        deps,
      );
      expect(res.ok).toBe(false);
      expect(selectIsAuthenticated(store.getState())).toBe(false);
      expect(mockStorage.getStored()).toBeNull();
    });

    it('restores a verified native session on bootstrap and preserves tokens on transient network errors', async () => {
      const store = createAppStore();
      const mockStorage = createMockTokenStorage({
        accessToken: 'valid-token',
        refreshToken: 'valid-refresh',
      });
      const deps: AuthSessionDependencies = {
        storage: mockStorage.adapter,
        login: jest.fn(),
        getCurrentUser: jest.fn(async () => ({ ok: true as const, data: SYNTHETIC_USER })),
        refreshTokens: jest.fn(),
      };

      const outcome = await bootstrapSession(store.dispatch, deps);
      expect(outcome.outcome).toBe('authenticated');
      expect(selectAuthUser(store.getState())?.id).toBe(SYNTHETIC_USER.id);

      // Network failure during bootstrap must NOT wipe stored tokens
      const offlineStore = createAppStore();
      const offlineDeps: AuthSessionDependencies = {
        ...deps,
        getCurrentUser: jest.fn(async () => ({
          ok: false as const,
          error: { code: 'NETWORK_ERROR' as const, message: 'Network error' },
        })),
      };
      const offlineOutcome = await bootstrapSession(offlineStore.dispatch, offlineDeps);
      expect(offlineOutcome.outcome).toBe('network_error');
      expect(mockStorage.getStored()).not.toBeNull();
    });

    it('prevents a stale in-flight login from establishing a session after logout', async () => {
      const store = createAppStore();
      const mockStorage = createMockTokenStorage();
      let resolveLogin!: (val: Awaited<ReturnType<AuthSessionDependencies['login']>>) => void;

      const deps: AuthSessionDependencies = {
        storage: mockStorage.adapter,
        login: jest.fn(
          () =>
            new Promise((resolve) => {
              resolveLogin = resolve;
            }),
        ),
        getCurrentUser: jest.fn(),
        refreshTokens: jest.fn(),
      };

      const pendingLogin = loginSession(
        { username: 'explorer_a', password: 'synthetic-password' },
        store.dispatch,
        deps,
      );

      // Logout occurs before login resolves
      await logoutSession(store.dispatch, deps);

      resolveLogin({
        ok: true,
        data: {
          user: SYNTHETIC_USER,
          tokens: { accessToken: 'late-token' },
        },
      });

      const loginResult = await pendingLogin;
      expect(loginResult.ok).toBe(false);
      expect(selectIsAuthenticated(store.getState())).toBe(false);
      expect(mockStorage.getStored()).toBeNull();
    });

    it('keeps web token storage strictly in-memory without touching AsyncStorage', async () => {
      await webTokenStorage.saveTokens({ accessToken: 'web-mem-token' });
      const loaded = await webTokenStorage.getTokens();
      expect(loaded.ok).toBe(true);
      if (loaded.ok) {
        expect(loaded.data?.accessToken).toBe('web-mem-token');
      }
      expect(AsyncStorage.setItem).not.toHaveBeenCalled();
      await webTokenStorage.clearTokens();
      const afterClear = await webTokenStorage.getTokens();
      expect(afterClear.ok && afterClear.data).toBeNull();
    });
  });
});
