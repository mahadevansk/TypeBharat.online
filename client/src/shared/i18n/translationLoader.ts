import { registerDictionary } from './translationResolver';

const loadedNamespaces = new Set<string>();

/**
 * Loads a JSON translation namespace for a given language.
 * In production / browser environments, attempts to fetch from `/locales/${lang}/${namespace}.json`.
 * If fetch fails or runs in Node test environment, logs a notice and relies on static fallbacks.
 */
export async function loadNamespace(lang: string, namespace: string): Promise<boolean> {
  const cacheKey = `${lang}:${namespace}`;
  if (loadedNamespaces.has(cacheKey)) {
    return true;
  }

  try {
    if (typeof window !== 'undefined' && typeof fetch === 'function') {
      const response = await fetch(`/locales/${lang}/${namespace}.json`);
      if (response.ok) {
        const data = await response.json();
        // Register dictionary directly
        registerDictionary(lang, data);
        loadedNamespaces.add(cacheKey);
        return true;
      }
    }
  } catch (err) {
    // Graceful offline / test fallback
    if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development') {
      console.warn(`[translationLoader] Could not load namespace "${namespace}" for "${lang}":`, err);
    }
  }

  return false;
}

