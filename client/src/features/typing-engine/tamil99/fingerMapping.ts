/**
 * fingerMapping.ts
 *
 * Dedicated, typed physical-key to finger and visual hand-gesture mapping
 * for Tamil99 (INFITT) keyboard touch typing.
 *
 * Architecture:
 * PhysicalKeyCode -> Tamil99 Key Definition -> FingerId -> Visual Hand Gesture ID
 *
 * Rules:
 * - Based strictly on physical keyboard position and standard touch typing ergonomics.
 * - Independent of the resulting Tamil Unicode character or glyph.
 * - Explicitly resolves dual-hand coordination for Shifted (Grantha/Aytham) keystrokes:
 *   Left-hand shifted keys use Right Shift (right pinky).
 *   Right-hand shifted keys use Left Shift (left pinky).
 * - Matches gesture IDs in the open-source hand.svg asset (adapted from vkeyboardhand, MIT).
 */

import type { FingerId } from './tamil99Constants';
import { TAMIL99_KEY_DEFINITIONS } from './tamil99Constants';

export type HandSide = 'left' | 'right';

export type HandGestureId =
  | 'hand-neutral-left'
  | 'hand-neutral-right'
  | 'hand-1' | 'hand-2' | 'hand-3' | 'hand-4' | 'hand-5' | 'hand-6' | 'hand-7' | 'hand-8' | 'hand-9' | 'hand-0'
  | 'hand-minus' | 'hand-equal' | 'hand-tilda'
  | 'hand-q' | 'hand-w' | 'hand-e' | 'hand-r' | 'hand-t' | 'hand-y' | 'hand-u' | 'hand-i' | 'hand-o' | 'hand-p'
  | 'hand-left-center-bracket' | 'hand-right-center-bracket' | 'hand-backslash'
  | 'hand-a' | 'hand-s' | 'hand-d' | 'hand-f' | 'hand-g' | 'hand-h' | 'hand-j' | 'hand-k' | 'hand-l'
  | 'hand-semicolon' | 'hand-single-quote' | 'hand-enter'
  | 'hand-z' | 'hand-x' | 'hand-c' | 'hand-v' | 'hand-b' | 'hand-n' | 'hand-m'
  | 'hand-comma' | 'hand-dot' | 'hand-slash'
  | 'hand-space' | 'hand-tab' | 'hand-shift-left' | 'hand-shift-right'
  | 'hand-alt-left' | 'hand-alt-right';

export interface PhysicalKeyMapping {
  code: string;
  finger: FingerId;
  hand: HandSide;
  gestureId: HandGestureId;
  qwertyChar: string;
  tamilBase?: string;
  tamilShift?: string;
  row: number;
}

/**
 * Complete ANSI physical-key mapping table for Tamil99 typing.
 */
