import type { UiLanguage, InterpolationParams } from './types';
import { en } from './locales/en';
import { ta } from './locales/ta';

export const UI_LANGUAGE_STORAGE_KEY = 'typebharat_ui_language';

const dictionaries: Record<UiLanguage, typeof en> = {
  en,
  ta: ta as typeof en,
};

/**
 * Resolves the initial website UI language using the priority:
 * 1. Valid saved value in localStorage ('en' or 'ta')
 * 2. Browser language preferences containing Tamil ('ta' / 'ta-IN' / etc.)
 * 3. Default to English ('en')
 */
export function resolveInitialUiLanguage(): UiLanguage {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(UI_LANGUAGE_STORAGE_KEY);
      if (saved === 'en' || saved === 'ta') {
        return saved;
      }
    }

    if (typeof navigator !== 'undefined') {
      const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
      for (const l of langs) {
        if (typeof l === 'string' && l.toLowerCase().startsWith('ta')) {
          return 'ta';
        }
      }
    }
  } catch {
    // Gracefully handle restricted localStorage (e.g. private browsing or security blocks)
  }

  return 'en';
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
 * Simple, safe parameter interpolation: replaces {param} with corresponding value.
 */
export function interpolate(template: string, params?: InterpolationParams): string {
  if (!params || !template) return template;
  return template.replace(/\{(\w+)\}/g, (match, paramKey) => {
    if (paramKey in params && params[paramKey] !== undefined && params[paramKey] !== null) {
      return String(params[paramKey]);
    }
    return match;
  });
}

/**
 * Navigates a nested dictionary object by dot-separated path.
 */
function getValueByPath(obj: unknown, path: string): string | undefined {
  if (!obj || typeof obj !== 'object') return undefined;
  const parts = path.split('.');
  let current: unknown = obj;

  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }

  return typeof current === 'string' ? current : undefined;
}

/**
 * Resolves translation with fallback to English, then falls back to the key itself.
 */
export function getTranslationValue(
  lang: UiLanguage,
  key: string,
  params?: InterpolationParams
): string {
  const primaryDict = dictionaries[lang];
  let raw = getValueByPath(primaryDict, key);

  // Fallback to English if missing or empty
  if (raw === undefined || raw === '') {
    raw = getValueByPath(en, key);
  }

  // If still missing, fallback to key itself
  if (raw === undefined) {
    return key;
  }

  return interpolate(raw, params);
}

/**
 * Updates document.documentElement.lang and document title / meta description
 */
export function updateDocumentMetadata(
  lang: UiLanguage,
  pathname = typeof window !== 'undefined' && window.location ? window.location.pathname : '/',
  customTitle?: string,
  customDescription?: string
): void {
  if (typeof document === 'undefined') return;

  // 1. Update lang attribute
  document.documentElement.lang = lang;

  // 2. Localized title by route
  const dict = dictionaries[lang] || en;
  let title = customTitle || dict.meta.defaultTitle;

  if (!customTitle) {
    if (pathname.startsWith('/tutorial')) {
      title = dict.meta.tutorialTitle;
    } else if (pathname.startsWith('/speed-test')) {
      title = dict.meta.speedTestTitle;
    } else if (pathname.startsWith('/dashboard')) {
      title = dict.meta.dashboardTitle;
    }
  }

  document.title = title;

  // 3. Update meta description
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', customDescription || dict.meta.metaDescription);
  }
}
