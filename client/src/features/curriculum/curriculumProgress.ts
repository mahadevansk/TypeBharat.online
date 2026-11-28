/**
 * curriculumProgress.ts
 *
 * Manages user progression, unlock states, stars, attempts, keys mastered,
 * and finger-group proficiency across the 6-section Tamil99 curriculum.
 * Backed by localStorage with seamless Supabase session integration.
 */

import { TAMIL99_CURRICULUM, type CurriculumStage } from './curriculumData';
import type { FingerId, PhysicalKeyCode } from '../typing-engine/tamil99/tamil99Constants';
import { readWithFallback } from '../../shared/lib/localStorageMigration';

export interface StageProgress {
  stageId: string;
  completed: boolean;
  stars: number; // 0 to 3
  bestWpm: number;
  bestAccuracy: number;
  attempts?: number;
  lastAttemptAt?: string;
  completedAt?: string;
}

export interface FingerProficiency {
  completedExercises: number;
  totalExercises: number;
  avgAccuracy: number;
  avgWpm: number;
  proficiencyPercent: number;
}

export interface MasterySummary {
  lessonsCompleted: number;
  totalLessons: number;
  exercisesCompleted: number;
  totalExercises: number;
  totalAttempts: number;
  averageAccuracy: number;
  averageWpm: number;
  keysMastered: PhysicalKeyCode[];
  fingerProficiency: Record<FingerId, FingerProficiency>;
}

const STORAGE_KEY = 'typebharat_tamil99_progress';
const STORAGE_KEY_OLD = 'typeindia_tamil99_progress';

