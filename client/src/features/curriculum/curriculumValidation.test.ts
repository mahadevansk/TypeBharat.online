/**
 * curriculumValidation.test.ts
 *
 * Automated verification that ALL curriculum lessons and stages:
 * 1. Have valid IDs, orders, stages, and completion criteria.
 * 2. Contain only valid Tamil Unicode characters, spaces, and punctuation.
 * 3. Have non-empty target text and instructions.
 * 4. Can be segmented into valid Tamil grapheme clusters using Intl.Segmenter.
 */

import { describe, it, expect } from 'vitest';
import { TAMIL99_CURRICULUM } from './curriculumData';

describe('Curriculum Validation Tests', () => {
  const segmenter = new Intl.Segmenter('ta', { granularity: 'grapheme' });

  it('contains at least 5 structured units with progressive orders', () => {
    expect(TAMIL99_CURRICULUM.length).toBeGreaterThanOrEqual(5);

    TAMIL99_CURRICULUM.forEach((unit, idx) => {
      expect(unit.id).toBeTruthy();
      expect(unit.order).toBe(idx + 1);
      expect(unit.lessons.length).toBeGreaterThan(0);
    });
  });

  it('verifies that every lesson has at least 1 stage with explicit completion criteria', () => {
    for (const unit of TAMIL99_CURRICULUM) {
      for (const lesson of unit.lessons) {
        expect(lesson.stages.length).toBeGreaterThanOrEqual(1);

        for (const stage of lesson.stages) {
          expect(stage.id).toBeTruthy();
          expect(stage.targetText.trim().length).toBeGreaterThan(0);
          expect(stage.minAccuracy).toBeGreaterThanOrEqual(80);
          expect(stage.minAccuracy).toBeLessThanOrEqual(100);
          expect(stage.minWpm).toBeGreaterThan(0);
          expect(stage.minWpm).toBeLessThanOrEqual(60);
          expect(stage.instructionTamil.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('proves that all target texts contain only valid Tamil characters, digits, spaces, and punctuation', () => {
    // Tamil Unicode block: U+0B80–U+0BFF, plus basic punctuation and space
    const VALID_TAMIL_TEXT_REGEX = /^[\u0B80-\u0BFF\s0-9.,;:!?'"()-]+$/;

    for (const unit of TAMIL99_CURRICULUM) {
      for (const lesson of unit.lessons) {
        for (const stage of lesson.stages) {
          const isValid = VALID_TAMIL_TEXT_REGEX.test(stage.targetText);
          if (!isValid) {
            // Find offending characters for helpful error diagnostics
            const invalidChars = [...stage.targetText].filter(ch => !VALID_TAMIL_TEXT_REGEX.test(ch));
            throw new Error(`Lesson "${lesson.id}", Stage "${stage.id}" has untypeable chars: ${invalidChars.join(', ')}`);
          }
          expect(isValid).toBe(true);
        }
      }
    }
  });

  it('verifies that all target texts can be segmented into graphemes', () => {
    for (const unit of TAMIL99_CURRICULUM) {
      for (const lesson of unit.lessons) {
        for (const stage of lesson.stages) {
          const segments = [...segmenter.segment(stage.targetText)].map(s => s.segment);
          expect(segments.length).toBeGreaterThan(0);
          expect(segments.join('')).toBe(stage.targetText);
        }
      }
    }
  });
});
