import type { KidProgressRecord } from './types';
import { KIDS_CURRICULUM } from './kidsCurriculum';
import { readWithFallback } from '../../shared/lib/localStorageMigration';

export const KIDS_STORAGE_KEY = 'typebharat_kids_progress';
export const KIDS_STORAGE_KEY_OLD = 'typeindia_kids_progress';

function createDefaultRecord(): KidProgressRecord {
  return {
    completedLessons: [],
    lessonStars: {},
    introducedLetters: [],
  };
}

/**
 * Safely load kids progress from localStorage with legacy fallback.
 */
export function loadKidsProgress(): KidProgressRecord {
  try {
    const raw = readWithFallback(KIDS_STORAGE_KEY, KIDS_STORAGE_KEY_OLD);
    if (!raw) return createDefaultRecord();
    const parsed = JSON.parse(raw);
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      lessonStars: typeof parsed.lessonStars === 'object' && parsed.lessonStars !== null ? parsed.lessonStars : {},
      introducedLetters: Array.isArray(parsed.introducedLetters) ? parsed.introducedLetters : [],
      lastCompletedAt: parsed.lastCompletedAt,
    };
  } catch (err) {
    console.warn('Failed to load kids progress from storage:', err);
    return createDefaultRecord();
  }
}

/**
 * Safely save kids progress to localStorage.
 */
export function saveKidsProgress(record: KidProgressRecord): void {
  try {
    localStorage.setItem(KIDS_STORAGE_KEY, JSON.stringify(record));
  } catch (err) {
    console.warn('Failed to save kids progress to storage:', err);
  }
}

/**
 * Check if a kid lesson is completed.
 */
export function isKidLessonCompleted(lessonId: string): boolean {
  const record = loadKidsProgress();
  return record.completedLessons.includes(lessonId);
}

/**
 * Get stars earned for a kid lesson (0 to 3).
 */
export function getKidLessonStars(lessonId: string): number {
  const record = loadKidsProgress();
  return record.lessonStars[lessonId] ?? (record.completedLessons.includes(lessonId) ? 3 : 0);
}

/**
 * Check if a kid lesson is unlocked.
 * Rule: Lesson 1 is always unlocked. Every subsequent lesson unlocks
 * when the immediately preceding lesson is completed.
 */
export function isKidLessonUnlocked(lessonId: string): boolean {
  const index = KIDS_CURRICULUM.findIndex((l) => l.id === lessonId);
  if (index <= 0) return true; // first lesson is always unlocked

  const prevLesson = KIDS_CURRICULUM[index - 1];
  return isKidLessonCompleted(prevLesson.id);
}

/**
 * Record completion of a kid lesson with stars and introduced letters.
 */
export function completeKidLesson(
  lessonId: string,
  stars: number = 3,
  newLetters: string[] = []
): KidProgressRecord {
  const record = loadKidsProgress();

  if (!record.completedLessons.includes(lessonId)) {
    record.completedLessons.push(lessonId);
  }

  const prevStars = record.lessonStars[lessonId] ?? 0;
  record.lessonStars[lessonId] = Math.max(prevStars, Math.min(3, Math.max(1, stars)));

  const letterSet = new Set(record.introducedLetters);
  for (const letter of newLetters) {
    letterSet.add(letter);
  }
  record.introducedLetters = Array.from(letterSet);
  record.lastCompletedAt = new Date().toISOString();

  saveKidsProgress(record);
  return record;
}

/**
 * Reset all kids progress back to clean initial state.
 */
export function resetKidsProgress(): KidProgressRecord {
  const resetRecord = createDefaultRecord();
  saveKidsProgress(resetRecord);
  try {
    localStorage.removeItem(KIDS_STORAGE_KEY_OLD);
  } catch {
    /* ignore */
  }
  return resetRecord;
}

/**
 * Get all letters introduced to the child across completed lessons.
 */
export function getIntroducedLetters(): string[] {
  return loadKidsProgress().introducedLetters;
}
