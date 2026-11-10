// ─────────────────────────────────────────────────────────────────────────────
// TypeBharat Data-Driven Indian Languages Catalog
// ─────────────────────────────────────────────────────────────────────────────

export type LanguageSupportStatus = 'supported' | 'coming_soon';

export interface CatalogLanguage {
  /** ISO 639-1 code */
  code: string;
  /** English name */
  name: string;
  /** Native script name */
  nativeName: string;
  /** Primary character glyph representing the script */
  scriptGlyph: string;
  /** Standard keyboard layout name for this language */
  keyboardLayoutName: string;
  /** Current support status in TypeBharat */
  status: LanguageSupportStatus;
  /** CSS font class if defined */
  fontClass?: string;
  /** Description of the standard keyboard layout */
  description?: string;
}

/**
 * Data-driven catalog of official Indian languages for TypeBharat.
 * Currently, Tamil (Tamil 99) has a full typing IME engine, structured
 * 7-unit curriculum, speed test passages, and interactive keyboard guidance.
 * Other Indian languages are planned with official computer keyboard layouts (InScript / KGP).
 */
export const INDIAN_LANGUAGES_CATALOG: CatalogLanguage[] = [
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    scriptGlyph: 'த',
    keyboardLayoutName: 'Tamil 99',
    status: 'supported',
    fontClass: 'font-tamil',
    description: 'INFITT Standard ergonomic layout designed specifically for Tamil touch typing.',
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    scriptGlyph: 'अ',
    keyboardLayoutName: 'InScript',
    status: 'coming_soon',
    fontClass: 'font-hindi',
    description: 'National InScript standard for Devanagari touch typing.',
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    scriptGlyph: 'ಕ',
    keyboardLayoutName: 'KGP / InScript',
    status: 'coming_soon',
    fontClass: 'font-kannada',
    description: 'Karnataka Government Prescribed (KGP) standard layout.',
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    scriptGlyph: 'తె',
    keyboardLayoutName: 'InScript',
    status: 'coming_soon',
    description: 'Standard InScript layout for Telugu script touch typing.',
  },
  {
    code: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    scriptGlyph: 'മ',
    keyboardLayoutName: 'InScript',
    status: 'coming_soon',
    description: 'Standard InScript layout for Malayalam script typing.',
  },
  {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    scriptGlyph: 'म',
    keyboardLayoutName: 'InScript',
    status: 'coming_soon',
    description: 'Standard InScript layout for Marathi Devanagari typing.',
  },
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    scriptGlyph: 'ব',
    keyboardLayoutName: 'InScript',
    status: 'coming_soon',
    description: 'National standard InScript layout for Bengali typing.',
  },
  {
    code: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    scriptGlyph: 'ગ',
    keyboardLayoutName: 'InScript',
    status: 'coming_soon',
    description: 'Standard InScript layout for Gujarati script typing.',
  },
  {
    code: 'pa',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    scriptGlyph: 'ਪ',
    keyboardLayoutName: 'Gurmukhi InScript',
    status: 'coming_soon',
    description: 'Standard Gurmukhi layout for Punjabi touch typing.',
  },
  {
    code: 'or',
    name: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    scriptGlyph: 'ଓ',
    keyboardLayoutName: 'InScript',
    status: 'coming_soon',
    description: 'Standard InScript layout for Odia script typing.',
  },
  {
    code: 'as',
    name: 'Assamese',
    nativeName: 'অসমীয়া',
    scriptGlyph: 'অ',
    keyboardLayoutName: 'InScript',
    status: 'coming_soon',
    description: 'Standard InScript layout for Assamese script typing.',
  },
  {
    code: 'sa',
    name: 'Sanskrit',
    nativeName: 'संस्कृतम्',
    scriptGlyph: 'सं',
    keyboardLayoutName: 'InScript',
    status: 'coming_soon',
    description: 'Standard InScript layout for Sanskrit Devanagari typing.',
  },
  {
    code: 'ur',
    name: 'Urdu',
    nativeName: 'اردو',
    scriptGlyph: 'ا',
    keyboardLayoutName: 'Phonetic / InScript',
    status: 'coming_soon',
    description: 'Standard keyboard layout for Urdu Nastaliq typing.',
  },
];

/**
 * Returns all catalog languages.
 */
export function getAllCatalogLanguages(): CatalogLanguage[] {
  return INDIAN_LANGUAGES_CATALOG;
}

/**
 * Finds a catalog language by its code.
 */
export function getCatalogLanguage(code: string): CatalogLanguage | undefined {
  return INDIAN_LANGUAGES_CATALOG.find((l) => l.code === code);
}

/**
 * Checks whether a language code is fully supported with complete typing engine & curriculum.
 */
export function isLanguageFullySupported(code: string): boolean {
  const lang = getCatalogLanguage(code);
  return lang?.status === 'supported';
}

