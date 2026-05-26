import React from 'react';
import { AuthProvider } from '@features/auth/context/AuthContext';
import { LanguageProvider } from '@features/keyboard/context/LanguageContext';

/**
 * Composes all application-level React context providers.
 * This is the single place to add new providers — App.tsx stays clean.
 *
 * Provider order (outer → inner):
 *   AuthProvider
 *     LanguageProvider   ← persists active language to localStorage
 *       └─ children
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <LanguageProvider>
        {children}
      </LanguageProvider>
    </AuthProvider>
  );
}
