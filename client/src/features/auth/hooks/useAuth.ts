import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import type { AuthContextType } from '../context/AuthContext';

/**
 * Hook to access the unified auth context.
 * Throws a clear error if used outside <AuthProvider>.
 * All components import from here — never directly from AuthContext.
 */
export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (ctx === undefined) {
    throw new Error(
      'useAuth() must be used within an <AuthProvider>. ' +
      'Make sure <AuthProvider> wraps your component tree in src/app/providers.tsx.'
    );
  }
  return ctx;
}