function loadRawProgress(): Record<string, StageProgress> {
  try {
    const raw = readWithFallback(STORAGE_KEY, STORAGE_KEY_OLD);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveRawProgress(data: Record<string, StageProgress>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('Failed to save curriculum progress to localStorage', err);
  }
}

/**
 * Calculates star rating based on completion criteria and student performance:
 * - 0 stars: Did not meet minimum requirements
 * - 1 star: Met minimum requirements (minAccuracy & minWpm)
 * - 2 stars: Accuracy >= 95% and WPM >= 1.25 * minWpm
 * - 3 stars: Accuracy >= 98% and WPM >= 1.5 * minWpm
 */
export function calculateStars(stage: CurriculumStage, wpm: number, accuracy: number): number {
  if (wpm < stage.minWpm || accuracy < stage.minAccuracy) {
    return 0;
  }
  if (accuracy >= 98 && wpm >= Math.round(stage.minWpm * 1.5)) {
    return 3;
  }
  if (accuracy >= 95 && wpm >= Math.round(stage.minWpm * 1.25)) {
    return 2;
  }
  return 1;
}

/**
 * Checks whether a stage is unlocked.
 * Rule: The very first stage of Unit 1 Lesson 1 is always unlocked.
 * Every subsequent stage is unlocked if the immediately preceding stage has been completed with >= 1 star.
 */
export function isStageUnlocked(stageId: string): boolean {
  const allStages: CurriculumStage[] = [];
  for (const unit of TAMIL99_CURRICULUM) {
    for (const lesson of unit.lessons) {
      for (const stg of lesson.stages) {
        allStages.push(stg);
      }
    }
  }

  const index = allStages.findIndex((s) => s.id === stageId);
  if (index <= 0) return true;

  const prevStage = allStages[index - 1];
  const progress = loadRawProgress();
  return Boolean(progress[prevStage.id]?.completed && (progress[prevStage.id]?.stars ?? 0) > 0);
}

/**
 * Record an attempt (pass or fail) and unlock/update mastery if passed.
 */
export function recordStageCompletion(
  stage: CurriculumStage,
  wpm: number,
  accuracy: number
): { passed: boolean; stars: number } {
  const stars = calculateStars(stage, wpm, accuracy);
  const passed = stars > 0;
  const progress = loadRawProgress();
  const existing = progress[stage.id];
  const now = new Date().toISOString();

  progress[stage.id] = {
    stageId: stage.id,
    completed: passed || Boolean(existing?.completed),
    stars: Math.max(stars, existing?.stars ?? 0),
    bestWpm: passed ? Math.max(wpm, existing?.bestWpm ?? 0) : (existing?.bestWpm ?? 0),
    bestAccuracy: passed ? Math.max(accuracy, existing?.bestAccuracy ?? 0) : (existing?.bestAccuracy ?? 0),
    attempts: (existing?.attempts ?? 0) + 1,
    lastAttemptAt: now,
    completedAt: passed ? now : existing?.completedAt,
  };

  saveRawProgress(progress);
  return { passed, stars };
}

/**
 * Retrieve progress for a single stage.
 */
export function getStageProgress(stageId: string): StageProgress | undefined {
  const progress = loadRawProgress();
  return progress[stageId];
}

/**
 * Retrieve summary progress for a lesson.
 */
export function getLessonProgress(lessonId: string): {
  totalStages: number;
  completedStages: number;
  earnedStars: number;
  maxStars: number;
  isUnlocked: boolean;
  bestWpm: number;
  bestAccuracy: number;
  attempts: number;
} {
  const progress = loadRawProgress();
  for (const unit of TAMIL99_CURRICULUM) {
    const lesson = unit.lessons.find((l) => l.id === lessonId);
    if (lesson) {
      const totalStages = lesson.stages.length;
      let completedStages = 0;
      let earnedStars = 0;
      let bestWpm = 0;
      let bestAccuracy = 0;
      let attempts = 0;

      for (const stg of lesson.stages) {
        const p = progress[stg.id];
        if (p?.completed) completedStages++;
        earnedStars += p?.stars ?? 0;
        bestWpm = Math.max(bestWpm, p?.bestWpm ?? 0);
        bestAccuracy = Math.max(bestAccuracy, p?.bestAccuracy ?? 0);
        attempts += p?.attempts ?? 0;
      }
      const firstStageId = lesson.stages[0]?.id;
      const isUnlocked = firstStageId ? isStageUnlocked(firstStageId) : false;

      return {
        totalStages,
        completedStages,
        earnedStars,
        maxStars: totalStages * 3,
        isUnlocked,
        bestWpm,
        bestAccuracy,
        attempts,
      };
    }
  }

  return {
    totalStages: 0,
    completedStages: 0,
    earnedStars: 0,
    maxStars: 0,
    isUnlocked: false,
    bestWpm: 0,
    bestAccuracy: 0,
    attempts: 0,
  };
}

/**
 * Retrieve summary progress for an entire unit.
 */
export function getUnitProgress(unitId: string): {
  totalLessons: number;
  completedLessons: number;
  percentage: number;
} {
  const unit = TAMIL99_CURRICULUM.find((u) => u.id === unitId);
  if (!unit) return { totalLessons: 0, completedLessons: 0, percentage: 0 };

  let completedLessons = 0;
  for (const lesson of unit.lessons) {
    const lp = getLessonProgress(lesson.id);
    if (lp.completedStages === lp.totalStages && lp.totalStages > 0) {
      completedLessons++;
    }
  }

  const percentage = unit.lessons.length > 0 ? Math.round((completedLessons / unit.lessons.length) * 100) : 0;
  return {
    totalLessons: unit.lessons.length,
    completedLessons,
    percentage,
  };
}

const ALL_FINGERS: FingerId[] = [
  'left-pinky',
  'left-ring',
  'left-middle',
  'left-index',
  'thumb',
  'right-index',
  'right-middle',
  'right-ring',
  'right-pinky',
];

/**
 * Computes overall learner mastery: lessons, exercises, keys mastered, and finger-group proficiency.
 */
export function getMasterySummary(): MasterySummary {
  const progress = loadRawProgress();
  let lessonsCompleted = 0;
  let totalLessons = 0;
  let exercisesCompleted = 0;
  let totalExercises = 0;
  let totalAttempts = 0;
  let accSum = 0;
  let wpmSum = 0;

  const masteredKeySet = new Set<PhysicalKeyCode>();
  const fingerBuckets: Record<
    FingerId,
    { completed: number; total: number; accSum: number; wpmSum: number }
  > = {} as Record<FingerId, { completed: number; total: number; accSum: number; wpmSum: number }>;

  for (const f of ALL_FINGERS) {
    fingerBuckets[f] = { completed: 0, total: 0, accSum: 0, wpmSum: 0 };
  }

  for (const unit of TAMIL99_CURRICULUM) {
    for (const lesson of unit.lessons) {
      totalLessons++;
      let lessonStagesDone = 0;

      for (const stg of lesson.stages) {
        totalExercises++;
        const p = progress[stg.id];
        totalAttempts += p?.attempts ?? 0;

        for (const f of lesson.fingerGroups) {
          fingerBuckets[f].total++;
        }

        if (p?.completed) {
          exercisesCompleted++;
          lessonStagesDone++;
          accSum += p.bestAccuracy;
          wpmSum += p.bestWpm;
          for (const f of lesson.fingerGroups) {
            fingerBuckets[f].completed++;
            fingerBuckets[f].accSum += p.bestAccuracy;
            fingerBuckets[f].wpmSum += p.bestWpm;
          }
        }
      }

      if (lessonStagesDone === lesson.stages.length && lesson.stages.length > 0) {
        lessonsCompleted++;
        for (const k of lesson.newlyIntroducedKeys) {
          masteredKeySet.add(k);
        }
      }
    }
  }

  const fingerProficiency = {} as Record<FingerId, FingerProficiency>;
  for (const f of ALL_FINGERS) {
    const b = fingerBuckets[f];
    fingerProficiency[f] = {
      completedExercises: b.completed,
      totalExercises: b.total,
      avgAccuracy: b.completed > 0 ? Math.round(b.accSum / b.completed) : 0,
      avgWpm: b.completed > 0 ? Math.round(b.wpmSum / b.completed) : 0,
      proficiencyPercent: b.total > 0 ? Math.round((b.completed / b.total) * 100) : 0,
    };
  }

  return {
    lessonsCompleted,
    totalLessons,
    exercisesCompleted,
    totalExercises,
    totalAttempts,
    averageAccuracy: exercisesCompleted > 0 ? Math.round(accSum / exercisesCompleted) : 0,
    averageWpm: exercisesCompleted > 0 ? Math.round(wpmSum / exercisesCompleted) : 0,
    keysMastered: Array.from(masteredKeySet),
    fingerProficiency,
  };
}
