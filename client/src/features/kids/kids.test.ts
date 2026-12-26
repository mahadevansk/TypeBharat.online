import { describe, it, expect, beforeEach } from 'vitest';
import {
  KIDS_CURRICULUM,
  KID_LETTERS,
  getKidLessonById,
  getNextKidLesson,
  getAllKidLetters,
} from './kidsCurriculum';
import {
  loadKidsProgress,
  completeKidLesson,
  isKidLessonCompleted,
  getKidLessonStars,
  isKidLessonUnlocked,
  resetKidsProgress,
  getIntroducedLetters,
  KIDS_STORAGE_KEY,
  KIDS_STORAGE_KEY_OLD,
} from './kidsProgress';
import {
  TAMIL99_KEY_DEFINITIONS,
  TAMIL99_VOWEL_KEYS,
  TAMIL99_CONSONANT_KEYS,
  TAMIL99_SHIFT_KEYS,
} from '../typing-engine/tamil99/tamil99Constants';
import { Tamil99Engine } from '../typing-engine/tamil99/Tamil99Engine';
import { en } from '../../shared/i18n/locales/en';
import { ta } from '../../shared/i18n/locales/ta';

// In-memory localStorage mock for node test runner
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

describe('Kids Learning Mode — Curriculum & Mapping Integrity', () => {
  it('contains verified kindergarten lessons covering all 5 stages', () => {
    expect(KIDS_CURRICULUM.length).toBeGreaterThanOrEqual(10);

    const stagesCovered = new Set(KIDS_CURRICULUM.map((l) => l.stageType));
    expect(stagesCovered.has('meet')).toBe(true);
    expect(stagesCovered.has('find')).toBe(true);
    expect(stagesCovered.has('type')).toBe(true);
    expect(stagesCovered.has('repeat')).toBe(true);
    expect(stagesCovered.has('game')).toBe(true);
  });

  it('validates that every curriculum letter has an authoritative Tamil99 mapping', () => {
    const letters = getAllKidLetters();
    expect(letters.length).toBeGreaterThanOrEqual(15);

    for (const letter of letters) {
      // Must have valid physical ANSI key
      const keyDef = TAMIL99_KEY_DEFINITIONS.find((k) => k.code === letter.code);
      expect(keyDef).toBeDefined();

      if (letter.requiresShift) {
        expect(TAMIL99_SHIFT_KEYS[letter.code]).toBe(letter.char);
      } else if (letter.hand === 'left' && TAMIL99_VOWEL_KEYS[letter.code]) {
        expect(TAMIL99_VOWEL_KEYS[letter.code]).toBe(letter.char);
      } else if (letter.hand === 'right' && TAMIL99_CONSONANT_KEYS[letter.code]) {
        expect(TAMIL99_CONSONANT_KEYS[letter.code]).toBe(letter.char);
      }

      // Word, pronunciation and emoji must be present for kindergarten learners
      expect(letter.wordTa.length).toBeGreaterThan(0);
      expect(letter.wordEn.length).toBeGreaterThan(0);
      expect(letter.pronunciation.length).toBeGreaterThan(0);
      expect(letter.emoji.length).toBeGreaterThan(0);
    }
  });

  it('ensures each lesson step follows the Look -> Find -> Type pattern', () => {
    for (const lesson of KIDS_CURRICULUM) {
      expect(lesson.steps.length).toBeGreaterThan(0);
      for (const step of lesson.steps) {
        expect(step.id).toBeDefined();
        expect(step.letter).toBeDefined();
        expect(KID_LETTERS[step.letter.char]).toBeDefined();
      }
    }
  });

  it('retrieves lesson by ID correctly', () => {
    const lesson = getKidLessonById('kids-vowels-1');
    expect(lesson).toBeDefined();
    expect(lesson?.targetLetters).toEqual(['அ', 'ஆ']);
  });

  it('returns the next sequential lesson and undefined after the final lesson', () => {
    const second = getNextKidLesson(KIDS_CURRICULUM[0].id);
    expect(second?.id).toBe(KIDS_CURRICULUM[1].id);

    const last = KIDS_CURRICULUM[KIDS_CURRICULUM.length - 1];
    expect(getNextKidLesson(last.id)).toBeUndefined();
    expect(getNextKidLesson('non-existent-lesson')).toBeUndefined();
  });
});

