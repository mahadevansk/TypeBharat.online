import type { InterpolationParams } from './types';
import { interpolate } from './interpolation';
import { en } from './locales/en';
import { ta } from './locales/ta';
import { FALLBACK_UI_LANGUAGE } from './config';

// Primary in-memory translation dictionaries
const dictionaries: Record<string, Record<string, unknown>> = {
  en: en as unknown as Record<string, unknown>,
  ta: ta as unknown as Record<string, unknown>,
};

/** Register or extend translation dictionary for a language */
export function registerDictionary(lang: string, dict: Record<string, unknown>): void {
  dictionaries[lang] = {
    ...(dictionaries[lang] || {}),
    ...dict,
  };
}

/** Get all registered dictionary languages */
export function getLoadedLanguages(): string[] {
  return Object.keys(dictionaries);
}

/**
 * Traverses a nested object by dot-separated path.
 */
export function getValueByPath(obj: unknown, path: string): string | undefined {
  if (!obj || typeof obj !== 'object') return undefined;

  // If key contains namespace prefix e.g. "navigation:home"
  const cleanPath = path.includes(':') ? path.replace(':', '.') : path;
  const parts = cleanPath.split('.');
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
 * Resolves a translation key with a 4-tier fallback:
 *  Tier 1: Requested language dictionary
 *  Tier 2: English fallback dictionary
 *  Tier 3: Dev missing-key warning
 *  Tier 4: Safe string return (the key itself)
 */
export function resolveTranslation(
  lang: string,
  key: string,
  params?: InterpolationParams
): string {
  // Tier 1: Primary requested language
  const primaryDict = dictionaries[lang];
  let raw = primaryDict ? getValueByPath(primaryDict, key) : undefined;

  // Tier 2: English reference dictionary fallback
  if ((raw === undefined || raw === '') && lang !== FALLBACK_UI_LANGUAGE) {
    const fallbackDict = dictionaries[FALLBACK_UI_LANGUAGE] || (en as unknown as Record<string, unknown>);
    raw = getValueByPath(fallbackDict, key);
  }

  // Tier 3: Missing key warning in dev
  if (raw === undefined) {
    if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development') {
      console.warn(`[i18n] Missing translation for key "${key}" in language "${lang}"`);
    }
    // Tier 4: Return key
    return key;
  }

  return interpolate(raw, params);
}

