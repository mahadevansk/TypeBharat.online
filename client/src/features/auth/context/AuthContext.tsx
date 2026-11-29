import React, { createContext, useEffect, useState, useCallback } from 'react';
import * as authService from '../services/authService';
import type { AuthUser, SsoProvider } from '../services/authService';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AuthContextType {
  /** The authenticated user, or null for guest/unauthenticated users. */
  user: AuthUser | null;
  /** True when user === null — no separate guest context needed. */
  isGuest: boolean;
  /** True while the initial auth state is being resolved from Firebase. */
  isLoading: boolean;
  /** The last auth error, if any. Cleared on the next successful operation. */
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signInWithProvider: (provider: SsoProvider) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Resolve initial session on mount
    authService.getCurrentUser().then((u) => {
      setUser(u);
      setIsLoading(false);
    });

    // Subscribe to auth state changes (login, logout, token refresh)
    const { unsubscribe } = authService.onAuthStateChange((u) => {
      setUser(u);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setError(null);
    try {
      const u = await authService.signIn(email, password);
      setUser(u);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Sign in failed';
      setError(message);
      throw err; // re-throw so AuthModal can display the error
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName?: string) => {
    setError(null);
    try {
      const u = await authService.signUp(email, password, displayName);
      setUser(u);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Sign up failed';
      setError(message);
      throw err;
    }
  }, []);

  const signInWithProvider = useCallback(async (provider: SsoProvider) => {
    setError(null);
    try {
      const u = await authService.signInWithProvider(provider);
      setUser(u);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'SSO sign in failed';
      setError(message);
      throw err;
    }
  }, []);

  const signOut = useCallback(async () => {
    setError(null);
    try {
      await authService.signOut();
      setUser(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Sign out failed';
      setError(message);
      throw err;
    }
  }, []);

  const deleteAccount = useCallback(async () => {
    setError(null);
    try {
      await authService.deleteAccount();
      setUser(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Account deletion failed';
      setError(message);
      throw err;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isGuest: user === null,
        isLoading,
        error,
        signIn,
        signUp,
        signInWithProvider,
        signOut,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook export (consumers import from here, not directly from context) ──────

export { AuthContext };