export const TAMIL99_PHYSICAL_KEY_MAP: Record<string, PhysicalKeyMapping> = {
  // ── Number Row (Row 0) ──
  Backquote: {
    code: 'Backquote',
    finger: 'left-pinky',
    hand: 'left',
    gestureId: 'hand-tilda',
    qwertyChar: '`',
    tamilBase: '`',
    tamilShift: '~',
    row: 0,
  },
  Digit1: {
    code: 'Digit1',
    finger: 'left-pinky',
    hand: 'left',
    gestureId: 'hand-1',
    qwertyChar: '1',
    tamilBase: '1',
    tamilShift: '!',
    row: 0,
  },
  Digit2: {
    code: 'Digit2',
    finger: 'left-ring',
    hand: 'left',
    gestureId: 'hand-2',
    qwertyChar: '2',
    tamilBase: '2',
    tamilShift: '@',
    row: 0,
  },
  Digit3: {
    code: 'Digit3',
    finger: 'left-middle',
    hand: 'left',
    gestureId: 'hand-3',
    qwertyChar: '3',
    tamilBase: '3',
    tamilShift: '#',
    row: 0,
  },
  Digit4: {
    code: 'Digit4',
    finger: 'left-index',
    hand: 'left',
    gestureId: 'hand-4',
    qwertyChar: '4',
    tamilBase: '4',
    tamilShift: '$',
    row: 0,
  },
  Digit5: {
    code: 'Digit5',
    finger: 'left-index',
    hand: 'left',
    gestureId: 'hand-5',
    qwertyChar: '5',
    tamilBase: '5',
    tamilShift: '%',
    row: 0,
  },
  Digit6: {
    code: 'Digit6',
    finger: 'right-index',
    hand: 'right',
    gestureId: 'hand-6',
    qwertyChar: '6',
    tamilBase: '6',
    tamilShift: '^',
    row: 0,
  },
  Digit7: {
    code: 'Digit7',
    finger: 'right-index',
    hand: 'right',
    gestureId: 'hand-7',
    qwertyChar: '7',
    tamilBase: '7',
    tamilShift: '&',
    row: 0,
  },
  Digit8: {
    code: 'Digit8',
    finger: 'right-middle',
    hand: 'right',
    gestureId: 'hand-8',
    qwertyChar: '8',
    tamilBase: '8',
    tamilShift: '*',
    row: 0,
  },
  Digit9: {
    code: 'Digit9',
    finger: 'right-ring',
    hand: 'right',
    gestureId: 'hand-9',
    qwertyChar: '9',
    tamilBase: '9',
    tamilShift: '(',
    row: 0,
  },
  Digit0: {
    code: 'Digit0',
    finger: 'right-pinky',
    hand: 'right',
    gestureId: 'hand-0',
    qwertyChar: '0',
    tamilBase: '0',
    tamilShift: ')',
    row: 0,
  },
  Minus: {
    code: 'Minus',
    finger: 'right-pinky',
    hand: 'right',
    gestureId: 'hand-minus',
    qwertyChar: '-',
    tamilBase: '-',
    tamilShift: '_',
    row: 0,
  },
  Equal: {
    code: 'Equal',
    finger: 'right-pinky',
    hand: 'right',
    gestureId: 'hand-equal',
    qwertyChar: '=',
    tamilBase: '=',
    tamilShift: '+',
    row: 0,
  },
  Backspace: {
    code: 'Backspace',
    finger: 'right-pinky',
    hand: 'right',
    gestureId: 'hand-equal',
    qwertyChar: 'Backspace',
    row: 0,
  },

  // ── Top Row (Row 1) ──
  Tab: {
    code: 'Tab',
    finger: 'left-pinky',
    hand: 'left',
    gestureId: 'hand-tab',
    qwertyChar: 'Tab',
    row: 1,
  },
  KeyQ: {
    code: 'KeyQ',
    finger: 'left-pinky',
    hand: 'left',
    gestureId: 'hand-q',
    qwertyChar: 'q',
    tamilBase: 'ஆ',
    tamilShift: 'ஸ',
    row: 1,
  },
  KeyW: {
    code: 'KeyW',
    finger: 'left-ring',
    hand: 'left',
    gestureId: 'hand-w',
    qwertyChar: 'w',
    tamilBase: 'ஈ',
    tamilShift: 'ஷ',
    row: 1,
  },
  KeyE: {
    code: 'KeyE',
    finger: 'left-middle',
    hand: 'left',
    gestureId: 'hand-e',
    qwertyChar: 'e',
    tamilBase: 'ஊ',
    tamilShift: 'ஜ',
    row: 1,
  },
  KeyR: {
    code: 'KeyR',
    finger: 'left-index',
    hand: 'left',
    gestureId: 'hand-r',
    qwertyChar: 'r',
    tamilBase: 'ஐ',
    tamilShift: 'ஹ',
    row: 1,
  },
  KeyT: {
    code: 'KeyT',
    finger: 'left-index',
    hand: 'left',
    gestureId: 'hand-t',
    qwertyChar: 't',
    tamilBase: 'ஏ',
    tamilShift: 'க்ஷ',
    row: 1,
  },
  KeyY: {
    code: 'KeyY',
    finger: 'right-index',
    hand: 'right',
    gestureId: 'hand-y',
    qwertyChar: 'y',
    tamilBase: 'ள',
    tamilShift: 'ஸ்ரீ',
    row: 1,
  },
  KeyU: {
    code: 'KeyU',
    finger: 'right-index',
    hand: 'right',
    gestureId: 'hand-u',
    qwertyChar: 'u',
    tamilBase: 'ற',
    row: 1,
  },
  KeyI: {
    code: 'KeyI',
    finger: 'right-middle',
    hand: 'right',
    gestureId: 'hand-i',
    qwertyChar: 'i',
    tamilBase: 'ன',
    row: 1,
  },
  KeyO: {
    code: 'KeyO',
    finger: 'right-ring',
    hand: 'right',
    gestureId: 'hand-o',
    qwertyChar: 'o',
    tamilBase: 'ட',
    row: 1,
  },
  KeyP: {
    code: 'KeyP',
    finger: 'right-pinky',
    hand: 'right',
    gestureId: 'hand-p',
    qwertyChar: 'p',
    tamilBase: 'ண',
    row: 1,
  },
  BracketLeft: {
    code: 'BracketLeft',
    finger: 'right-pinky',
    hand: 'right',
    gestureId: 'hand-left-center-bracket',
    qwertyChar: '[',
    tamilBase: 'ச',
    row: 1,
  },
  BracketRight: {
    code: 'BracketRight',
    finger: 'right-pinky',
    hand: 'right',
    gestureId: 'hand-right-center-bracket',
    qwertyChar: ']',
    tamilBase: 'ஞ',
    row: 1,
  },
  Backslash: {
    code: 'Backslash',
    finger: 'right-pinky',
    hand: 'right',
    gestureId: 'hand-backslash',
    qwertyChar: '\\',
    tamilBase: '\\',
    tamilShift: '|',
    row: 1,
  },

  // ── Home Row (Row 2) ──
  CapsLock: {
    code: 'CapsLock',
    finger: 'left-pinky',
    hand: 'left',
    gestureId: 'hand-tab',
    qwertyChar: 'Caps',
    row: 2,
  },
  KeyA: {
    code: 'KeyA',
    finger: 'left-pinky',
    hand: 'left',
    gestureId: 'hand-a',
    qwertyChar: 'a',
    tamilBase: 'அ',
    row: 2,
  },
  KeyS: {
    code: 'KeyS',
    finger: 'left-ring',
    hand: 'left',
    gestureId: 'hand-s',
    qwertyChar: 's',
    tamilBase: 'இ',
    row: 2,
  },
  KeyD: {
    code: 'KeyD',
    finger: 'left-middle',
    hand: 'left',
    gestureId: 'hand-d',
    qwertyChar: 'd',
    tamilBase: 'உ',
    row: 2,
  },
  KeyF: {
    code: 'KeyF',
    finger: 'left-index',
    hand: 'left',
    gestureId: 'hand-f',
    qwertyChar: 'f',
    tamilBase: '்',
    tamilShift: 'ஃ',
    row: 2,
  },
  KeyG: {
    code: 'KeyG',
    finger: 'left-index',
    hand: 'left',
    gestureId: 'hand-g',
    qwertyChar: 'g',
    tamilBase: 'எ',
    row: 2,
  },
  KeyH: {
    code: 'KeyH',
    finger: 'right-index',
    hand: 'right',
    gestureId: 'hand-h',
    qwertyChar: 'h',
    tamilBase: 'க',
    row: 2,
  },
  KeyJ: {
    code: 'KeyJ',
    finger: 'right-index',
    hand: 'right',
    gestureId: 'hand-j',
    qwertyChar: 'j',
    tamilBase: 'ப',
    row: 2,
  },
  KeyK: {
    code: 'KeyK',
    finger: 'right-middle',
    hand: 'right',
    gestureId: 'hand-k',
    qwertyChar: 'k',
    tamilBase: 'ம',
    row: 2,
  },
  KeyL: {
    code: 'KeyL',
    finger: 'right-ring',
    hand: 'right',
    gestureId: 'hand-l',
    qwertyChar: 'l',
    tamilBase: 'த',
    row: 2,
  },
  Semicolon: {
    code: 'Semicolon',
    finger: 'right-pinky',
    hand: 'right',
    gestureId: 'hand-semicolon',
    qwertyChar: ';',
    tamilBase: 'ந',
    tamilShift: ':',
    row: 2,
  },
  Quote: {
    code: 'Quote',
    finger: 'right-pinky',
    hand: 'right',
    gestureId: 'hand-single-quote',
    qwertyChar: "'",
    tamilBase: 'ய',
    tamilShift: '"',
    row: 2,
  },
  Enter: {
    code: 'Enter',
    finger: 'right-pinky',
    hand: 'right',
    gestureId: 'hand-enter',
    qwertyChar: 'Enter',
    row: 2,
  },

  // ── Bottom Row (Row 3) ──
  ShiftLeft: {
    code: 'ShiftLeft',
    finger: 'left-pinky',
    hand: 'left',
    gestureId: 'hand-shift-left',
    qwertyChar: 'Shift',
    row: 3,
  },
  KeyZ: {
    code: 'KeyZ',
    finger: 'left-pinky',
    hand: 'left',
    gestureId: 'hand-z',
    qwertyChar: 'z',
    tamilBase: 'ஔ',
    row: 3,
  },
  KeyX: {
    code: 'KeyX',
    finger: 'left-ring',
    hand: 'left',
    gestureId: 'hand-x',
    qwertyChar: 'x',
    tamilBase: 'ஓ',
    row: 3,
  },
  KeyC: {
    code: 'KeyC',
    finger: 'left-middle',
    hand: 'left',
    gestureId: 'hand-c',
    qwertyChar: 'c',
    tamilBase: 'ஒ',
    row: 3,
  },
  KeyV: {
    code: 'KeyV',
    finger: 'left-index',
    hand: 'left',
    gestureId: 'hand-v',
    qwertyChar: 'v',
    tamilBase: 'வ',
    row: 3,
  },
  KeyB: {
    code: 'KeyB',
    finger: 'left-index',
    hand: 'left',
    gestureId: 'hand-b',
    qwertyChar: 'b',
    tamilBase: 'ங',
    row: 3,
  },
  KeyN: {
    code: 'KeyN',
    finger: 'right-index',
    hand: 'right',
    gestureId: 'hand-n',
    qwertyChar: 'n',
    tamilBase: 'ல',
    row: 3,
  },
  KeyM: {
    code: 'KeyM',
    finger: 'right-index',
    hand: 'right',
    gestureId: 'hand-m',
    qwertyChar: 'm',
    tamilBase: 'ர',
    row: 3,
  },
  Comma: {
    code: 'Comma',
    finger: 'right-middle',
    hand: 'right',
    gestureId: 'hand-comma',
    qwertyChar: ',',
    tamilBase: ',',
    tamilShift: '<',
    row: 3,
  },
  Period: {
    code: 'Period',
    finger: 'right-ring',
    hand: 'right',
    gestureId: 'hand-dot',
    qwertyChar: '.',
    tamilBase: '.',
    tamilShift: '>',
    row: 3,
  },
  Slash: {
    code: 'Slash',
    finger: 'right-pinky',
    hand: 'right',
    gestureId: 'hand-slash',
    qwertyChar: '/',
    tamilBase: 'ழ',
    tamilShift: '?',
    row: 3,
  },
  ShiftRight: {
    code: 'ShiftRight',
    finger: 'right-pinky',
    hand: 'right',
    gestureId: 'hand-shift-right',
    qwertyChar: 'Shift',
    row: 3,
  },

  // ── Space Row (Row 4) ──
  Space: {
    code: 'Space',
    finger: 'thumb',
    hand: 'right', // Standard convention: right thumb for Space
    gestureId: 'hand-space',
    qwertyChar: 'Space',
    row: 4,
  },
  AltLeft: {
    code: 'AltLeft',
    finger: 'thumb',
    hand: 'left',
    gestureId: 'hand-alt-left',
    qwertyChar: 'Alt',
    row: 4,
  },
  AltRight: {
    code: 'AltRight',
    finger: 'thumb',
    hand: 'right',
    gestureId: 'hand-alt-right',
    qwertyChar: 'Alt',
    row: 4,
  },
};