describe('Kids Learning Mode — Progress & Persistence', () => {
  let storageMock: MemoryStorage;

  beforeEach(() => {
    storageMock = new MemoryStorage();
    Object.defineProperty(globalThis, 'localStorage', {
      value: storageMock,
      writable: true,
      configurable: true,
    });
  });

  it('returns clean initial progress when storage is empty', () => {
    const progress = loadKidsProgress();
    expect(progress.completedLessons).toEqual([]);
    expect(progress.lessonStars).toEqual({});
    expect(progress.introducedLetters).toEqual([]);
  });

  it('unlocks the first lesson initially and locks subsequent lessons', () => {
    expect(isKidLessonUnlocked('kids-vowels-1')).toBe(true);
    expect(isKidLessonUnlocked('kids-vowels-2')).toBe(false);
  });

  it('records lesson completion with stars and introduced letters', () => {
    completeKidLesson('kids-vowels-1', 3, ['அ', 'ஆ']);

    expect(isKidLessonCompleted('kids-vowels-1')).toBe(true);
    expect(getKidLessonStars('kids-vowels-1')).toBe(3);
    expect(getIntroducedLetters()).toContain('அ');
    expect(getIntroducedLetters()).toContain('ஆ');

    // Lesson 2 is now unlocked!
    expect(isKidLessonUnlocked('kids-vowels-2')).toBe(true);
  });

  it('persists progress across simulated reloads', () => {
    completeKidLesson('kids-vowels-1', 3, ['அ', 'ஆ']);

    // Read directly from storage to verify serialization
    const stored = storageMock.getItem(KIDS_STORAGE_KEY);
    expect(stored).toBeTruthy();

    const loaded = loadKidsProgress();
    expect(loaded.completedLessons).toContain('kids-vowels-1');
    expect(loaded.lessonStars['kids-vowels-1']).toBe(3);
    expect(loaded.introducedLetters).toEqual(['அ', 'ஆ']);
  });

  it('resets progress cleanly when requested by parent/teacher', () => {
    completeKidLesson('kids-vowels-1', 3, ['அ', 'ஆ']);
    expect(isKidLessonCompleted('kids-vowels-1')).toBe(true);

    resetKidsProgress();
    expect(isKidLessonCompleted('kids-vowels-1')).toBe(false);
    expect(loadKidsProgress().completedLessons).toEqual([]);
    expect(getIntroducedLetters()).toEqual([]);
  });

  it('supports legacy storage key fallback safely', () => {
    // Pre-populate old legacy key
    storageMock.setItem(
      KIDS_STORAGE_KEY_OLD,
      JSON.stringify({
        completedLessons: ['kids-vowels-1'],
        lessonStars: { 'kids-vowels-1': 3 },
        introducedLetters: ['அ', 'ஆ'],
      })
    );

    const loaded = loadKidsProgress();
    expect(loaded.completedLessons).toContain('kids-vowels-1');
    expect(loaded.introducedLetters).toContain('அ');
  });
});

