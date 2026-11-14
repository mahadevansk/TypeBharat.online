export {
  UiLanguageProvider,
  useTranslation,
  useUiLanguage,
  useDocumentMetadata,
} from './UiLanguageContext';

export type {
  UiLanguage,
  KnownUiLanguage,
  TranslationKey,
  TranslationDictionary,
  InterpolationParams,
  UiLanguageContextType,
} from './types';

export {
  resolveInitialUiLanguage,
  persistUiLanguage,
  getTranslationValue,
  updateDocumentMetadata,
  interpolate,
  UI_LANGUAGE_STORAGE_KEY,
} from './utils';

export {
  DEFAULT_UI_LANGUAGE,
  FALLBACK_UI_LANGUAGE,
  I18N_NAMESPACES,
  type I18nNamespace,
} from './config';

export {
  resolveTranslation,
  registerDictionary,
  getLoadedLanguages,
} from './translationResolver';

export { loadNamespace } from './translationLoader';

export {
  SUPPORTED_LANGUAGES,
  getLanguageMeta,
  isLanguageRegistered,
  getSupportedUiLanguages,
  getSupportedTypingLanguages,
  getAllRegisteredLanguages,
  type LanguageMeta,
  type ScriptDirection,
} from '../languages/languageRegistry';

export { applyTypographyForLanguage } from '../typography/typographyRegistry';

export {
  auditTranslationStatus,
  MockTranslationProvider,
  type TranslationProvider,
  type TranslationStatus,
  type TranslationItemMetadata,
  type TranslationStatusSummary,
} from './workflow';

