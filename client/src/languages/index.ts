/**
 * Language bootstrap — registers all supported languages into the registry.
 * Import this file once at application startup (src/main.tsx).
 *
 * To add a new language:
 *   1. Create src/languages/<lang>/index.ts implementing LanguageDefinition
 *   2. Import the definition here
 *   3. Call registry.register(yourLanguage)
 *   Done! No other code needs to change.
 */
import { registry } from './registry';
import { tamilLanguage } from './tamil';
import { hindiLanguage } from './hindi';
import { kannadaLanguage } from './kannada';

registry.register(tamilLanguage);
registry.register(hindiLanguage);
registry.register(kannadaLanguage);

// Re-export the registry and types for convenience
export { registry } from './registry';
export type { LanguageDefinition, KeyboardLayout, KeyDefinition, PracticeText } from './types';
export * from './catalog';
