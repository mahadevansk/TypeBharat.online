/**
 * config.ts
 *
 * Internationalization runtime configuration.
 */

export const DEFAULT_UI_LANGUAGE = 'en';
export const FALLBACK_UI_LANGUAGE = 'en';
export const UI_LANGUAGE_STORAGE_KEY = 'typebharat_ui_language';

export const I18N_NAMESPACES = [
  'common',
  'navigation',
  'home',
  'vision',
  'tutorial',
  'kids',
  'speed-test',
  'dashboard',
  'auth',
] as const;

export type I18nNamespace = (typeof I18N_NAMESPACES)[number];