/**
 * Normalizes input key (code or character) into a physical key code.
 */
export function normalizePhysicalCode(input: string): string | null {
  if (!input) return null;
  if (input === ' ' || input.toLowerCase() === 'space') return 'Space';
  const clean = input.trim();
  if (!clean) return null;

  // Direct match in physical key map
  if (TAMIL99_PHYSICAL_KEY_MAP[clean]) return clean;

  // Case-insensitive code match
  const foundByCode = Object.keys(TAMIL99_PHYSICAL_KEY_MAP).find(
    (k) => k.toLowerCase() === clean.toLowerCase()
  );
  if (foundByCode) return foundByCode;

  // Match by Tamil99 key definitions (base char or shift char or charKey)
  const def = TAMIL99_KEY_DEFINITIONS.find(
    (k) =>
      k.base === clean ||
      k.shift === clean ||
      k.charKey.toLowerCase() === clean.toLowerCase()
  );
  if (def) return def.code;

  return null;
}

/**
 * Returns physical key mapping for a given physical key code or Tamil character.
 */
export function getPhysicalKeyMapping(input: string): PhysicalKeyMapping | undefined {
  const code = normalizePhysicalCode(input);
  if (!code) return undefined;
  return TAMIL99_PHYSICAL_KEY_MAP[code];
}

