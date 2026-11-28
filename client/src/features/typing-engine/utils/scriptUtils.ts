/**
 * scriptUtils.ts — Unicode utilities for Indian script handling.
 *
 * Indian scripts are complex: a single "character" visible to the user
 * may be composed of multiple Unicode codepoints (base consonant + matra + virama etc.)
 * These utilities help us work at the grapheme cluster level, not codepoint level.
 */

// ─── Unicode ranges for detecting script characters ───────────────────────────

/** Tamil Unicode block: U+0B80–U+0BFF */
const TAMIL_BLOCK = /[\u0B80-\u0BFF]/;
/** Devanagari Unicode block (Hindi, Marathi): U+0900–U+097F */
const DEVANAGARI_BLOCK = /[\u0900-\u097F]/;
/** Kannada Unicode block: U+0C80–U+0CFF */
const KANNADA_BLOCK = /[\u0C80-\u0CFF]/;

// ─── Virama / Pulli detection ─────────────────────────────────────────────────

/** Tamil pulli (virama equivalent) — U+0BCD */
export const TAMIL_PULLI = '\u0BCD';
/** Hindi/Devanagari halant (virama) — U+094D */
export const HINDI_VIRAMA = '\u094D';
/** Kannada virama — U+0CCD */
export const KANNADA_VIRAMA = '\u0CCD';

const VIRAMAS = new Set([TAMIL_PULLI, HINDI_VIRAMA, KANNADA_VIRAMA]);

export function isVirama(char: string): boolean {
  return VIRAMAS.has(char);
}

// ─── Matra (dependent vowel sign) detection ───────────────────────────────────

/**
 * Returns true if the character is a dependent vowel sign (matra/vowel sign)
 * that attaches to a preceding consonant in any of our supported scripts.
 */
export function isMatra(char: string): boolean {
  const cp = char.codePointAt(0) ?? 0;
  return (
    // Tamil vowel signs: U+0BBE–U+0BCD
    (cp >= 0x0BBE && cp <= 0x0BCD) ||
    // Devanagari vowel signs: U+093A–U+094D
    (cp >= 0x093A && cp <= 0x094D) ||
    // Devanagari combining marks: U+0900–U+0903
    (cp >= 0x0900 && cp <= 0x0903) ||
    // Kannada vowel signs: U+0CBE–U+0CCD
    (cp >= 0x0CBE && cp <= 0x0CCD) ||
    // Kannada combining marks: U+0C82–U+0C83
    (cp >= 0x0C82 && cp <= 0x0C83)
  );
}

export function isIndianScript(char: string): boolean {
  return (
    TAMIL_BLOCK.test(char) ||
    DEVANAGARI_BLOCK.test(char) ||
    KANNADA_BLOCK.test(char)
  );
}

// ─── Grapheme cluster utilities ───────────────────────────────────────────────

let segmenter: Intl.Segmenter | null = null;

function getSegmenter(): Intl.Segmenter | null {
  if (!segmenter && typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  }
  return segmenter;
}

/**
 * Split text into grapheme clusters (visible characters) using Intl.Segmenter.
 * Falls back to Array.from (which splits on codepoints, not clusters) if unavailable.
 */
export function splitGraphemes(text: string): string[] {
  const seg = getSegmenter();
  if (seg) {
    return [...seg.segment(text)].map((s) => s.segment);
  }
  // Fallback: codepoint-based split (less accurate for conjunct consonants)
  return [...text];
}

/**
 * Count grapheme clusters in a string.
 * Used for accurate WPM calculation in Indian scripts.
 */
export function countGraphemes(text: string): number {
  return splitGraphemes(text).length;
}

/**
 * Remove the last grapheme cluster from a string.
 * Handles multi-codepoint sequences like consonant + matra correctly.
 * This is the correct Backspace behavior for Indian scripts.
 */
export function removeLastGrapheme(text: string): string {
  if (!text) return '';
  const graphemes = splitGraphemes(text);
  graphemes.pop();
  return graphemes.join('');
}

// ─── WPM + Accuracy ───────────────────────────────────────────────────────────

/**
 * Calculate WPM for Indian scripts.
 * Standard: 1 word = 5 grapheme clusters (ISTM / CDAC standard).
 *
 * @param typedText - the text typed by the user
 * @param durationMs - elapsed time in milliseconds
 */
export function calculateWpm(typedText: string, durationMs: number): number {
  if (durationMs <= 0) return 0;
  const graphemes = countGraphemes(typedText.trim());
  const words = graphemes / 5; // 5 grapheme clusters per "word"
  const minutes = durationMs / 60_000;
  return Math.round(words / minutes);
}

/**
 * Calculate accuracy: percentage of correctly typed grapheme clusters.
 * Compares typed graphemes against target graphemes position by position.
 *
 * @param target - the target text the user should type
 * @param typed  - what the user actually typed
 */
export function calculateAccuracy(target: string, typed: string): number {
  if (!typed) return 100;
  const targetGraphemes = splitGraphemes(target);
  const typedGraphemes = splitGraphemes(typed);
  const compareLength = Math.min(targetGraphemes.length, typedGraphemes.length);

  let correct = 0;
  for (let i = 0; i < compareLength; i++) {
    if (targetGraphemes[i] === typedGraphemes[i]) correct++;
  }
  // Penalize extra characters typed beyond the target
  const total = Math.max(targetGraphemes.length, typedGraphemes.length);
  return total === 0 ? 100 : Math.round((correct / total) * 100);
}

/**
 * Normalize text to NFC (Canonical Decomposition, Canonical Composition).
 * All typed and compared text must be NFC-normalized for correct comparison.
 */
export function normalizeNFC(text: string): string {
  return text.normalize('NFC');
}

// ─── Character comparison (ignoring non-semantic zero-width chars) ─────────────
const ZERO_WIDTH_CHARS = /[\u200B\uFEFF]/g;

export function stripZeroWidth(text: string): string {
  return text.replace(ZERO_WIDTH_CHARS, '');
}

export interface ClusterProgress {
  completedCount: number;
  inProgressIndex: number | null;
  activeClusterIndex: number;
}

/**
 * Computes cluster-by-cluster matching between typed text and target graphemes.
 * Correctly distinguishes between:
 * - Completed clusters (all keys entered)
 * - In-progress compound clusters (e.g. base 'ம' entered, waiting for '்' or 'ா')
 * - Active cluster (waiting for first key)
 */
export function getClusterProgress(
  targetGraphemes: string[],
  typedText: string
): ClusterProgress {
  let matchedCount = 0;
  let reconstructed = '';
  let inProgressIdx: number | null = null;

  for (let i = 0; i < targetGraphemes.length; i++) {
    const cluster = targetGraphemes[i];
    const targetWithCluster = reconstructed + cluster;

    if (typedText.startsWith(targetWithCluster)) {
      matchedCount = i + 1;
      reconstructed = targetWithCluster;
    } else {
      const remainingTyped = typedText.slice(reconstructed.length);
      if (remainingTyped.length > 0 && cluster.startsWith(remainingTyped)) {
        inProgressIdx = i;
      }
      break;
    }
  }

  const activeClusterIndex = inProgressIdx !== null ? inProgressIdx : matchedCount;

  return {
    completedCount: matchedCount,
    inProgressIndex: inProgressIdx,
    activeClusterIndex,
  };
}
