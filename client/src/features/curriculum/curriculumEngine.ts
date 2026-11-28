/**
 * curriculumEngine.ts
 *
 * Language-agnostic curriculum schema + Tamil99 engine-backed exercise
 * generation and validation.
 *
 * Every generated or configured exercise is verified through the actual
 * Tamil99Engine to guarantee:
 *  1. The target text is 100% producible by the engine (no random Unicode).
 *  2. Every physical keystroke belongs to the lesson's allowed key set.
 */

import { Tamil99Engine } from '../typing-engine/tamil99/Tamil99Engine';
import {
  type FingerId,
  type PhysicalKeyCode,
  TAMIL_PULLI,
  TAMIL99_CONSONANT_KEYS,
  TAMIL99_MATRA_MAP,
  TAMIL99_SHIFT_KEYS,
  TAMIL99_VOWEL_KEYS,
  MELLINAM_VALLINAM_PAIRS,
} from '../typing-engine/tamil99/tamil99Constants';
import {
  type HandSide,
  TAMIL99_PHYSICAL_KEY_MAP,
} from '../typing-engine/tamil99/fingerMapping';
import { splitGraphemes } from '../typing-engine/utils/scriptUtils';

export type KeyDifficulty = 1 | 2 | 3 | 4;

/**
 * Returns the difficulty tier (1=home row/space, 2=upper/lower inner fingers,
 * 3=upper/lower pinky & outer reach, 4=shifted/number row) for a physical key.
 */
export function getKeyDifficulty(code: string, requiresShift = false): KeyDifficulty {
  if (requiresShift) return 4;
  const mapping = TAMIL99_PHYSICAL_KEY_MAP[code];
  if (!mapping) return 3;
  if (mapping.row === 0) return 4;
  if (mapping.row === 2 || mapping.code === 'Space') return 1;
  if (mapping.finger === 'left-pinky' || mapping.finger === 'right-pinky') return 3;
  if (code === 'BracketLeft' || code === 'BracketRight' || code === 'Slash') return 3;
  return 2;
}

export type RoundType =
  | 'recognition'
  | 'repetition'
  | 'combinations'
  | 'words'
  | 'challenge';

export type StageType = RoundType | 'learn' | 'practice' | 'test';

export interface PhysicalKeySpec {
  code: string;
  charKey: string;
  character: string;
  hand: HandSide;
  finger: FingerId;
  row: number;
  requiresShift: boolean;
  difficulty: KeyDifficulty;
}

export interface LessonKeyConfig {
  previouslyIntroducedKeys: PhysicalKeyCode[];
  newlyIntroducedKeys: PhysicalKeyCode[];
  supportingKeys: PhysicalKeyCode[];
  fingerGroups: FingerId[];
  difficulty: KeyDifficulty;
}

export interface MasteryRequirements {
  minAccuracy: number;
  minWpm: number;
  repetitionCount?: number;
  timeLimitSeconds?: number;
}

export interface CurriculumEngineAdapter {
  languageCode: string;
  layoutId: string;
  getKeySpec: (code: PhysicalKeyCode, shift?: boolean) => PhysicalKeySpec | null;
  validateTargetText: (
    text: string,
    allowedKeys: PhysicalKeyCode[]
  ) => { valid: boolean; reason?: string; keystrokes: KeystrokeStep[] };
}

export interface KeystrokeStep {
  code: PhysicalKeyCode;
  shift: boolean;
}

// Inverted lookups for Tamil99 encoding
const VOWEL_TO_CODE: Record<string, PhysicalKeyCode> = {};
for (const [code, ch] of Object.entries(TAMIL99_VOWEL_KEYS)) {
  VOWEL_TO_CODE[ch] = code as PhysicalKeyCode;
}

const CONSONANT_TO_CODE: Record<string, PhysicalKeyCode> = {};
for (const [code, ch] of Object.entries(TAMIL99_CONSONANT_KEYS)) {
  CONSONANT_TO_CODE[ch] = code as PhysicalKeyCode;
}

const MATRA_TO_CODE: Record<string, PhysicalKeyCode> = {};
for (const [code, matra] of Object.entries(TAMIL99_MATRA_MAP)) {
  MATRA_TO_CODE[matra] = code as PhysicalKeyCode;
}

const SHIFT_TO_CODE: Record<string, PhysicalKeyCode> = {};
for (const [code, ch] of Object.entries(TAMIL99_SHIFT_KEYS)) {
  SHIFT_TO_CODE[ch] = code as PhysicalKeyCode;
}

const GRANTHA_CONSONANT_TO_CODE: Record<string, PhysicalKeyCode> = {
  '\u0BB8': 'KeyQ', // ஸ
  '\u0BB7': 'KeyW', // ஷ
  '\u0B9C': 'KeyE', // ஜ
  '\u0BB9': 'KeyR', // ஹ
};

