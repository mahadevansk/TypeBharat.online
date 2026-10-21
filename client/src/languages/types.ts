// ─────────────────────────────────────────────────────────────────────────────
// Core types for the pluggable language registry.
// Adding a new language only requires:
//  1. Implementing LanguageDefinition
//  2. Calling registry.register(definition)
// No other code changes needed.
// ─────────────────────────────────────────────────────────────────────────────

/** A single key on the virtual keyboard. */
export interface KeyDefinition {
  /** Physical keyboard key code (e.g. "KeyA", "Digit1") */
  key: string;
  /** Character produced in normal (unshifted) state */
  normal: string;
  /** Character produced when Shift is held */
  shift?: string;
}

/** One row of keys in a keyboard layout */
export type KeyboardRow = KeyDefinition[];

/** Full keyboard layout data for a language */
export interface KeyboardLayout {
  /** Unique identifier: e.g. "tamil-99", "hindi-inscript" */
  id: string;
  /** Human-readable name: e.g. "Tamil 99" */
  name: string;
  /** ISO 639-1 language code: e.g. "ta", "hi", "kn" */
  language: string;
  /** Layout version for change tracking */
  version: string;
  /** Three rows of keys (row1 = top number row, row2 = QWERTY row, row3 = ASDF row) */
  rows: [KeyboardRow, KeyboardRow, KeyboardRow];
  /** Flat key→character map for fast lookup during typing engine validation */
  mappings: Record<string, string>;
}

/** A practice text for a given difficulty level */
export interface PracticeText {
  id: string;
  title: string;
  text: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  description?: string;
}

/** Full definition of a supported language — implement this to onboard a new language */
export interface LanguageDefinition {
  /** ISO 639-1 code */
  code: string;
  /** English name */
  name: string;
  /** Native script name */
  nativeName: string;
  /** CSS font-family string (used in inline styles) */
  fontFamily: string;
  /** Tailwind/CSS class name for the language font (e.g. 'font-tamil') */
  fontClass: string;
  /** The primary keyboard layout for this language */
  layout: KeyboardLayout;
  /** Speed test sample texts */
  speedTestTexts: string[];
  /** Structured practice texts for the tutorial */
  practiceTexts: PracticeText[];
}
