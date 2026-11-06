import type { en } from './locales/en';

export type UiLanguage = 'en' | 'ta';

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
  language: UiLanguage;
  setLanguage: (lang: UiLanguage) => void;
  t: (key: TranslationKey, params?: InterpolationParams) => string;
}
