/**
 * tamil99KeyGuide.ts
 *
 * Intelligent keystroke guidance for Tamil99 typing.
 * Accurately analyzes the remaining target text and current composition state
 * to determine the exact next physical key, character label, finger, and Shift state.
 *
 * Correctly handles:
 *  - Space bar (Thumb)
 *  - Independent vowels
 *  - Uyirmei 2-step sequences (Consonant then Vowel)
 *  - Mei 2-step sequences (Consonant then Pulli)
 *  - Auto-pulli doubles (e.g. க + க -> க்க)
 *  - Mellinam-Vallinam pairs (e.g. ங + க -> ங்க)
 *  - Shift / Grantha characters
 */

import {
  type FingerId,
  TAMIL99_KEY_DEFINITIONS,
  TAMIL99_CONSONANT_KEYS,
  TAMIL99_VOWEL_KEYS,
  TAMIL99_SHIFT_KEYS,
  TAMIL99_MATRA_MAP,
  MELLINAM_VALLINAM_PAIRS,
} from './tamil99Constants';
import type { EngineInternalState } from './Tamil99Engine';
import { splitGraphemes } from '../utils/scriptUtils';

export interface NextKeyGuidance {
  code: string;
  charKey: string;
  displayGlyph: string;
  finger: FingerId;
  requiresShift: boolean;
  isInProgressCluster: boolean;
  expectedCluster: string;
}

// Inverted lookup: Tamil consonant -> physical key code
const CONSONANT_TO_CODE: Record<string, string> = {};
for (const [code, char] of Object.entries(TAMIL99_CONSONANT_KEYS)) {
  CONSONANT_TO_CODE[char] = code;
}

// Inverted lookup: Tamil vowel -> physical key code
const VOWEL_TO_CODE: Record<string, string> = {};
for (const [code, char] of Object.entries(TAMIL99_VOWEL_KEYS)) {
  VOWEL_TO_CODE[char] = code;
}

// Inverted lookup: Tamil matra -> physical vowel key code
// In Tamil99, typing a consonant followed by vowel key produces that matra
const MATRA_TO_CODE: Record<string, string> = {};
for (const [code, matra] of Object.entries(TAMIL99_MATRA_MAP)) {
  MATRA_TO_CODE[matra] = code;
}

// Shift characters lookup
const SHIFT_CHAR_TO_CODE: Record<string, string> = {};
for (const [code, char] of Object.entries(TAMIL99_SHIFT_KEYS)) {
  SHIFT_CHAR_TO_CODE[char] = code;
}

/**
 * Calculates the exact next expected keystroke given targetText and current typedText.
 */
export function getNextTamil99Keystroke(
  targetText: string,
  typedText: string,
  engineState?: Pick<EngineInternalState, 'phase' | 'lastConsonantCode'>
): NextKeyGuidance | null {
  if (typedText === targetText || !targetText) {
    return null;
  }

  const targetClusters = splitGraphemes(targetText);
  const typedClusters = splitGraphemes(typedText);

  // If typed text is longer or equal to target clusters
  if (typedClusters.length > targetClusters.length) {
    return null;
  }

  // Determine current cluster index
  // Check if the current last typed cluster is partially matching the target cluster
  const currIdx = Math.max(0, typedClusters.length === 0 ? 0 : typedClusters.length - 1);
  const targetCluster = targetClusters[currIdx] ?? '';
  const lastTypedCluster = typedClusters[currIdx] ?? '';

  // Case A: The last typed cluster matches the target cluster at currIdx exactly
  // -> Move to next target cluster!
  const needsNextCluster =
    typedClusters.length === 0 ||
    (currIdx < targetClusters.length && lastTypedCluster === targetCluster);

  const activeClusterIdx = needsNextCluster ? typedClusters.length : currIdx;
  if (activeClusterIdx >= targetClusters.length) {
    return null;
  }

  const activeTargetCluster = targetClusters[activeClusterIdx];
  const guidance = resolveClusterKeystroke(
    activeTargetCluster,
    targetClusters[activeClusterIdx + 1],
    needsNextCluster,
    lastTypedCluster
  );

  // Prevent unintended Rule 4 (repeated consonant) or Rule 5 (Mellinam+Vallinam) auto-pulli
  // when starting a new cluster immediately after a bare consonant.
  if (
    guidance &&
    needsNextCluster &&
    !guidance.requiresShift &&
    engineState?.phase === 'BARE_CONSONANT' &&
    engineState.lastConsonantCode
  ) {
    const prevCode = engineState.lastConsonantCode;
    const triggersAutoPulli =
      guidance.code === prevCode ||
      MELLINAM_VALLINAM_PAIRS[prevCode]?.vallinamCode === guidance.code;

    if (triggersAutoPulli) {
      const defA = TAMIL99_KEY_DEFINITIONS.find((k) => k.code === 'KeyA');
      return {
        code: 'KeyA',
        charKey: defA?.charKey ?? 'a',
        displayGlyph: 'அ',
        finger: defA?.finger ?? 'left-pinky',
        requiresShift: false,
        isInProgressCluster: false,
        expectedCluster: activeTargetCluster,
      };
    }
  }

  return guidance;
}

