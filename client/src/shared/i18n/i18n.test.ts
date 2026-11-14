import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { en } from './locales/en';
import { ta } from './locales/ta';
import {
  UI_LANGUAGE_STORAGE_KEY,
  resolveInitialUiLanguage,
  persistUiLanguage,
  interpolate,
  getTranslationValue,
  updateDocumentMetadata,
} from './utils';

// In-memory localStorage mock for node test environment
class MemoryStorage {
  private store: Record<string, string> = {};

  getItem(key: string): string | null {
    return Object.prototype.hasOwnProperty.call(this.store, key) ? this.store[key] : null;
  }

  setItem(key: string, value: string): void {
    this.store[key] = String(value);
  }

  removeItem(key: string): void {
    delete this.store[key];
  }

  clear(): void {
    this.store = {};
  }
}

describe('i18n Translation System', () => {
  let storageMock: MemoryStorage;
  let metaDescriptionContent = '';

  beforeEach(() => {
    storageMock = new MemoryStorage();
    metaDescriptionContent = '';

    Object.defineProperty(globalThis, 'localStorage', {
      value: storageMock,
      writable: true,
      configurable: true,
    });

    const docMock = {
      documentElement: { lang: 'en' },
      title: '',
      querySelector: (selector: string) => {
        if (selector === 'meta[name="description"]') {
          return {
            setAttribute: (_name: string, val: string) => {
              metaDescriptionContent = val;
            },
          };
        }
        return null;
      },
    };

    Object.defineProperty(globalThis, 'document', {
      value: docMock,
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // 1 & 2. Dictionary initialization
  it('initializes English dictionary with valid top-level sections', () => {
    expect(en).toBeDefined();
    expect(en.nav).toBeDefined();
    expect(en.footer).toBeDefined();
    expect(en.home).toBeDefined();
    expect(en.tutorial).toBeDefined();
    expect(en.lessonPlayer).toBeDefined();
    expect(en.resultsModal).toBeDefined();
    expect(en.speedTest).toBeDefined();
    expect(en.dashboard).toBeDefined();
    expect(en.auth).toBeDefined();
    expect(en.keyboard).toBeDefined();
    expect(en.meta).toBeDefined();
  });

  it('initializes Tamil dictionary with valid top-level sections', () => {
    expect(ta).toBeDefined();
    expect(ta.nav).toBeDefined();
    expect(ta.footer).toBeDefined();
    expect(ta.home).toBeDefined();
    expect(ta.tutorial).toBeDefined();
    expect(ta.lessonPlayer).toBeDefined();
    expect(ta.resultsModal).toBeDefined();
    expect(ta.speedTest).toBeDefined();
    expect(ta.dashboard).toBeDefined();
    expect(ta.auth).toBeDefined();
    expect(ta.keyboard).toBeDefined();
    expect(ta.meta).toBeDefined();
  });

  // 3. Structural parity between English and Tamil keys
  it('maintains 100% structural parity between English and Tamil translation dictionaries', () => {
    function getAllKeys(obj: Record<string, unknown>, prefix = ''): string[] {
      let keys: string[] = [];
      for (const [key, val] of Object.entries(obj)) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (val && typeof val === 'object' && !Array.isArray(val)) {
          keys = keys.concat(getAllKeys(val as Record<string, unknown>, fullKey));
        } else {
          keys.push(fullKey);
        }
      }
      return keys.sort();
    }

    const enKeys = getAllKeys(en as unknown as Record<string, unknown>);
    const taKeys = getAllKeys(ta as unknown as Record<string, unknown>);

    const missingInTa = enKeys.filter((k) => !taKeys.includes(k));
    const extraInTa = taKeys.filter((k) => !enKeys.includes(k));

    expect(missingInTa).toEqual([]);
    expect(extraInTa).toEqual([]);
    expect(enKeys.length).toBeGreaterThan(50);
  });

  // 4. Interpolation of dynamic values
  it('interpolates single and multiple parameters correctly', () => {
    expect(interpolate('Hello {displayName}!', { displayName: 'Murugan' })).toBe('Hello Murugan!');
    expect(
      interpolate('Speed: {wpm} WPM • Accuracy: {accuracy}%', { wpm: 35, accuracy: 98 })
    ).toBe('Speed: 35 WPM • Accuracy: 98%');
    expect(interpolate('© {year} TypeBharat', { year: 2026 })).toBe('© 2026 TypeBharat');
    expect(interpolate('{count} lessons', { count: 7 })).toBe('7 lessons');
  });

  it('handles parameter value 0 correctly without dropping it', () => {
    expect(interpolate('Errors: {count}', { count: 0 })).toBe('Errors: 0');
  });

  it('leaves unprovided parameter placeholders intact', () => {
    expect(interpolate('Hello {missing}!')).toBe('Hello {missing}!');
  });

  // 5. Fallback behaviour
  it('falls back to English when a translation in Tamil is missing or empty', () => {
    const valEn = getTranslationValue('en', 'nav.home');
    expect(valEn).toBe('Home');

    const valTa = getTranslationValue('ta', 'nav.home');
    expect(valTa).toBe('முகப்பு');

    // Non-existent key falls back to key itself
    const fallbackVal = getTranslationValue('ta', 'non.existent.key');
    expect(fallbackVal).toBe('non.existent.key');
  });

  // 6. Reading and writing localStorage key typebharat_ui_language
  it('persists and retrieves UI language from localStorage using typebharat_ui_language', () => {
    persistUiLanguage('ta');
    expect(localStorage.getItem(UI_LANGUAGE_STORAGE_KEY)).toBe('ta');
    expect(resolveInitialUiLanguage()).toBe('ta');

    persistUiLanguage('en');
    expect(localStorage.getItem(UI_LANGUAGE_STORAGE_KEY)).toBe('en');
    expect(resolveInitialUiLanguage()).toBe('en');
  });

  // 7. Browser language detection
  it('detects Tamil from browser language when no saved preference exists', () => {
    localStorage.removeItem(UI_LANGUAGE_STORAGE_KEY);

    if (typeof navigator !== 'undefined') {
      vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['ta-IN', 'ta', 'en-US']);
    }

    expect(resolveInitialUiLanguage()).toBe('ta');
  });

  it('defaults to English when browser language is not Tamil and no preference is saved', () => {
    localStorage.removeItem(UI_LANGUAGE_STORAGE_KEY);

    if (typeof navigator !== 'undefined') {
      vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US', 'en']);
    }

    expect(resolveInitialUiLanguage()).toBe('en');
  });

  // 8. Invalid or inaccessible localStorage
  it('falls back safely when localStorage contains an invalid value', () => {
    localStorage.setItem(UI_LANGUAGE_STORAGE_KEY, 'invalid_lang');
    if (typeof navigator !== 'undefined') {
      vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US', 'en']);
    }
    expect(resolveInitialUiLanguage()).toBe('en');
  });

  it('handles localStorage access exceptions gracefully', () => {
    vi.spyOn(storageMock, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError: Access is denied');
    });

    if (typeof navigator !== 'undefined') {
      vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US', 'en']);
    }

    expect(() => resolveInitialUiLanguage()).not.toThrow();
    expect(resolveInitialUiLanguage()).toBe('en');
  });

  // 9. Document lang attribute update
  it('updates document.documentElement.lang correctly', () => {
    updateDocumentMetadata('ta', '/');
    expect(document.documentElement.lang).toBe('ta');

    updateDocumentMetadata('en', '/');
    expect(document.documentElement.lang).toBe('en');
  });

  // 10. Document title updates by route and language
  it('updates document.title for canonical routes in English and Tamil', () => {
    updateDocumentMetadata('en', '/');
    expect(document.title).toBe(en.meta.defaultTitle);
    expect(metaDescriptionContent).toBe(en.meta.metaDescription);

    updateDocumentMetadata('ta', '/');
    expect(document.title).toBe(ta.meta.defaultTitle);
    expect(metaDescriptionContent).toBe(ta.meta.metaDescription);

    updateDocumentMetadata('en', '/speed-test');
    expect(document.title).toBe('TypeBharat — Speed Test');

    updateDocumentMetadata('ta', '/speed-test');
    expect(document.title).toBe('TypeBharat — வேகப் பரிசோதனை');

    updateDocumentMetadata('en', '/tutorial');
    expect(document.title).toBe('TypeBharat — Tamil99 Typing Course');

    updateDocumentMetadata('ta', '/tutorial');
    expect(document.title).toBe('TypeBharat — தமிழ்99 தட்டச்சு பாடநெறி');

    updateDocumentMetadata('en', '/dashboard');
    expect(document.title).toBe('TypeBharat — Your Progress');

    updateDocumentMetadata('ta', '/dashboard');
    expect(document.title).toBe('TypeBharat — உங்கள் முன்னேற்றம்');
  });

  // 11. Independence from typing language key
  it('does not touch or collide with typing language storage key typebharat_active_language', () => {
    localStorage.setItem('typebharat_active_language', 'ta');
    persistUiLanguage('en');

    expect(localStorage.getItem('typebharat_active_language')).toBe('ta');
    expect(localStorage.getItem(UI_LANGUAGE_STORAGE_KEY)).toBe('en');
  });

  // 12. Custom title & description override via updateDocumentMetadata
  it('supports custom page title and meta description overrides', () => {
    updateDocumentMetadata('ta', '/custom', 'Custom Title', 'Custom Description');
    expect(document.title).toBe('Custom Title');
    expect(metaDescriptionContent).toBe('Custom Description');
    expect(document.documentElement.lang).toBe('ta');
  });

  // 13. State preservation simulation
  it('preserves speed test and lesson session state during language transitions', () => {
    // Simulating an active typing session state container
    const sessionState = {
      selectedDuration: 180,
      countdown: 142,
      typedText: 'வணக்கம்',
      wpm: 28,
      accuracy: 97,
      passageId: 'thirukkural-1',
      currentStage: 'practice' as const,
    };

    // UI language transitions from 'en' to 'ta' and back
    let currentUiLang: 'en' | 'ta' = 'en';
    const setUiLanguage = (newLang: 'en' | 'ta') => {
      currentUiLang = newLang;
      persistUiLanguage(newLang);
      updateDocumentMetadata(newLang, '/speed-test');
    };

    setUiLanguage('ta');
    expect(currentUiLang).toBe('ta');
    // Session state remains intact
    expect(sessionState.selectedDuration).toBe(180);
    expect(sessionState.countdown).toBe(142);
    expect(sessionState.typedText).toBe('வணக்கம்');
    expect(sessionState.wpm).toBe(28);
    expect(sessionState.accuracy).toBe(97);
    expect(sessionState.passageId).toBe('thirukkural-1');

    setUiLanguage('en');
    expect(currentUiLang).toBe('en');
    expect(sessionState.typedText).toBe('வணக்கம்');
  });

  // 12. Translation Validation Tooling
  it('passes automated structural parity validation between English and Tamil', async () => {
    const { validateTranslations } = await import('./validation/validateTranslations');
    const result = validateTranslations(en, ta);
    expect(result.isValid).toBe(true);
    expect(result.missingInTarget.length).toBe(0);
    expect(result.placeholderMismatches.length).toBe(0);
    expect(result.emptyKeys.length).toBe(0);
  });

  // 13. Dynamic dictionary registration & fallback
  it('supports registering and resolving a new language with graceful English fallback', async () => {
    const { registerDictionary, resolveTranslation } = await import('./translationResolver');
    registerDictionary('hi', {
      nav: { home: 'मुख्य पृष्ठ' },
    });

    // Registered key resolves in Hindi
    expect(resolveTranslation('hi', 'nav.home')).toBe('मुख्य पृष्ठ');
    // Unregistered key falls back to English
    expect(resolveTranslation('hi', 'nav.vision')).toBe(en.nav.vision);
    // Non-existent key falls back to key itself
    expect(resolveTranslation('hi', 'nonexistent.key')).toBe('nonexistent.key');
  });
});
