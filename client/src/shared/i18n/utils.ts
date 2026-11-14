import type { UiLanguage, InterpolationParams } from './types';
import { DEFAULT_UI_LANGUAGE, UI_LANGUAGE_STORAGE_KEY } from './config';
import { resolveTranslation } from './translationResolver';
import { applyTypographyForLanguage } from '../typography/typographyRegistry';
import { isLanguageRegistered } from '../languages/languageRegistry';
import { en } from './locales/en';
import { ta } from './locales/ta';

export { UI_LANGUAGE_STORAGE_KEY } from './config';
export { interpolate } from './interpolation';

const staticDictionaries: Record<string, typeof en> = {
  en,
  ta: ta as typeof en,
};

/**
 * Resolves the initial website UI language using the priority:
 * 1. Valid saved value in localStorage
 * 2. Browser language preferences matching any registered language
 * 3. Default to English ('en')
 */
export function resolveInitialUiLanguage(): UiLanguage {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(UI_LANGUAGE_STORAGE_KEY);
      if (saved && isLanguageRegistered(saved)) {
        return saved as UiLanguage;
      }
    }

    if (typeof navigator !== 'undefined') {
      const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
      for (const l of langs) {
        if (typeof l === 'string') {
          const prefix = l.toLowerCase().split('-')[0];
          if (prefix === 'ta') return 'ta';
          if (prefix === 'hi') return 'hi';
          if (prefix === 'kn') return 'kn';
          if (isLanguageRegistered(prefix)) return prefix as UiLanguage;
        }
      }
    }
  } catch {
    // Gracefully handle restricted localStorage (e.g. private browsing or security blocks)
  }

  return DEFAULT_UI_LANGUAGE;
}

/**
 * Persists the chosen UI language to localStorage immediately.
 */
export function persistUiLanguage(lang: UiLanguage): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(UI_LANGUAGE_STORAGE_KEY, lang);
    }
  } catch {
    // Ignore storage quota or access errors
  }
}

/**
 * Resolves translation with multi-tier fallback.
 */
export function getTranslationValue(
  lang: UiLanguage,
  key: string,
  params?: InterpolationParams
): string {
  return resolveTranslation(lang, key, params);
}

/**
 * Updates document typography, document.documentElement.lang, document.title, and meta description.
 */
export function updateDocumentMetadata(
  lang: UiLanguage,
  pathname = typeof window !== 'undefined' && window.location ? window.location.pathname : '/',
  customTitle?: string,
  customDescription?: string
): void {
  if (typeof document === 'undefined') return;

  // 1. Central typography & HTML attributes
  applyTypographyForLanguage(lang);

  // 2. Localized title by route
  const dict = staticDictionaries[lang] || en;
  let title = customTitle || dict.meta.defaultTitle;

  if (!customTitle) {
    if (pathname.startsWith('/tutorial')) {
      title = dict.meta.tutorialTitle;
    } else if (pathname.startsWith('/speed-test')) {
      title = dict.meta.speedTestTitle;
    } else if (pathname.startsWith('/dashboard')) {
      title = dict.meta.dashboardTitle;
    } else if (pathname.startsWith('/vision')) {
      title = dict.meta.visionTitle || dict.meta.defaultTitle;
    } else if (pathname.startsWith('/kids')) {
      title = dict.meta.kidsTitle || dict.meta.defaultTitle;
    }
  }

  document.title = title;

  // 3. Update meta description
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', customDescription || dict.meta.metaDescription);
  }
}
