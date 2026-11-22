/**
 * tamil99Constants.ts
 *
 * Authoritative INFITT / Tamil Nadu Government Tamil99 keyboard standard.
 * Reference: Tamil Virtual Academy & INFITT Tamil99 Specifications.
 */

export type PhysicalKeyCode =
  | 'KeyA' | 'KeyB' | 'KeyC' | 'KeyD' | 'KeyE' | 'KeyF' | 'KeyG' | 'KeyH' | 'KeyI' | 'KeyJ'
  | 'KeyK' | 'KeyL' | 'KeyM' | 'KeyN' | 'KeyO' | 'KeyP' | 'KeyQ' | 'KeyR' | 'KeyS' | 'KeyT'
  | 'KeyU' | 'KeyV' | 'KeyW' | 'KeyX' | 'KeyY' | 'KeyZ'
  | 'Digit1' | 'Digit2' | 'Digit3' | 'Digit4' | 'Digit5' | 'Digit6' | 'Digit7' | 'Digit8' | 'Digit9' | 'Digit0'
  | 'Minus' | 'Equal' | 'BracketLeft' | 'BracketRight' | 'Backslash'
  | 'Backquote' | 'Semicolon' | 'Quote' | 'Comma' | 'Period' | 'Slash' | 'Space' | 'Backspace' | 'Enter' | 'Tab';

export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export interface KeyDefinition {
  code: PhysicalKeyCode;
  charKey: string;     // QWERTY label (e.g. 'a', 'h', '[')
  base: string;        // Tamil base character (e.g. 'அ', 'க')
  shift?: string;      // Tamil shift character (e.g. 'ஸ', 'ஃ')
  finger: FingerId;
  row: number;         // 0: Number, 1: Top, 2: Home, 3: Bottom
}

export const TAMIL_PULLI = '\u0BCD'; // ்

/**
 * Vowel key to independent vowel character.
 */
export const TAMIL99_VOWEL_KEYS: Record<string, string> = {
  KeyA: '\u0B85', // அ
  KeyQ: '\u0B86', // ஆ
  KeyS: '\u0B87', // இ
  KeyW: '\u0B88', // ஈ
  KeyD: '\u0B89', // உ
  KeyE: '\u0B8A', // ஊ
  KeyG: '\u0B8E', // எ
  KeyT: '\u0B8F', // ஏ
  KeyR: '\u0B90', // ஐ
  KeyC: '\u0B92', // ஒ
  KeyX: '\u0B93', // ஓ
  KeyZ: '\u0B94', // ஔ
};

/**
 * Vowel key to dependent vowel sign (matra).
 * Note: KeyA ('அ') is the inherent vowel and produces NO matra (bare consonant remains unchanged).
 */
export const TAMIL99_MATRA_MAP: Record<string, string> = {
  KeyQ: '\u0BBE', // ா
  KeyS: '\u0BBF', // ி
  KeyW: '\u0BC0', // ீ
  KeyD: '\u0BC1', // ு
  KeyE: '\u0BC2', // ூ
  KeyG: '\u0BC6', // ெ
  KeyT: '\u0BC7', // ே
  KeyR: '\u0BC8', // ை
  KeyC: '\u0BCA', // ொ
  KeyX: '\u0BCB', // ோ
  KeyZ: '\u0BCC', // ௌ
};

/**
 * Consonants in Tamil99 layout:
 * Vallinam:  h(க), [(ச), o(ட), l(த), j(ப), u(ற)
 * Mellinam:  b(ங), ](ஞ), p(ண), ;(ந), k(ம), i(ன)
 * Idaiyinam: '(ய), m(ர), n(ல), v(வ), /(ழ), y(ள)
 */
export const TAMIL99_CONSONANT_KEYS: Record<string, string> = {
  // Vallinam
  KeyH: '\u0B95',         // க
  BracketLeft: '\u0B9A',  // ச
  KeyO: '\u0B9F',         // ட
  KeyL: '\u0BA4',         // த
  KeyJ: '\u0BAA',         // ப
  KeyU: '\u0BB1',         // ற

  // Mellinam
  KeyB: '\u0B99',         // ங
  BracketRight: '\u0B9E', // ஞ
  KeyP: '\u0BA3',         // ண
  Semicolon: '\u0BA8',    // ந
  KeyK: '\u0BAE',         // ம
  KeyI: '\u0BA9',         // ன

  // Idaiyinam
  Quote: '\u0BAF',        // ய
  KeyM: '\u0BB0',         // ர
  KeyN: '\u0BB2',         // ல
  KeyV: '\u0BB5',         // வ
  Slash: '\u0BB4',        // ழ
  KeyY: '\u0BB3',         // ள
};