function resolveClusterKeystroke(
  activeTargetCluster: string,
  nextTargetCluster: string | undefined,
  needsNextCluster: boolean,
  lastTypedCluster: string
): NextKeyGuidance | null {
  // 0. Multi-cluster Shift ligatures: ஸ்ரீ (ஸ் + ரீ) and க்ஷ (க் + ஷ)
  if (activeTargetCluster === '\u0BB8\u0BCD' && nextTargetCluster === '\u0BB0\u0BC0') {
    const def = TAMIL99_KEY_DEFINITIONS.find((k) => k.code === 'KeyY');
    return {
      code: 'KeyY',
      charKey: def?.charKey ?? 'y',
      displayGlyph: 'ஸ்ரீ',
      finger: def?.finger ?? 'right-index',
      requiresShift: true,
      isInProgressCluster: false,
      expectedCluster: 'ஸ்ரீ',
    };
  }
  if (activeTargetCluster === '\u0B95\u0BCD' && nextTargetCluster?.startsWith('\u0BB7')) {
    const def = TAMIL99_KEY_DEFINITIONS.find((k) => k.code === 'KeyT');
    return {
      code: 'KeyT',
      charKey: def?.charKey ?? 't',
      displayGlyph: 'க்ஷ',
      finger: def?.finger ?? 'left-index',
      requiresShift: true,
      isInProgressCluster: false,
      expectedCluster: 'க்ஷ',
    };
  }

  // 1. Check for Space
  if (activeTargetCluster === ' ') {
    return {
      code: 'Space',
      charKey: 'Space',
      displayGlyph: '␣ Space',
      finger: 'thumb',
      requiresShift: false,
      isInProgressCluster: false,
      expectedCluster: ' ',
    };
  }

  // 2. Check for Shift / Grantha characters (e.g. ஸ, ஷ, ஜ, ஹ, க்ஷ, ஸ்ரீ, ஃ)
  if (SHIFT_CHAR_TO_CODE[activeTargetCluster]) {
    const code = SHIFT_CHAR_TO_CODE[activeTargetCluster];
    const def = TAMIL99_KEY_DEFINITIONS.find((k) => k.code === code);
    return {
      code,
      charKey: def?.charKey ?? '',
      displayGlyph: activeTargetCluster,
      finger: def?.finger ?? 'right-pinky',
      requiresShift: true,
      isInProgressCluster: false,
      expectedCluster: activeTargetCluster,
    };
  }

  // 3. Check for Independent Vowels (e.g. அ, ஆ, இ, ஈ, etc.)
  if (VOWEL_TO_CODE[activeTargetCluster]) {
    const code = VOWEL_TO_CODE[activeTargetCluster];
    const def = TAMIL99_KEY_DEFINITIONS.find((k) => k.code === code);
    return {
      code,
      charKey: def?.charKey ?? '',
      displayGlyph: activeTargetCluster,
      finger: def?.finger ?? 'left-pinky',
      requiresShift: false,
      isInProgressCluster: false,
      expectedCluster: activeTargetCluster,
    };
  }

  // 4. Check for Bare Consonant with Inherent 'a' (e.g. க, ப, ம)
  if (CONSONANT_TO_CODE[activeTargetCluster]) {
    const code = CONSONANT_TO_CODE[activeTargetCluster];
    const def = TAMIL99_KEY_DEFINITIONS.find((k) => k.code === code);
    return {
      code,
      charKey: def?.charKey ?? '',
      displayGlyph: activeTargetCluster,
      finger: def?.finger ?? 'right-index',
      requiresShift: false,
      isInProgressCluster: false,
      expectedCluster: activeTargetCluster,
    };
  }

  // 5. Check for Composite Clusters: Uyirmei (Consonant + Matra) or Mei (Consonant + Pulli)
  // Decompose cluster into base consonant and modifying mark (matra or pulli)
  const baseConsonant = activeTargetCluster[0];
  const mark = activeTargetCluster.slice(1);

  // Check if user has already typed the base consonant
  const hasTypedBaseConsonant =
    !needsNextCluster && lastTypedCluster === baseConsonant;

  if (hasTypedBaseConsonant) {
    // Step 2: User already typed consonant, now need the Vowel/Pulli mark!
    if (mark === '\u0BCD') {
      // Pulli mark -> KeyF
      const def = TAMIL99_KEY_DEFINITIONS.find((k) => k.code === 'KeyF');
      return {
        code: 'KeyF',
        charKey: 'f',
        displayGlyph: '் (புள்ளி)',
        finger: def?.finger ?? 'left-index',
        requiresShift: false,
        isInProgressCluster: true,
        expectedCluster: activeTargetCluster,
      };
    }

    // Matra mark -> Look up corresponding vowel key code
    const vowelCode = MATRA_TO_CODE[mark];
    if (vowelCode) {
      const def = TAMIL99_KEY_DEFINITIONS.find((k) => k.code === vowelCode);
      return {
        code: vowelCode,
        charKey: def?.charKey ?? '',
        displayGlyph: `${def?.base ?? ''} (${mark})`,
        finger: def?.finger ?? 'left-pinky',
        requiresShift: false,
        isInProgressCluster: true,
        expectedCluster: activeTargetCluster,
      };
    }
  } else {
    // Step 1: User needs to type the base consonant (or Shift Grantha consonant) first!
    const consonantCode = CONSONANT_TO_CODE[baseConsonant];
    const granthaCode = consonantCode ? undefined : SHIFT_CHAR_TO_CODE[baseConsonant];
    const code = consonantCode ?? granthaCode;
    if (code) {
      const def = TAMIL99_KEY_DEFINITIONS.find((k) => k.code === code);
      return {
        code,
        charKey: def?.charKey ?? '',
        displayGlyph: baseConsonant,
        finger: def?.finger ?? 'right-index',
        requiresShift: Boolean(granthaCode),
        isInProgressCluster: false,
        expectedCluster: activeTargetCluster,
      };
    }
  }

  // Fallback: Check standard key definitions
  const fallbackDef = TAMIL99_KEY_DEFINITIONS.find(
    (k) => k.base === activeTargetCluster || k.shift === activeTargetCluster
  );
  if (fallbackDef) {
    return {
      code: fallbackDef.code,
      charKey: fallbackDef.charKey,
      displayGlyph: activeTargetCluster,
      finger: fallbackDef.finger,
      requiresShift: fallbackDef.shift === activeTargetCluster,
      isInProgressCluster: false,
      expectedCluster: activeTargetCluster,
    };
  }

  return null;
}
