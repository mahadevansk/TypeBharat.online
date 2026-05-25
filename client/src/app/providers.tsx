import React from 'react';
import { AuthProvider } from '@features/auth/context/AuthContext';

/**
 * Composes all application-level React context providers.
 * This is the single place to add new providers — App.tsx stays clean.
 *
 * Provider order (outer → inner):
 *   AuthProvider
 *     └─ children
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}
