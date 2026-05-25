import type { LanguageDefinition } from './types';

// ─────────────────────────────────────────────────────────────────────────────
// Language Registry
//
// A lightweight registry for all supported language definitions.
// To onboard a new language:
//   1. Create src/languages/<lang>/index.ts implementing LanguageDefinition
//   2. Import it here and call registry.register(yourLanguage)
//   3. No other code changes needed.
// ─────────────────────────────────────────────────────────────────────────────

class LanguageRegistry {
  private readonly languages = new Map<string, LanguageDefinition>();

  register(definition: LanguageDefinition): void {
    if (this.languages.has(definition.code)) {
      console.warn(
        `[LanguageRegistry] Language "${definition.code}" is already registered. Overwriting.`
      );
    }
    this.languages.set(definition.code, definition);
  }

  get(code: string): LanguageDefinition | undefined {
    return this.languages.get(code);
  }

  getOrThrow(code: string): LanguageDefinition {
    const lang = this.languages.get(code);
    if (!lang) {
      throw new Error(
        `[LanguageRegistry] Language "${code}" is not registered. ` +
        `Available: [${[...this.languages.keys()].join(', ')}]`
      );
    }
    return lang;
  }

  getAll(): LanguageDefinition[] {
    return [...this.languages.values()];
  }

  isSupported(code: string): boolean {
    return this.languages.has(code);
  }

  getSupportedCodes(): string[] {
    return [...this.languages.keys()];
  }
}

// Singleton exported as the app-wide registry
export const registry = new LanguageRegistry();
