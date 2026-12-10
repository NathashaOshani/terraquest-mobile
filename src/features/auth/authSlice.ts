import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { AuthState, AuthStatus, AuthUser } from '@/features/auth/authTypes';

export const initialAuthState: AuthState = {
  user: null,
  status: 'idle',
  isInitialized: false,
  lastError: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    setSession: (state, action: PayloadAction<AuthUser>) => {
      state.user = {
        id: action.payload.id,
        username: action.payload.username,
        email: action.payload.email,
        firstName: action.payload.firstName,
        lastName: action.payload.lastName,
        ...(action.payload.image ? { image: action.payload.image } : {}),
      };
      state.status = 'authenticated';
      state.isInitialized = true;
      state.lastError = null;
    },
    clearSession: (state) => {
      state.user = null;
      state.status = 'unauthenticated';
      state.isInitialized = true;
      state.lastError = null;
    },
    setAuthInitialized: (state, action: PayloadAction<boolean>) => {
      state.isInitialized = action.payload;
      if (action.payload && state.status === 'idle') {
        state.status = state.user ? 'authenticated' : 'unauthenticated';
      }
    },
    setAuthError: (state, action: PayloadAction<string | null>) => {
      state.lastError = action.payload;
    },
  },
});

export const { setSession, clearSession, setAuthInitialized, setAuthError } = authSlice.actions;

export const authReducer = authSlice.reducer;

interface AuthRootSlice {
  auth: AuthState;
}

export const selectAuthUser = (state: AuthRootSlice): AuthUser | null => state.auth.user;
export const selectAuthStatus = (state: AuthRootSlice): AuthStatus => state.auth.status;
export const selectIsAuthenticated = (state: AuthRootSlice): boolean =>
  state.auth.status === 'authenticated' && state.auth.user !== null;
export const selectIsAuthInitialized = (state: AuthRootSlice): boolean => state.auth.isInitialized;
export const selectAuthError = (state: AuthRootSlice): string | null => state.auth.lastError;