const PUNCT_MAP: Record<string, KeystrokeStep> = {
  '.': { code: 'Period', shift: false },
  ',': { code: 'Comma', shift: false },
  '?': { code: 'Slash', shift: true },
  '!': { code: 'Digit1', shift: true },
  '-': { code: 'Minus', shift: false },
  ':': { code: 'Semicolon', shift: true },
  '(': { code: 'Digit9', shift: true },
  ')': { code: 'Digit0', shift: true },
  '0': { code: 'Digit0', shift: false },
  '1': { code: 'Digit1', shift: false },
  '2': { code: 'Digit2', shift: false },
  '3': { code: 'Digit3', shift: false },
  '4': { code: 'Digit4', shift: false },
  '5': { code: 'Digit5', shift: false },
  '6': { code: 'Digit6', shift: false },
  '7': { code: 'Digit7', shift: false },
  '8': { code: 'Digit8', shift: false },
  '9': { code: 'Digit9', shift: false },
};

/**
 * Returns full physical key metadata for a key in the Tamil99 layout.
 */
export function getTamil99KeySpec(
  code: PhysicalKeyCode,
  shift = false
): PhysicalKeySpec | null {
  const mapping = TAMIL99_PHYSICAL_KEY_MAP[code];
  if (!mapping) return null;
  const character = shift
    ? mapping.tamilShift ?? mapping.qwertyChar
    : mapping.tamilBase ?? mapping.qwertyChar;
  return {
    code: mapping.code,
    charKey: mapping.qwertyChar,
    character,
    hand: mapping.hand,
    finger: mapping.finger,
    row: mapping.row,
    requiresShift: shift,
    difficulty: getKeyDifficulty(code, shift),
  };
}

/**
 * Encodes intended Tamil99 target text into physical keystrokes and verifies
 * that replaying them through Tamil99Engine reproduces the exact target text.
 */
