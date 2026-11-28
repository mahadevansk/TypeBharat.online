/**
 * curriculumValidation.test.ts
 *
 * Automated verification that ALL curriculum lessons and stages:
 * 1. Have valid IDs, orders, stages, and completion criteria.
 * 2. Contain only valid Tamil Unicode characters, digits, spaces, and punctuation.
 * 3. Can be segmented into valid Tamil grapheme clusters using Intl.Segmenter.
 * 4. Every stage's targetText is 100% producible by the actual Tamil99Engine
 *    using ONLY the lesson's allowed physical keys (previously + newly + supporting).
 */

import { describe, it, expect } from 'vitest';
import { TAMIL99_CURRICULUM, getLessonAllowedKeys } from './curriculumData';
import { encodeTamil99Text, getKeyDifficulty } from './curriculumEngine';
import { TAMIL99_PHYSICAL_KEY_MAP } from '../typing-engine/tamil99/fingerMapping';

describe('Curriculum Validation Tests', () => {
  const segmenter = new Intl.Segmenter('ta', { granularity: 'grapheme' });

  it('contains 6 structured sections with progressive orders and 5-round lessons', () => {
    expect(TAMIL99_CURRICULUM.length).toBe(6);

    TAMIL99_CURRICULUM.forEach((unit, idx) => {
      expect(unit.id).toBeTruthy();
      expect(unit.order).toBe(idx + 1);
      expect(unit.lessons.length).toBeGreaterThan(0);
      for (const lesson of unit.lessons) {
        expect(lesson.stages.length).toBeGreaterThanOrEqual(5);
      }
    });
  });

  it('verifies that every lesson has explicit completion criteria and finger/key metadata', () => {
    for (const unit of TAMIL99_CURRICULUM) {
      for (const lesson of unit.lessons) {
        expect(lesson.fingerGroups.length).toBeGreaterThan(0);
        expect(lesson.difficulty).toBeGreaterThanOrEqual(1);
        expect(lesson.difficulty).toBeLessThanOrEqual(4);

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
    const VALID_TAMIL_TEXT_REGEX = /^[\u0B80-\u0BFF\s0-9.,;:!?'"()-]+$/;

    for (const unit of TAMIL99_CURRICULUM) {
      for (const lesson of unit.lessons) {
        for (const stage of lesson.stages) {
          const isValid = VALID_TAMIL_TEXT_REGEX.test(stage.targetText);
          if (!isValid) {
            const invalidChars = [...stage.targetText].filter((ch) => !VALID_TAMIL_TEXT_REGEX.test(ch));
            throw new Error(`Lesson "${lesson.id}", Stage "${stage.id}" has untypeable chars: ${invalidChars.join(', ')}`);
          }
          expect(isValid).toBe(true);
        }
      }
    }
  });

  it('verifies that every stage targetText is 100% producible by Tamil99Engine using only lesson allowedKeys', () => {
    for (const unit of TAMIL99_CURRICULUM) {
      for (const lesson of unit.lessons) {
        const allowedKeys = getLessonAllowedKeys(lesson);
        for (const stage of lesson.stages) {
          const result = encodeTamil99Text(stage.targetText, allowedKeys);
          if (!result.valid) {
            throw new Error(
              `Lesson "${lesson.id}" Stage "${stage.id}" failed Tamil99Engine validation: ${result.reason}`
            );
          }
          expect(result.valid).toBe(true);
          expect(result.keystrokes.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('verifies that all target texts can be segmented into graphemes', () => {
    for (const unit of TAMIL99_CURRICULUM) {
      for (const lesson of unit.lessons) {
        for (const stage of lesson.stages) {
          const segments = [...segmenter.segment(stage.targetText)].map((s) => s.segment);
          expect(segments.length).toBeGreaterThan(0);
          expect(segments.join('')).toBe(stage.targetText);
        }
      }
    }
  });

  it('verifies physical key difficulty & finger metadata for Tamil99 keys', () => {
    const res = encodeTamil99Text('அஅ ஆஆ அம்மா மாமா ஆமா அம்மா', ['KeyA', 'KeyK', 'KeyF', 'KeyQ', 'Space']);
    if (!res.valid) console.log('DEBUG RES REASON:', res.reason);
    expect(res.valid).toBe(true);
    expect(TAMIL99_PHYSICAL_KEY_MAP.KeyF.hand).toBe('left');
    expect(TAMIL99_PHYSICAL_KEY_MAP.KeyF.finger).toBe('left-index');
    expect(getKeyDifficulty('KeyF')).toBe(1);
    expect(getKeyDifficulty('KeyQ')).toBe(3);
    expect(getKeyDifficulty('KeyQ', true)).toBe(4);
  });
});