/**
 * Grantha and special characters (Shift layer):
 * Q: ஸ, W: ஷ, E: ஜ, R: ஹ, T: க்ஷ, Y: ஸ்ரீ, F: ஃ
 */
export const TAMIL99_SHIFT_KEYS: Record<string, string> = {
  KeyQ: '\u0BB8',                         // ஸ
  KeyW: '\u0BB7',                         // ஷ
  KeyE: '\u0B9C',                         // ஜ
  KeyR: '\u0BB9',                         // ஹ
  KeyT: '\u0B95\u0BCD\u0BB7',             // க்ஷ
  KeyY: '\u0BB8\u0BCD\u0BB0\u0BC0',       // ஸ்ரீ
  KeyF: '\u0B83',                         // ஃ (Aytham)
};

/**
 * Mellinam -> Vallinam pairs that trigger auto-pulli (Rule 5):
 * ங + க (b + h) -> ங்க
 * ஞ + ச (] + [) -> ஞ்ச
 * ண + ட (p + o) -> ண்ட
 * ந + த (; + l) -> ந்த
 * ம + ப (k + j) -> ம்ப
 * ன + ற (i + u) -> ன்ற
 */
export const MELLINAM_VALLINAM_PAIRS: Record<string, { vallinamCode: string; mellinamChar: string; vallinamChar: string }> = {
  KeyB: { vallinamCode: 'KeyH', mellinamChar: '\u0B99', vallinamChar: '\u0B95' },         // ங-க
  BracketRight: { vallinamCode: 'BracketLeft', mellinamChar: '\u0B9E', vallinamChar: '\u0B9A' }, // ஞ-ச
  KeyP: { vallinamCode: 'KeyO', mellinamChar: '\u0BA3', vallinamChar: '\u0B9F' },         // ண-ட
  Semicolon: { vallinamCode: 'KeyL', mellinamChar: '\u0BA8', vallinamChar: '\u0BA4' },    // ந-த
  KeyK: { vallinamCode: 'KeyJ', mellinamChar: '\u0BAE', vallinamChar: '\u0BAA' },         // ம-ப
  KeyI: { vallinamCode: 'KeyU', mellinamChar: '\u0BA9', vallinamChar: '\u0BB1' },         // ன-ற
};

/**
 * Complete ANSI 104-key physical layout mapping for Tamil99
 */