export function encodeTamil99Text(
  targetText: string,
  allowedKeys?: PhysicalKeyCode[]
): { valid: boolean; reason?: string; keystrokes: KeystrokeStep[] } {
  const clusters = splitGraphemes(targetText);
  const keystrokes: KeystrokeStep[] = [];
  const allowedSet = allowedKeys ? new Set<string>(allowedKeys) : null;

  const pushStep = (step: KeystrokeStep): string | null => {
    if (allowedSet && !allowedSet.has(step.code)) {
      return `Key "${step.code}" is not in allowedKeys for this lesson`;
    }
    keystrokes.push(step);
    return null;
  };

  for (let i = 0; i < clusters.length; i++) {
    const cluster = clusters[i];

    // Multi-cluster Shift ligatures: ஸ்ரீ (ஸ் + ரீ) and க்ஷ (க் + ஷ[+matra])
    if (cluster === '\u0BB8\u0BCD' && clusters[i + 1] === '\u0BB0\u0BC0') {
      const err = pushStep({ code: 'KeyY', shift: true });
      if (err) return { valid: false, reason: err, keystrokes: [] };
      i += 1;
      continue;
    }
    if (cluster === '\u0B95\u0BCD' && clusters[i + 1]?.startsWith('\u0BB7')) {
      const err = pushStep({ code: 'KeyT', shift: true });
      if (err) return { valid: false, reason: err, keystrokes: [] };
      const extraMark = clusters[i + 1].slice(1);
      if (extraMark === TAMIL_PULLI) {
        const errF = pushStep({ code: 'KeyF', shift: false });
        if (errF) return { valid: false, reason: errF, keystrokes: [] };
      } else if (extraMark && MATRA_TO_CODE[extraMark]) {
        const errM = pushStep({ code: MATRA_TO_CODE[extraMark], shift: false });
        if (errM) return { valid: false, reason: errM, keystrokes: [] };
      }
      i += 1;
      continue;
    }

    if (cluster === ' ') {
      const err = pushStep({ code: 'Space', shift: false });
      if (err) return { valid: false, reason: err, keystrokes: [] };
      continue;
    }

    if (PUNCT_MAP[cluster]) {
      const err = pushStep(PUNCT_MAP[cluster]);
      if (err) return { valid: false, reason: err, keystrokes: [] };
      continue;
    }

    if (SHIFT_TO_CODE[cluster]) {
      const err = pushStep({ code: SHIFT_TO_CODE[cluster], shift: true });
      if (err) return { valid: false, reason: err, keystrokes: [] };
      continue;
    }

    if (VOWEL_TO_CODE[cluster]) {
      const prev = i > 0 ? clusters[i - 1] : '';
      // Rule 2: if previous cluster was a bare consonant and this is அ, engine absorbs it unless KeyA is pressed twice
      if (cluster === '\u0B85' && prev && CONSONANT_TO_CODE[prev]) {
        const err1 = pushStep({ code: 'KeyA', shift: false });
        if (err1) return { valid: false, reason: err1, keystrokes: [] };
      }
      const err = pushStep({ code: VOWEL_TO_CODE[cluster], shift: false });
      if (err) return { valid: false, reason: err, keystrokes: [] };
      continue;
    }

    if (CONSONANT_TO_CODE[cluster]) {
      const consCode = CONSONANT_TO_CODE[cluster];
      const err = pushStep({ code: consCode, shift: false });
      if (err) return { valid: false, reason: err, keystrokes: [] };

      // If next cluster starts with the same consonant or Mellinam-Vallinam pair,
      // press KeyA (Rule 2 inherent 'அ') to prevent unintended Rule 4/5 auto-pulli.
      const nextCluster = clusters[i + 1] ?? '';
      const nextBase = nextCluster[0];
      const mvPair = MELLINAM_VALLINAM_PAIRS[consCode];
      if (
        nextBase &&
        CONSONANT_TO_CODE[nextBase] &&
        (nextBase === cluster || (mvPair && mvPair.vallinamChar === nextBase))
      ) {
        if (!allowedSet || allowedSet.has('KeyA')) {
          const errA = pushStep({ code: 'KeyA', shift: false });
          if (errA) return { valid: false, reason: errA, keystrokes: [] };
        }
      }
      continue;
    }

    // Composite cluster: consonant + (pulli | matra)
    const base = cluster[0];
    const mark = cluster.slice(1);
    const granthaCode = GRANTHA_CONSONANT_TO_CODE[base];
    if (granthaCode) {
      const errG = pushStep({ code: granthaCode, shift: true });
      if (errG) return { valid: false, reason: errG, keystrokes: [] };
      if (mark === TAMIL_PULLI) {
        const errF = pushStep({ code: 'KeyF', shift: false });
        if (errF) return { valid: false, reason: errF, keystrokes: [] };
      } else if (mark && MATRA_TO_CODE[mark]) {
        const errM = pushStep({ code: MATRA_TO_CODE[mark], shift: false });
        if (errM) return { valid: false, reason: errM, keystrokes: [] };
      }
      continue;
    }

    const consCode = CONSONANT_TO_CODE[base];
    if (!consCode) {
      return {
        valid: false,
        reason: `Unsupported cluster "${cluster}"`,
        keystrokes: [],
      };
    }

    if (mark === TAMIL_PULLI) {
      // Check if next cluster starts with same consonant (Rule 4 auto-pulli) or Vallinam pair (Rule 5)
      // Auto-pulli only applies if the subsequent cluster is a bare consonant (has no mark of its own).
      const nextCluster = clusters[i + 1] ?? '';
      const nextBase = nextCluster[0];
      const nextMark = nextCluster.slice(1);
      const isDouble = nextBase === base && nextMark !== TAMIL_PULLI;
      const mvPair = MELLINAM_VALLINAM_PAIRS[consCode];
      const isMellinamPair = Boolean(mvPair && mvPair.vallinamChar === nextBase && nextMark !== TAMIL_PULLI);

      const errCons = pushStep({ code: consCode, shift: false });
      if (errCons) return { valid: false, reason: errCons, keystrokes: [] };

      // Use KeyF unless KeyF isn't in allowedSet and auto-pulli handles it
      if (allowedSet && !allowedSet.has('KeyF') && (isDouble || isMellinamPair)) {
        continue;
      }
      if (!isDouble && !isMellinamPair) {
        const errF = pushStep({ code: 'KeyF', shift: false });
        if (errF) return { valid: false, reason: errF, keystrokes: [] };
      } else if (!allowedSet || allowedSet.has('KeyF')) {
        // Auto-pulli triggers on the next consonant without KeyF; verify both work cleanly
        continue;
      }
      continue;
    }

    const matraCode = MATRA_TO_CODE[mark];
    if (!matraCode) {
      return {
        valid: false,
        reason: `Unsupported matra in "${cluster}"`,
        keystrokes: [],
      };
    }

    const errCons = pushStep({ code: consCode, shift: false });
    if (errCons) return { valid: false, reason: errCons, keystrokes: [] };
    const errMatra = pushStep({ code: matraCode, shift: false });
    if (errMatra) return { valid: false, reason: errMatra, keystrokes: [] };
  }

  // Verify round-trip through the actual Tamil99Engine
  const engine = new Tamil99Engine();
  for (const step of keystrokes) {
    engine.handleKeyDown(step.code, step.shift);
  }

  if (engine.text !== targetText) {
    return {
      valid: false,
      reason: `Tamil99Engine output "${engine.text}" did not match target "${targetText}"`,
      keystrokes: [],
    };
  }

  return { valid: true, keystrokes };
}

/**
 * Generates a deterministic Tamil99 drill string by replaying keystroke sequences
 * through Tamil99Engine. Guarantees valid, engine-verified output.
 */
export function generateTamil99Drill(
  sequences: KeystrokeStep[][],
  repeatCount = 1
): string {
  const engine = new Tamil99Engine();
  for (let r = 0; r < repeatCount; r++) {
    for (let s = 0; s < sequences.length; s++) {
      for (const step of sequences[s]) {
        engine.handleKeyDown(step.code, step.shift);
      }
      if (r < repeatCount - 1 || s < sequences.length - 1) {
        engine.handleKeyDown('Space', false);
      }
    }
  }
  return engine.text;
}

export const TAMIL99_CURRICULUM_ADAPTER: CurriculumEngineAdapter = {
  languageCode: 'ta',
  layoutId: 'tamil99',
  getKeySpec: getTamil99KeySpec,
  validateTargetText: encodeTamil99Text,
};