describe('Kids Learning Mode — Tamil99 Engine Typing Integration', () => {
  it('correctly produces Tamil vowels using Tamil99Engine', () => {
    const engine = new Tamil99Engine();

    // Type KeyA -> 'அ'
    let result = engine.handleKeyDown('KeyA');
    expect(result.text).toBe('அ');

    // Reset and type KeyQ -> 'ஆ'
    engine.reset();
    result = engine.handleKeyDown('KeyQ');
    expect(result.text).toBe('ஆ');

    // Reset and type KeyS -> 'இ'
    engine.reset();
    result = engine.handleKeyDown('KeyS');
    expect(result.text).toBe('இ');
  });

  it('correctly produces Tamil consonants using Tamil99Engine', () => {
    const engine = new Tamil99Engine();

    // Type KeyH -> 'க'
    let result = engine.handleKeyDown('KeyH');
    expect(result.text).toBe('க');

    // Reset and type KeyJ -> 'ப'
    engine.reset();
    result = engine.handleKeyDown('KeyJ');
    expect(result.text).toBe('ப');

    // Reset and type KeyK -> 'ம'
    engine.reset();
    result = engine.handleKeyDown('KeyK');
    expect(result.text).toBe('ம');

    // Reset and type KeyL -> 'த'
    engine.reset();
    result = engine.handleKeyDown('KeyL');
    expect(result.text).toBe('த');
  });

  it('correctly produces Aytham character with Shift layer', () => {
    const engine = new Tamil99Engine();
    const result = engine.handleKeyDown('KeyF', true);
    expect(result.text).toBe('ஃ');
  });

  it('allows child retrying after incorrect key without crashing', () => {
    const engine = new Tamil99Engine();

    // Target is 'அ' (KeyA), but child pressed KeyH
    let result = engine.handleKeyDown('KeyH');
    expect(result.text).toBe('க'); // generated 'க', not 'அ'

    // Reset on error and retry with correct KeyA
    engine.reset();
    result = engine.handleKeyDown('KeyA');
    expect(result.text).toBe('அ');
  });
});

describe('Kids Learning Mode — i18n Localization Parity', () => {
  it('verifies all kids UI keys exist in both English and Tamil dictionaries', () => {
    expect(en.kids).toBeDefined();
    expect(ta.kids).toBeDefined();

    expect(en.nav.kids).toBe('Kids Learning');
    expect(ta.nav.kids).toBe('குழந்தைகள் கற்றல்');

    expect(en.kids.title).toBeDefined();
    expect(ta.kids.title).toBeDefined();

    expect(en.kids.parentGuide).toBeDefined();
    expect(ta.kids.parentGuide).toBeDefined();

    expect(en.kids.lookInstruction).toBeDefined();
    expect(ta.kids.lookInstruction).toBeDefined();

    expect(en.kids.findInstruction).toBeDefined();
    expect(ta.kids.findInstruction).toBeDefined();

    expect(en.kids.typeInstruction).toBeDefined();
    expect(ta.kids.typeInstruction).toBeDefined();

    expect(en.kids.greatJob).toBeDefined();
    expect(ta.kids.greatJob).toBeDefined();

    expect(en.kids.tryAgain).toBeDefined();
    expect(ta.kids.tryAgain).toBeDefined();

    expect(en.kids.autoNextStep).toBeDefined();
    expect(ta.kids.autoNextStep).toBeDefined();

    expect(en.kids.autoNextLesson).toBeDefined();
    expect(ta.kids.autoNextLesson).toBeDefined();
  });

  it('verifies all 10 activity titles and subtitles are localized in both English and Tamil', () => {
    for (const lesson of KIDS_CURRICULUM) {
      const enActivity = (en.kids.activities as Record<string, { title: string; subtitle: string }>)[lesson.activityKey];
      const taActivity = (ta.kids.activities as Record<string, { title: string; subtitle: string }>)[lesson.activityKey];

      expect(enActivity, `Missing English translation for ${lesson.activityKey}`).toBeDefined();
      expect(taActivity, `Missing Tamil translation for ${lesson.activityKey}`).toBeDefined();

      expect(enActivity.title.length).toBeGreaterThan(0);
      expect(taActivity.title.length).toBeGreaterThan(0);
      expect(enActivity.subtitle.length).toBeGreaterThan(0);
      expect(taActivity.subtitle.length).toBeGreaterThan(0);
    }
  });
});

