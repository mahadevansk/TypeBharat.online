import React from 'react';
import { AuthProvider } from '@features/auth/context/AuthContext';
import { LanguageProvider } from '@features/keyboard/context/LanguageContext';
import { UiLanguageProvider } from '@shared/i18n';
import { KeyboardSoundProvider } from '@shared/audio';

/**
 * Composes all application-level React context providers.
 * This is the single place to add new providers — App.tsx stays clean.
 *
 * Provider order (outer → inner):
 *   UiLanguageProvider     ← persists website UI language (en | ta)
 *     AuthProvider
 *       LanguageProvider   ← persists typing layout/language (Tamil99)
 *         KeyboardSoundProvider ← persists keyboard audio settings & engine sound hooks
 *           └─ children
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <UiLanguageProvider>
      <AuthProvider>
        <LanguageProvider>
          <KeyboardSoundProvider>
            {children}
          </KeyboardSoundProvider>
        </LanguageProvider>
      </AuthProvider>
    </UiLanguageProvider>
  );
}
