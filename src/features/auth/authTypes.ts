/**
 * Non-sensitive user profile stored in Redux state.
 * Access tokens, refresh tokens, and passwords are strictly excluded.
 */
export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

export type AuthStatus = 'idle' | 'authenticated' | 'unauthenticated';

export interface AuthState {
  user: AuthUser | null;
  status: AuthStatus;
  isInitialized: boolean;
  lastError: string | null;
}
