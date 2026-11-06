import React, { createContext, useContext, useState, useCallback } from 'react';
import { registry } from '@languages/registry';
import type { LanguageDefinition } from '@languages/types';
import { readWithFallback } from '@shared/lib/localStorageMigration';

// ─── Types ────────────────────────────────────────────────────────────────────

interface LanguageContextType {
  /** The currently active language */
  activeLanguage: LanguageDefinition;
  /** All registered languages */
  allLanguages: LanguageDefinition[];
  /** Switch to a language by ISO code (e.g. 'ta', 'hi', 'kn') */
  setLanguage: (code: string) => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = 'typebharat_active_language';
const STORAGE_KEY_OLD = 'typeindia_active_language';
const DEFAULT_LANGUAGE = 'ta'; // Tamil

// ─── Provider ─────────────────────────────────────────────────────────────────

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const allLanguages = registry.getAll();

  const getInitialLanguage = (): LanguageDefinition => {
    const saved = readWithFallback(STORAGE_KEY, STORAGE_KEY_OLD);
    if (saved && registry.isSupported(saved)) {
      return registry.getOrThrow(saved);
    }
    return registry.getOrThrow(DEFAULT_LANGUAGE);
  };

  const [activeLanguage, setActiveLanguage] = useState<LanguageDefinition>(getInitialLanguage);

  const setLanguage = useCallback((code: string) => {
    const lang = registry.get(code);
    if (lang) {
      setActiveLanguage(lang);
      localStorage.setItem(STORAGE_KEY, code);
    } else {
      console.warn(`[LanguageContext] Language "${code}" is not registered.`);
    }
  }, []);

  return (
    <LanguageContext.Provider value={{ activeLanguage, allLanguages, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage(): LanguageContextType {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error(
      'useLanguage() must be used within <LanguageProvider>. ' +
      'Ensure <LanguageProvider> is in src/app/providers.tsx.'
    );
  }
  return ctx;
}