export interface KeystrokeGestures {
  leftGesture: HandGestureId;
  rightGesture: HandGestureId;
  activeFinger: FingerId;
  requiresShift: boolean;
  shiftCode?: 'ShiftLeft' | 'ShiftRight';
}

/**
 * Resolves the precise dual-hand gesture IDs for an expected or active keystroke.
 * Handles single-key strikes as well as cross-hand Shift combos.
 */
export function resolveGesturesForKeystroke(
  keyInput: string,
  requiresShift = false
): KeystrokeGestures {
  const mapping = getPhysicalKeyMapping(keyInput);

  if (!mapping) {
    return {
      leftGesture: 'hand-neutral-left',
      rightGesture: 'hand-neutral-right',
      activeFinger: 'thumb',
      requiresShift: false,
    };
  }

  // Case 1: Simple key press without Shift
  if (!requiresShift) {
    if (mapping.hand === 'left') {
      return {
        leftGesture: mapping.gestureId,
        rightGesture: 'hand-neutral-right',
        activeFinger: mapping.finger,
        requiresShift: false,
      };
    } else {
      return {
        leftGesture: 'hand-neutral-left',
        rightGesture: mapping.gestureId,
        activeFinger: mapping.finger,
        requiresShift: false,
      };
    }
  }

  // Case 2: Shifted key combination
  // Touch typing rule: Use opposite hand Shift key
  if (mapping.hand === 'left') {
    // Left-hand target key requires Right Shift (right pinky)
    return {
      leftGesture: mapping.gestureId,
      rightGesture: 'hand-shift-right',
      activeFinger: mapping.finger,
      requiresShift: true,
      shiftCode: 'ShiftRight',
    };
  } else {
    // Right-hand target key requires Left Shift (left pinky)
    return {
      leftGesture: 'hand-shift-left',
      rightGesture: mapping.gestureId,
      activeFinger: mapping.finger,
      requiresShift: true,
      shiftCode: 'ShiftLeft',
    };
  }
}
