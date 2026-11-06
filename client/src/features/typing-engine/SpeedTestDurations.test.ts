import { describe, it, expect } from 'vitest';
import {
  DURATION_OPTIONS,
  allTamilLiterature,
  selectPassage,
  getNextContinuation,
  getWorksByCategory,
} from '../../languages/tamil/literature';
import {
  splitGraphemes,
  countGraphemes,
  calculateWpm,
  calculateAccuracy,
} from './utils/scriptUtils';

describe('Speed Test Durations & Literary Content Validation', () => {
  it('supports exactly four durations: 1 min, 2 min, 3 min, 5 min', () => {
    const durations = DURATION_OPTIONS.map((d) => d.duration);
    expect(durations).toEqual([60, 120, 180, 300]);
  });

  it('matches required minimum and preferred character targets for each duration', () => {
    const d60 = DURATION_OPTIONS.find((d) => d.duration === 60)!;
    const d120 = DURATION_OPTIONS.find((d) => d.duration === 120)!;
    const d180 = DURATION_OPTIONS.find((d) => d.duration === 180)!;
    const d300 = DURATION_OPTIONS.find((d) => d.duration === 300)!;

    expect(d60.minChars).toBe(250);
    expect(d120.minChars).toBe(500);
    expect(d180.minChars).toBe(750);
    expect(d300.minChars).toBe(1250);
  });

  it('provides sufficient authentic text for all works at every duration', () => {
    for (const work of allTamilLiterature) {
      for (const opt of DURATION_OPTIONS) {
        const passage = work.passages[opt.duration];
        expect(passage, `Passage for ${work.id} at ${opt.duration}s`).toBeDefined();
        expect(
          passage.length,
          `Work ${work.id} at ${opt.duration}s has ${passage.length} chars, expected >= ${opt.minChars}`
        ).toBeGreaterThanOrEqual(opt.minChars);

        // Verify graphemes are not broken
        const graphemes = splitGraphemes(passage);
        expect(graphemes.length).toBeGreaterThan(0);
        expect(countGraphemes(passage)).toBe(graphemes.length);
      }
    }
  });

  it('calculates ISTM WPM and accuracy accurately for multi-minute sessions', () => {
    // ISTM: 5 grapheme clusters = 1 word
    // At 60_000ms (1 min), 200 graphemes = 40 words => 40 WPM
    const sample200 = 'அ'.repeat(200);
    expect(calculateWpm(sample200, 60_000)).toBe(40);

    // At 120_000ms (2 min), 400 graphemes = 80 words => 40 WPM
    const sample400 = 'அ'.repeat(400);
    expect(calculateWpm(sample400, 120_000)).toBe(40);

    // At 180_000ms (3 min), 450 graphemes = 90 words => 30 WPM
    const sample450 = 'அ'.repeat(450);
    expect(calculateWpm(sample450, 180_000)).toBe(30);

    // Accuracy
    const target = 'தமிழ் எங்கள் உயிருக்கு நேர்';
    const typedExact = 'தமிழ் எங்கள் உயிருக்கு நேர்';
    expect(calculateAccuracy(target, typedExact)).toBe(100);

    const typedMistake = 'தமிழ் அங்கள் உயிருக்கு நேர்';
    expect(calculateAccuracy(target, typedMistake)).toBeLessThan(100);
  });

  it('smoothly provides continuations when passages run out before the timer', () => {
    for (const work of allTamilLiterature) {
      expect(work.continuations).toBeDefined();
      expect(work.continuations.length).toBeGreaterThanOrEqual(2);

      // Verify each continuation is non-empty and well-formed
      for (let i = 0; i < work.continuations.length; i++) {
        const cont = getNextContinuation(work, i);
        expect(cont).toBeTruthy();
        expect(splitGraphemes(cont!).length).toBeGreaterThan(5);
      }
    }
  });

  it('selects duration-appropriate content when duration changes', () => {
    const sel60 = selectPassage({ duration: 60 });
    const sel300 = selectPassage({ duration: 300 });

    expect(sel60.duration).toBe(60);
    expect(sel300.duration).toBe(300);
    expect(sel300.targetText.length).toBeGreaterThan(sel60.targetText.length);
  });

  it('guarantees each category has verified works with proper attribution', () => {
    const categories = ['bharathiar', 'gandhi', 'pudhumaipithan', 'literature'] as const;
    for (const cat of categories) {
      const works = getWorksByCategory(cat);
      expect(works.length).toBeGreaterThanOrEqual(3);
      for (const w of works) {
        expect(w.attribution).toBeTruthy();
        expect(w.license).toBeTruthy();
        expect(w.verifiedForRedistribution).toBe(true);
        expect(w.publicationDate).toBeTruthy();
      }
    }
  });
});
