import type { LiteratureCategory, LiteratureWork, PassageSelectionCriteria, SelectedPassage } from './types';
import { bharathiarWorks } from './bharathiar';
import { gandhiLetterWorks } from './gandhiLetters';
import { pudhumaipithanWorks } from './pudhumaipithan';
import { additionalLiteratureWorks } from './additionalLiterature';
import { splitGraphemes } from '../../../features/typing-engine/utils/scriptUtils';

export * from './types';
export { bharathiarWorks } from './bharathiar';
export { gandhiLetterWorks } from './gandhiLetters';
export { pudhumaipithanWorks } from './pudhumaipithan';
export { additionalLiteratureWorks } from './additionalLiterature';

/** All curated, verified Tamil literature works */
export const allTamilLiterature: LiteratureWork[] = [
  ...bharathiarWorks,
  ...gandhiLetterWorks,
  ...pudhumaipithanWorks,
  ...additionalLiteratureWorks,
];

/** Category definition metadata for UI filters */
export const LITERATURE_CATEGORIES: { id: LiteratureCategory; label: string; count: number }[] = [
  { id: 'all', label: 'அனைத்துப் படைப்புகளும் (All Literature)', count: allTamilLiterature.length },
  { id: 'bharathiar', label: 'பாரதியார் கவிதைகள் (Bharathiar)', count: bharathiarWorks.length },
  { id: 'gandhi', label: 'காந்தியடிகளின் கடிதங்கள் (Gandhi Letters)', count: gandhiLetterWorks.length },
  { id: 'pudhumaipithan', label: 'புதுமைப்பித்தன் சிறுகதைகள் (Pudhumaipithan)', count: pudhumaipithanWorks.length },
  { id: 'literature', label: 'பிற தமிழ் இலக்கியங்கள் (Classical & Modern)', count: additionalLiteratureWorks.length },
];

/** Get all available works */
export function getAllWorks(): LiteratureWork[] {
  return allTamilLiterature;
}

/** Get a single work by id */
export function getWorkById(id: string): LiteratureWork | undefined {
  return allTamilLiterature.find((w) => w.id === id);
}

/** Get works belonging to a category */
export function getWorksByCategory(category: LiteratureCategory): LiteratureWork[] {
  if (category === 'all') return allTamilLiterature;
  return allTamilLiterature.filter((w) => w.category === category);
}

/**
 * Intelligent passage selector respecting:
 * 1. Selected duration (60, 120, 180, 300 seconds)
 * 2. Category & author filters
 * 3. Specific work selection
 * 4. Repetition avoidance: avoids selecting the immediately preceding work
 * 5. Consecutive author avoidance: prefers alternative author when available
 */
export function selectPassage(criteria: PassageSelectionCriteria): SelectedPassage {
  const { category = 'all', author, workId, duration = 60, lastWorkId, lastAuthor } = criteria;

  // If a specific work is requested, use it
  if (workId && workId !== 'random') {
    const specific = getWorkById(workId);
    if (specific) {
      const targetText = specific.passages[duration] || specific.passages[60] || specific.text;
      return {
        work: specific,
        targetText,
        duration,
        characterCount: targetText.length,
        graphemeCount: splitGraphemes(targetText).length,
      };
    }
  }

  // Filter candidates
  let pool = category === 'all' ? allTamilLiterature : getWorksByCategory(category);

  if (author && author !== 'all') {
    const byAuthor = pool.filter((w) => w.author === author || w.authorTamil === author);
    if (byAuthor.length > 0) pool = byAuthor;
  }

  if (pool.length === 0) {
    pool = allTamilLiterature;
  }

  // Avoid repeating the immediately previous work if alternatives exist
  let filtered = pool;
  if (lastWorkId && filtered.length > 1) {
    const withoutLast = filtered.filter((w) => w.id !== lastWorkId);
    if (withoutLast.length > 0) filtered = withoutLast;
  }

  // Avoid choosing the same author consecutively if alternatives exist
  if (lastAuthor && filtered.length > 1) {
    const withoutSameAuthor = filtered.filter(
      (w) => w.author !== lastAuthor && w.authorTamil !== lastAuthor
    );
    if (withoutSameAuthor.length > 0) filtered = withoutSameAuthor;
  }

  // Random pick from eligible filtered pool
  const chosenIndex = Math.floor(Math.random() * filtered.length);
  const chosenWork = filtered[chosenIndex] || pool[0];

  const targetText = chosenWork.passages[duration] || chosenWork.passages[60] || chosenWork.text;

  return {
    work: chosenWork,
    targetText,
    duration,
    characterCount: targetText.length,
    graphemeCount: splitGraphemes(targetText).length,
  };
}

/**
 * Retrieve continuation text when a fast typist completes the targetText before timer expires.
 */
export function getNextContinuation(work: LiteratureWork, continuationIndex: number): string | null {
  if (work.continuations && work.continuations.length > 0) {
    const idx = continuationIndex % work.continuations.length;
    return work.continuations[idx];
  }
  return null;
}
