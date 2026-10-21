import { describe, it, expect } from 'vitest';
import {
  TAMIL99_PHYSICAL_KEY_MAP,
  getPhysicalKeyMapping,
  normalizePhysicalCode,
  resolveGesturesForKeystroke,
} from './fingerMapping';
import { getNextTamil99Keystroke } from './tamil99KeyGuide';

describe('Tamil99 Physical Key to Finger Mapping', () => {
  it('correctly maps standard home-row physical keys to correct fingers and hands', () => {
    // Left hand home row
    expect(TAMIL99_PHYSICAL_KEY_MAP['KeyA']).toMatchObject({
      finger: 'left-pinky',
      hand: 'left',
      gestureId: 'hand-a',
      tamilBase: 'அ',
    });
    expect(TAMIL99_PHYSICAL_KEY_MAP['KeyS']).toMatchObject({
      finger: 'left-ring',
      hand: 'left',
      gestureId: 'hand-s',
      tamilBase: 'இ',
    });
    expect(TAMIL99_PHYSICAL_KEY_MAP['KeyD']).toMatchObject({
      finger: 'left-middle',
      hand: 'left',
      gestureId: 'hand-d',
      tamilBase: 'உ',
    });
    expect(TAMIL99_PHYSICAL_KEY_MAP['KeyF']).toMatchObject({
      finger: 'left-index',
      hand: 'left',
      gestureId: 'hand-f',
      tamilBase: '்',
      tamilShift: 'ஃ',
    });
    expect(TAMIL99_PHYSICAL_KEY_MAP['KeyG']).toMatchObject({
      finger: 'left-index',
      hand: 'left',
      gestureId: 'hand-g',
      tamilBase: 'எ',
    });

    // Right hand home row
    expect(TAMIL99_PHYSICAL_KEY_MAP['KeyH']).toMatchObject({
      finger: 'right-index',
      hand: 'right',
      gestureId: 'hand-h',
      tamilBase: 'க',
    });
    expect(TAMIL99_PHYSICAL_KEY_MAP['KeyJ']).toMatchObject({
      finger: 'right-index',
      hand: 'right',
      gestureId: 'hand-j',
      tamilBase: 'ப',
    });
    expect(TAMIL99_PHYSICAL_KEY_MAP['KeyK']).toMatchObject({
      finger: 'right-middle',
      hand: 'right',
      gestureId: 'hand-k',
      tamilBase: 'ம',
    });
    expect(TAMIL99_PHYSICAL_KEY_MAP['KeyL']).toMatchObject({
      finger: 'right-ring',
      hand: 'right',
      gestureId: 'hand-l',
      tamilBase: 'த',
    });
    expect(TAMIL99_PHYSICAL_KEY_MAP['Semicolon']).toMatchObject({
      finger: 'right-pinky',
      hand: 'right',
      gestureId: 'hand-semicolon',
      tamilBase: 'ந',
    });
  });

  it('correctly maps Space bar to thumb and gesture hand-space', () => {
    const spaceMap = TAMIL99_PHYSICAL_KEY_MAP['Space'];
    expect(spaceMap).toBeDefined();
    expect(spaceMap.finger).toBe('thumb');
    expect(spaceMap.gestureId).toBe('hand-space');
  });

  it('correctly maps number row and punctuation keys', () => {
    expect(TAMIL99_PHYSICAL_KEY_MAP['Digit1'].finger).toBe('left-pinky');
    expect(TAMIL99_PHYSICAL_KEY_MAP['Digit2'].finger).toBe('left-ring');
    expect(TAMIL99_PHYSICAL_KEY_MAP['Digit3'].finger).toBe('left-middle');
    expect(TAMIL99_PHYSICAL_KEY_MAP['Digit4'].finger).toBe('left-index');
    expect(TAMIL99_PHYSICAL_KEY_MAP['Digit5'].finger).toBe('left-index');
    expect(TAMIL99_PHYSICAL_KEY_MAP['Digit6'].finger).toBe('right-index');
    expect(TAMIL99_PHYSICAL_KEY_MAP['Digit7'].finger).toBe('right-index');
    expect(TAMIL99_PHYSICAL_KEY_MAP['Digit8'].finger).toBe('right-middle');
    expect(TAMIL99_PHYSICAL_KEY_MAP['Digit9'].finger).toBe('right-ring');
    expect(TAMIL99_PHYSICAL_KEY_MAP['Digit0'].finger).toBe('right-pinky');

    expect(TAMIL99_PHYSICAL_KEY_MAP['BracketLeft'].finger).toBe('right-pinky');
    expect(TAMIL99_PHYSICAL_KEY_MAP['BracketRight'].finger).toBe('right-pinky');
    expect(TAMIL99_PHYSICAL_KEY_MAP['Backslash'].finger).toBe('right-pinky');
    expect(TAMIL99_PHYSICAL_KEY_MAP['Slash'].finger).toBe('right-pinky');
  });

  it('normalizes key inputs from physical key codes, character names, or Tamil base characters', () => {
    expect(normalizePhysicalCode('KeyA')).toBe('KeyA');
    expect(normalizePhysicalCode('keya')).toBe('KeyA');
    expect(normalizePhysicalCode('a')).toBe('KeyA');
    expect(normalizePhysicalCode('அ')).toBe('KeyA');
    expect(normalizePhysicalCode('க')).toBe('KeyH');
    expect(normalizePhysicalCode('h')).toBe('KeyH');
    expect(normalizePhysicalCode(' ')).toBe('Space');
    expect(normalizePhysicalCode('space')).toBe('Space');
  });

  it('getPhysicalKeyMapping resolves mapping for both physical code and Tamil glyph', () => {
    const fromCode = getPhysicalKeyMapping('KeyH');
    const fromGlyph = getPhysicalKeyMapping('க');
    expect(fromCode).toBeDefined();
    expect(fromGlyph).toBeDefined();
    expect(fromCode?.code).toBe('KeyH');
    expect(fromGlyph?.code).toBe('KeyH');
    expect(fromGlyph?.finger).toBe('right-index');
  });

  it('resolves dual-hand gesture coordination for standard unshifted keys', () => {
    // Left-hand key: left hand acts, right hand remains neutral
    const leftRes = resolveGesturesForKeystroke('KeyA', false);
    expect(leftRes.leftGesture).toBe('hand-a');
    expect(leftRes.rightGesture).toBe('hand-neutral-right');
    expect(leftRes.activeFinger).toBe('left-pinky');
    expect(leftRes.requiresShift).toBe(false);

    // Right-hand key: right hand acts, left hand remains neutral
    const rightRes = resolveGesturesForKeystroke('KeyH', false);
    expect(rightRes.leftGesture).toBe('hand-neutral-left');
    expect(rightRes.rightGesture).toBe('hand-h');
    expect(rightRes.activeFinger).toBe('right-index');
    expect(rightRes.requiresShift).toBe(false);
  });

  it('resolves dual-hand coordination for Shifted keys following touch-typing cross-hand rules', () => {
    // Left-hand shifted key (KeyQ -> ஸ) must use Right Shift (right pinky)
    const leftShiftRes = resolveGesturesForKeystroke('KeyQ', true);
    expect(leftShiftRes.leftGesture).toBe('hand-q');
    expect(leftShiftRes.rightGesture).toBe('hand-shift-right');
    expect(leftShiftRes.activeFinger).toBe('left-pinky');
    expect(leftShiftRes.requiresShift).toBe(true);
    expect(leftShiftRes.shiftCode).toBe('ShiftRight');

    // Left-hand shifted Aytham key (KeyF -> ஃ) must use Right Shift (right pinky)
    const fShiftRes = resolveGesturesForKeystroke('KeyF', true);
    expect(fShiftRes.leftGesture).toBe('hand-f');
    expect(fShiftRes.rightGesture).toBe('hand-shift-right');
    expect(fShiftRes.activeFinger).toBe('left-index');
    expect(fShiftRes.shiftCode).toBe('ShiftRight');

    // Right-hand shifted key (KeyY -> ஸ்ரீ) must use Left Shift (left pinky)
    const rightShiftRes = resolveGesturesForKeystroke('KeyY', true);
    expect(rightShiftRes.leftGesture).toBe('hand-shift-left');
    expect(rightShiftRes.rightGesture).toBe('hand-y');
    expect(rightShiftRes.activeFinger).toBe('right-index');
    expect(rightShiftRes.requiresShift).toBe(true);
    expect(rightShiftRes.shiftCode).toBe('ShiftLeft');
  });

  it('accurately drives step-by-step guidance for multi-key Tamil character composition', () => {
    // Composing 'கி' requires two steps in order:
    // Step 1: Consonant 'க' (KeyH, right index)
    const step1 = getNextTamil99Keystroke('கி', '');
    expect(step1).not.toBeNull();
    expect(step1?.code).toBe('KeyH');
    expect(step1?.finger).toBe('right-index');
    const step1Gestures = resolveGesturesForKeystroke(step1!.code, step1!.requiresShift);
    expect(step1Gestures.rightGesture).toBe('hand-h');
    expect(step1Gestures.leftGesture).toBe('hand-neutral-left');

    // Step 2: Vowel matra for 'ி' (KeyS, left ring)
    const step2 = getNextTamil99Keystroke('கி', 'க');
    expect(step2).not.toBeNull();
    expect(step2?.code).toBe('KeyS');
    expect(step2?.finger).toBe('left-ring');
    const step2Gestures = resolveGesturesForKeystroke(step2!.code, step2!.requiresShift);
    expect(step2Gestures.leftGesture).toBe('hand-s');
    expect(step2Gestures.rightGesture).toBe('hand-neutral-right');
  });

  it('accurately drives step-by-step guidance for pure consonant (pulli) composition', () => {
    // Composing 'க்' requires two steps in order:
    // Step 1: Consonant 'க' (KeyH, right index)
    const step1 = getNextTamil99Keystroke('க்', '');
    expect(step1?.code).toBe('KeyH');
    expect(step1?.finger).toBe('right-index');

    // Step 2: Virama / Pulli '்' (KeyF, left index)
    const step2 = getNextTamil99Keystroke('க்', 'க');
    expect(step2?.code).toBe('KeyF');
    expect(step2?.finger).toBe('left-index');
  });
});
