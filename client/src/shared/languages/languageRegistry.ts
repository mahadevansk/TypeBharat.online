/**
 * languageRegistry.ts
 *
 * Central language registry for TypeBharat.
 * Decouples language capabilities into independent dimensions:
 *  - UI localization support
 *  - Educational content support
 *  - Typing engine & keyboard layout support
 */

export type ScriptDirection = 'ltr' | 'rtl';

export interface LanguageMeta {
  /** ISO 639-1 / 639-2 code */
  code: string;
  /** English display name */
  name: string;
  /** Native script name */
  nativeName: string;
  /** Writing script name */
  scriptName: string;
  /** Primary script glyph */
  scriptGlyph: string;
  /** Text direction */
  direction: ScriptDirection;
  /** CSS font-family stack */
  fontFamily: string;
  /** Tailwind / CSS font utility class */
  fontClass: string;
  /** Relative line-height multiplier for scripts with tall ascenders/descenders */
  lineHeightScale: number;
  /** Associated standard computer keyboard layout */
  keyboardLayoutName?: string;
  /** Independent capability flags */
  capabilities: {
    /** Whether website UI translations exist and are enabled */
    ui: boolean;
    /** Whether learning content & educational guides exist for this language */
    content: boolean;
    /** Whether an in-browser typing layout / IME engine is available */
    typing: boolean;
  };
  /** Overall release status */
  status: 'supported' | 'beta' | 'planned';
}

export const SUPPORTED_LANGUAGES: Record<string, LanguageMeta> = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    scriptName: 'Latin',
    scriptGlyph: 'A',
    direction: 'ltr',
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    fontClass: 'font-sans',
    lineHeightScale: 1.0,
    keyboardLayoutName: 'QWERTY',
    capabilities: {
      ui: true,
      content: true,
      typing: true,
    },
    status: 'supported',
  },
  ta: {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    scriptName: 'Tamil',
    scriptGlyph: 'த',
    direction: 'ltr',
    fontFamily: "'Noto Sans Tamil', 'Latha', 'TSCu_Paranar', sans-serif",
    fontClass: 'font-tamil',
    lineHeightScale: 1.15,
    keyboardLayoutName: 'Tamil 99',
    capabilities: {
      ui: true,
      content: true,
      typing: true,
    },
    status: 'supported',
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    scriptName: 'Devanagari',
    scriptGlyph: 'अ',
    direction: 'ltr',
    fontFamily: "'Noto Sans Devanagari', 'Mangal', 'Kokila', sans-serif",
    fontClass: 'font-hindi',
    lineHeightScale: 1.15,
    keyboardLayoutName: 'InScript',
    capabilities: {
      ui: true,
      content: false,
      typing: true, // InScript layout registered in registry
    },
    status: 'beta',
  },
  te: {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    scriptName: 'Telugu',
    scriptGlyph: 'తె',
    direction: 'ltr',
    fontFamily: "'Noto Sans Telugu', 'Gautami', sans-serif",
    fontClass: 'font-telugu',
    lineHeightScale: 1.2,
    keyboardLayoutName: 'InScript',
    capabilities: {
      ui: false,
      content: false,
      typing: false,
    },
    status: 'planned',
  },
  kn: {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    scriptName: 'Kannada',
    scriptGlyph: 'ಕ',
    direction: 'ltr',
    fontFamily: "'Noto Sans Kannada', 'Tunga', 'Kedage', sans-serif",
    fontClass: 'font-kannada',
    lineHeightScale: 1.2,
    keyboardLayoutName: 'KGP / InScript',
    capabilities: {
      ui: false,
      content: false,
      typing: true, // KGP layout registered in registry
    },
    status: 'beta',
  },
  ml: {
    code: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    scriptName: 'Malayalam',
    scriptGlyph: 'മ',
    direction: 'ltr',
    fontFamily: "'Noto Sans Malayalam', 'Kartika', sans-serif",
    fontClass: 'font-malayalam',
    lineHeightScale: 1.2,
    keyboardLayoutName: 'InScript',
    capabilities: {
      ui: false,
      content: false,
      typing: false,
    },
    status: 'planned',
  },
  mr: {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    scriptName: 'Devanagari',
    scriptGlyph: 'म',
    direction: 'ltr',
    fontFamily: "'Noto Sans Devanagari', 'Mangal', sans-serif",
    fontClass: 'font-hindi',
    lineHeightScale: 1.15,
    keyboardLayoutName: 'InScript',
    capabilities: {
      ui: false,
      content: false,
      typing: false,
    },
    status: 'planned',
  },
  bn: {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    scriptName: 'Bengali',
    scriptGlyph: 'ব',
    direction: 'ltr',
    fontFamily: "'Noto Sans Bengali', 'Vrinda', sans-serif",
    fontClass: 'font-bengali',
    lineHeightScale: 1.15,
    keyboardLayoutName: 'InScript',
    capabilities: {
      ui: false,
      content: false,
      typing: false,
    },
    status: 'planned',
  },
};

/** Get metadata for a language code with fallback to English */
export function getLanguageMeta(code: string): LanguageMeta {
  return SUPPORTED_LANGUAGES[code] ?? SUPPORTED_LANGUAGES.en;
}

/** Check if a language code is registered */
export function isLanguageRegistered(code: string): boolean {
  return Boolean(SUPPORTED_LANGUAGES[code]);
}

/** Return all languages that have UI localization enabled */
export function getSupportedUiLanguages(): LanguageMeta[] {
  return Object.values(SUPPORTED_LANGUAGES).filter((lang) => lang.capabilities.ui);
}

/** Return all languages that have a typing layout / IME engine enabled */
export function getSupportedTypingLanguages(): LanguageMeta[] {
  return Object.values(SUPPORTED_LANGUAGES).filter((lang) => lang.capabilities.typing);
}

/** Return all registered languages */
export function getAllRegisteredLanguages(): LanguageMeta[] {
  return Object.values(SUPPORTED_LANGUAGES);
}

