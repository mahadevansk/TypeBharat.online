import { describe, it, expect, beforeEach } from 'vitest';
import {
  INDIAN_LANGUAGES_CATALOG,
  getAllCatalogLanguages,
  getCatalogLanguage,
  isLanguageFullySupported,
} from '@languages/catalog';
import { en } from '@shared/i18n/locales/en';
import { ta } from '@shared/i18n/locales/ta';
import { UI_LANGUAGE_STORAGE_KEY } from '@shared/i18n/utils';
import { InputEngine } from '@features/typing-engine/engine/InputEngine';
import { tamil99Layout } from '@languages/tamil/tamilKeyboard';
import { hindiInscriptLayout } from '@languages/hindi/inscript.layout';
import { kannadaKgpLayout } from '@languages/kannada/kgp.layout';

// Mock storage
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

function makeKeyEvent(key: string, code: string, shift = false) {
  return {
    key,
    code,
    shiftKey: shift,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    preventDefault: () => {},
  } as unknown as KeyboardEvent;
}

describe('Language Selector Experience & Multi-Language Support', () => {
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
    Object.defineProperty(globalThis, 'localStorage', {
      value: storage,
      writable: true,
      configurable: true,
    });
  });

  describe('Data-Driven Indian Languages Catalog', () => {
    it('contains all major Indian languages', () => {
      const catalog = getAllCatalogLanguages();
      expect(catalog).toBe(INDIAN_LANGUAGES_CATALOG);
      expect(catalog.length).toBeGreaterThanOrEqual(10);

      const codes = catalog.map((l) => l.code);
      expect(codes).toContain('ta'); // Tamil
      expect(codes).toContain('hi'); // Hindi
      expect(codes).toContain('kn'); // Kannada
      expect(codes).toContain('te'); // Telugu
      expect(codes).toContain('ml'); // Malayalam
      expect(codes).toContain('mr'); // Marathi
      expect(codes).toContain('bn'); // Bengali
      expect(codes).toContain('gu'); // Gujarati
      expect(codes).toContain('pa'); // Punjabi
      expect(codes).toContain('or'); // Odia
    });

    it('identifies Tamil as the currently fully supported typing language', () => {
      const tamil = getCatalogLanguage('ta');
      expect(tamil).toBeDefined();
      expect(tamil?.status).toBe('supported');
      expect(tamil?.nativeName).toBe('தமிழ்');
      expect(tamil?.keyboardLayoutName).toBe('Tamil 99');
      expect(isLanguageFullySupported('ta')).toBe(true);
    });

    it('marks Hindi, Kannada, and other languages as coming_soon', () => {
      const hindi = getCatalogLanguage('hi');
      expect(hindi).toBeDefined();
      expect(hindi?.status).toBe('coming_soon');
      expect(isLanguageFullySupported('hi')).toBe(false);

      const kannada = getCatalogLanguage('kn');
      expect(kannada).toBeDefined();
      expect(kannada?.status).toBe('coming_soon');
      expect(isLanguageFullySupported('kn')).toBe(false);

      const telugu = getCatalogLanguage('te');
      expect(telugu).toBeDefined();
      expect(telugu?.status).toBe('coming_soon');
      expect(isLanguageFullySupported('te')).toBe(false);
    });

    it('provides valid script glyphs for visual badge rendering', () => {
      const catalog = getAllCatalogLanguages();
      for (const lang of catalog) {
        expect(lang.scriptGlyph).toBeTruthy();
        expect(lang.name).toBeTruthy();
        expect(lang.nativeName).toBeTruthy();
      }
    });
  });

  describe('Independent Language Selection State', () => {
    const TYPING_STORAGE_KEY = 'typebharat_active_language';

    it('keeps typing language and website interface language independent in storage', () => {
      // User sets UI language to Tamil
      storage.setItem(UI_LANGUAGE_STORAGE_KEY, 'ta');
      expect(storage.getItem(UI_LANGUAGE_STORAGE_KEY)).toBe('ta');
      expect(storage.getItem(TYPING_STORAGE_KEY)).toBeNull();

      // User sets typing language
      storage.setItem(TYPING_STORAGE_KEY, 'ta');
      expect(storage.getItem(TYPING_STORAGE_KEY)).toBe('ta');

      // Changing UI language to English does not affect typing language
      storage.setItem(UI_LANGUAGE_STORAGE_KEY, 'en');
      expect(storage.getItem(UI_LANGUAGE_STORAGE_KEY)).toBe('en');
      expect(storage.getItem(TYPING_STORAGE_KEY)).toBe('ta');
    });
  });

  describe('InputEngine Multi-Language Typing Support', () => {
    it('composes Tamil99 keystrokes using Tamil99Engine', () => {
      const engine = new InputEngine(tamil99Layout);
      let typedResult = '';
      engine.onTextChange = (text) => {
        typedResult = text;
      };

      // Type 'h' -> Tamil consonant 'க' (KeyH)
      engine.handleKeyDown(makeKeyEvent('h', 'KeyH'));
      expect(typedResult).toBe('க');

      // Type 's' -> Tamil vowel 'இ' (KeyS) -> should compose to 'கி' (ki)
      engine.handleKeyDown(makeKeyEvent('s', 'KeyS'));
      expect(typedResult).toBe('கி');
      expect(engine.physicalKeystrokes).toBe(2);
    });

    it('supports Hindi InScript layout mapping through standard physical keyboard', () => {
      const engine = new InputEngine(hindiInscriptLayout);
      let typedResult = '';
      engine.onTextChange = (text) => {
        typedResult = text;
      };

      // In Hindi InScript: 'h' -> 'प', 'j' -> 'र'
      engine.handleKeyDown(makeKeyEvent('h', 'KeyH'));
      expect(typedResult).toBe('प');

      engine.handleKeyDown(makeKeyEvent('j', 'KeyJ'));
      expect(typedResult).toBe('पर');
      expect(engine.physicalKeystrokes).toBe(2);

      // Backspace removes one grapheme
      engine.handleKeyDown(makeKeyEvent('Backspace', 'Backspace'));
      expect(typedResult).toBe('प');
      expect(engine.physicalKeystrokes).toBe(3);
    });

    it('supports Kannada KGP layout mapping through standard physical keyboard', () => {
      const engine = new InputEngine(kannadaKgpLayout);
      let typedResult = '';
      engine.onTextChange = (text) => {
        typedResult = text;
      };

      // In Kannada KGP: 'h' -> 'ಪ', 'j' -> 'ರ'
      engine.handleKeyDown(makeKeyEvent('h', 'KeyH'));
      expect(typedResult).toBe('ಪ');

      engine.handleKeyDown(makeKeyEvent('j', 'KeyJ'));
      expect(typedResult).toBe('ಪರ');

      // Space adds a space
      engine.handleKeyDown(makeKeyEvent(' ', 'Space'));
      expect(typedResult).toBe('ಪರ ');
    });

    it('resets generic engine state cleanly', () => {
      const engine = new InputEngine(hindiInscriptLayout);
      engine.handleKeyDown(makeKeyEvent('h', 'KeyH'));
      expect(engine.text).toBe('प');
      expect(engine.physicalKeystrokes).toBe(1);

      engine.reset();
      expect(engine.text).toBe('');
      expect(engine.physicalKeystrokes).toBe(0);
    });
  });

  describe('Translation Parity for Language Selectors', () => {
    it('has complete translation parity for typingLanguage keys', () => {
      const enKeys = Object.keys(en.typingLanguage).sort();
      const taKeys = Object.keys(ta.typingLanguage).sort();
      expect(enKeys).toEqual(taKeys);

      expect(en.typingLanguage.popoverTitle).toBe('Which language will you type in?');
      expect(ta.typingLanguage.popoverTitle).toBe('எந்த மொழியில் தட்டச்சு செய்வீர்கள்?');
    });

    it('has complete translation parity for siteLanguage keys', () => {
      const enKeys = Object.keys(en.siteLanguage).sort();
      const taKeys = Object.keys(ta.siteLanguage).sort();
      expect(enKeys).toEqual(taKeys);

      expect(en.siteLanguage.english).toBe('English');
      expect(ta.siteLanguage.tamil).toBe('தமிழ்');
    });
  });
});
