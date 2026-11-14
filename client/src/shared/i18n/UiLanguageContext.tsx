/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type { UiLanguage, UiLanguageContextType, TranslationKey, InterpolationParams } from './types';
import {
  resolveInitialUiLanguage,
  persistUiLanguage,
  getTranslationValue,
  updateDocumentMetadata,
} from './utils';

const UiLanguageContext = createContext<UiLanguageContextType | undefined>(undefined);

export function UiLanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<UiLanguage>(resolveInitialUiLanguage);

  const setLanguage = useCallback((lang: UiLanguage) => {
    setLanguageState(lang);
    persistUiLanguage(lang);
    updateDocumentMetadata(lang);
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: InterpolationParams): string => {
      return getTranslationValue(language, key, params);
    },
    [language]
  );

  useEffect(() => {
    updateDocumentMetadata(language);
  }, [language]);

  const value = useMemo<UiLanguageContextType>(
    () => ({
      language,
      setLanguage,
      t,
      isTamil: language === 'ta',
    }),
    [language, setLanguage, t]
  );

  return (
    <UiLanguageContext.Provider value={value}>
      {children}
    </UiLanguageContext.Provider>
  );
}

export function useTranslation(): UiLanguageContextType {
  const context = useContext(UiLanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a UiLanguageProvider');
  }
  return context;
}

// Convenient alias
export const useUiLanguage = useTranslation;

/**
 * Hook to set localized document title and meta description.
 */
export function useDocumentMetadata(title?: string, description?: string): void {
  const { language } = useTranslation();
  useEffect(() => {
    updateDocumentMetadata(
      language,
      typeof window !== 'undefined' ? window.location.pathname : '/',
      title,
      description
    );
  }, [language, title, description]);
}
