/**
 * typographyRegistry.ts
 *
 * Centralized typography management for TypeBharat.
 * Automatically configures:
 *  - document.documentElement.lang
 *  - document.documentElement.dir ('ltr' | 'rtl')
 *  - CSS variable --font-ui-script (the active UI script font)
 *  - CSS variable --line-height-scale (relaxed line-height for Indic scripts)
 *
 * Eliminates the need for inline conditional font classes (e.g. `${isTamil ? 'font-tamil' : ''}`)
 * across React components.
 */

import { getLanguageMeta } from '../languages/languageRegistry';

export function applyTypographyForLanguage(languageCode: string): void {
  if (typeof document === 'undefined' || !document.documentElement) return;

  const meta = getLanguageMeta(languageCode);
  const root = document.documentElement;

  // 1. Standard HTML attributes
  root.lang = meta.code;
  root.dir = meta.direction;

  // 2. CSS variables for dynamic cascading (safely checking for DOM mock support in tests)
  if (root.style && typeof root.style.setProperty === 'function') {
    root.style.setProperty('--font-ui-script', meta.fontFamily);
    root.style.setProperty('--line-height-scale', String(meta.lineHeightScale));
  }
  if (typeof root.setAttribute === 'function') {
    root.setAttribute('data-script', meta.scriptName.toLowerCase());
    root.setAttribute('data-ui-lang', meta.code);
  }
}