export const TAMIL99_KEY_DEFINITIONS: KeyDefinition[] = [
  // ── Number Row (Row 0) ──
  { code: 'Backquote', charKey: '`', base: '`', shift: '~', finger: 'left-pinky', row: 0 },
  { code: 'Digit1', charKey: '1', base: '1', shift: '!', finger: 'left-pinky', row: 0 },
  { code: 'Digit2', charKey: '2', base: '2', shift: '@', finger: 'left-ring', row: 0 },
  { code: 'Digit3', charKey: '3', base: '3', shift: '#', finger: 'left-middle', row: 0 },
  { code: 'Digit4', charKey: '4', base: '4', shift: '$', finger: 'left-index', row: 0 },
  { code: 'Digit5', charKey: '5', base: '5', shift: '%', finger: 'left-index', row: 0 },
  { code: 'Digit6', charKey: '6', base: '6', shift: '^', finger: 'right-index', row: 0 },
  { code: 'Digit7', charKey: '7', base: '7', shift: '&', finger: 'right-index', row: 0 },
  { code: 'Digit8', charKey: '8', base: '8', shift: '*', finger: 'right-middle', row: 0 },
  { code: 'Digit9', charKey: '9', base: '9', shift: '(', finger: 'right-ring', row: 0 },
  { code: 'Digit0', charKey: '0', base: '0', shift: ')', finger: 'right-pinky', row: 0 },
  { code: 'Minus', charKey: '-', base: '-', shift: '_', finger: 'right-pinky', row: 0 },
  { code: 'Equal', charKey: '=', base: '=', shift: '+', finger: 'right-pinky', row: 0 },

  // ── Top Row (Row 1) ──
  { code: 'KeyQ', charKey: 'q', base: 'ஆ', shift: 'ஸ', finger: 'left-pinky', row: 1 },
  { code: 'KeyW', charKey: 'w', base: 'ஈ', shift: 'ஷ', finger: 'left-ring', row: 1 },
  { code: 'KeyE', charKey: 'e', base: 'ஊ', shift: 'ஜ', finger: 'left-middle', row: 1 },
  { code: 'KeyR', charKey: 'r', base: 'ஐ', shift: 'ஹ', finger: 'left-index', row: 1 },
  { code: 'KeyT', charKey: 't', base: 'ஏ', shift: 'க்ஷ', finger: 'left-index', row: 1 },
  { code: 'KeyY', charKey: 'y', base: 'ள', shift: 'ஸ்ரீ', finger: 'right-index', row: 1 },
  { code: 'KeyU', charKey: 'u', base: 'ற', finger: 'right-index', row: 1 },
  { code: 'KeyI', charKey: 'i', base: 'ன', finger: 'right-middle', row: 1 },
  { code: 'KeyO', charKey: 'o', base: 'ட', finger: 'right-ring', row: 1 },
  { code: 'KeyP', charKey: 'p', base: 'ண', finger: 'right-pinky', row: 1 },
  { code: 'BracketLeft', charKey: '[', base: 'ச', shift: '{', finger: 'right-pinky', row: 1 },
  { code: 'BracketRight', charKey: ']', base: 'ஞ', shift: '}', finger: 'right-pinky', row: 1 },
  { code: 'Backslash', charKey: '\\', base: '\\', shift: '|', finger: 'right-pinky', row: 1 },

  // ── Home Row (Row 2) ──
  { code: 'KeyA', charKey: 'a', base: 'அ', finger: 'left-pinky', row: 2 },
  { code: 'KeyS', charKey: 's', base: 'இ', finger: 'left-ring', row: 2 },
  { code: 'KeyD', charKey: 'd', base: 'உ', finger: 'left-middle', row: 2 },
  { code: 'KeyF', charKey: 'f', base: '்', shift: 'ஃ', finger: 'left-index', row: 2 },
  { code: 'KeyG', charKey: 'g', base: 'எ', finger: 'left-index', row: 2 },
  { code: 'KeyH', charKey: 'h', base: 'க', finger: 'right-index', row: 2 },
  { code: 'KeyJ', charKey: 'j', base: 'ப', finger: 'right-index', row: 2 },
  { code: 'KeyK', charKey: 'k', base: 'ம', finger: 'right-middle', row: 2 },
  { code: 'KeyL', charKey: 'l', base: 'த', finger: 'right-ring', row: 2 },
  { code: 'Semicolon', charKey: ';', base: 'ந', shift: ':', finger: 'right-pinky', row: 2 },
  { code: 'Quote', charKey: "'", base: 'ய', shift: '"', finger: 'right-pinky', row: 2 },

  // ── Bottom Row (Row 3) ──
  { code: 'KeyZ', charKey: 'z', base: 'ஔ', finger: 'left-pinky', row: 3 },
  { code: 'KeyX', charKey: 'x', base: 'ஓ', finger: 'left-ring', row: 3 },
  { code: 'KeyC', charKey: 'c', base: 'ஒ', finger: 'left-middle', row: 3 },
  { code: 'KeyV', charKey: 'v', base: 'வ', finger: 'left-index', row: 3 },
  { code: 'KeyB', charKey: 'b', base: 'ங', finger: 'left-index', row: 3 },
  { code: 'KeyN', charKey: 'n', base: 'ல', finger: 'right-index', row: 3 },
  { code: 'KeyM', charKey: 'm', base: 'ர', finger: 'right-index', row: 3 },
  { code: 'Comma', charKey: ',', base: ',', shift: '<', finger: 'right-middle', row: 3 },
  { code: 'Period', charKey: '.', base: '.', shift: '>', finger: 'right-ring', row: 3 },
  { code: 'Slash', charKey: '/', base: 'ழ', shift: '?', finger: 'right-pinky', row: 3 },
];

export const FINGER_COLOR_MAP: Record<FingerId, { bg: string; border: string; text: string; name: string }> = {
  'left-pinky': { bg: 'bg-rose-100', border: 'border-rose-400', text: 'text-rose-700', name: 'Left Pinky' },
  'left-ring': { bg: 'bg-amber-100', border: 'border-amber-400', text: 'text-amber-700', name: 'Left Ring' },
  'left-middle': { bg: 'bg-emerald-100', border: 'border-emerald-400', text: 'text-emerald-700', name: 'Left Middle' },
  'left-index': { bg: 'bg-sky-100', border: 'border-sky-400', text: 'text-sky-700', name: 'Left Index' },
  'thumb': { bg: 'bg-purple-100', border: 'border-purple-400', text: 'text-purple-700', name: 'Thumb' },
  'right-index': { bg: 'bg-indigo-100', border: 'border-indigo-400', text: 'text-indigo-700', name: 'Right Index' },
  'right-middle': { bg: 'bg-teal-100', border: 'border-teal-400', text: 'text-teal-700', name: 'Right Middle' },
  'right-ring': { bg: 'bg-orange-100', border: 'border-orange-400', text: 'text-orange-700', name: 'Right Ring' },
  'right-pinky': { bg: 'bg-pink-100', border: 'border-pink-400', text: 'text-pink-700', name: 'Right Pinky' },
};
