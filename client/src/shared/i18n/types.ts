import type { en } from './locales/en';

/**
 * Standard supported UI language codes.
 * Extensible for any registered language code.
 */
export type KnownUiLanguage =
  | 'en'
  | 'ta'
  | 'hi'
  | 'te'
  | 'kn'
  | 'ml'
  | 'mr'
  | 'bn';

export type UiLanguage = KnownUiLanguage | (string & {});

export type DeepStringObject<T> = {
  [K in keyof T]: T[K] extends object ? DeepStringObject<T[K]> : string;
};

export type TranslationDictionary = DeepStringObject<typeof en>;

// Generate dot-notation string keys from nested dictionary
export type NestedKeyOf<ObjectType extends object> = {
  [Key in keyof ObjectType & (string | number)]: ObjectType[Key] extends object
    ? `${Key}.${NestedKeyOf<ObjectType[Key]>}`
    : `${Key}`;
}[keyof ObjectType & (string | number)];

export type TranslationKey = NestedKeyOf<typeof en>;

export type InterpolationParams = Record<string, string | number>;

export interface UiLanguageContextType {
  /** Currently active UI language code (e.g. 'en', 'ta', 'hi') */
  language: UiLanguage;
  /** Update UI language */
  setLanguage: (lang: UiLanguage) => void;
  /** Translation function with multi-tier fallback & interpolation */
  t: (key: TranslationKey, params?: InterpolationParams) => string;
  /** @deprecated Use language === 'ta' or data-driven typography */
  isTamil?: boolean;
}
