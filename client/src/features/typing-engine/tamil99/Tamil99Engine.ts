/**
 * Tamil99Engine.ts
 *
 * Deterministic, rule-driven Tamil99 IME Engine.
 * Implements official INFITT Tamil99 specifications and composition rules 1-8.
 * Maintains a physical keystroke history stack for exact reversible backspace undo.
 */

import {
  TAMIL_PULLI,
  TAMIL99_VOWEL_KEYS,
  TAMIL99_MATRA_MAP,
  TAMIL99_CONSONANT_KEYS,
  TAMIL99_SHIFT_KEYS,
  MELLINAM_VALLINAM_PAIRS,
} from './tamil99Constants';

export type CompositionPhase =
  | 'IDLE'               // Fresh start, after space/punct/vowel
  | 'BARE_CONSONANT'     // Consonant waiting for vowel/pulli/repeat
  | 'PAIR_OUTPUT';       // Output of Rule 4 or Rule 5 waiting for vowel (Rule 7)

export interface EngineInternalState {
  phase: CompositionPhase;
  lastConsonantCode: string | null;  // Physical code of the active consonant
  lastConsonantChar: string | null;  // Tamil character of the active consonant
  repeatCount: number;               // Number of times identical consonant was pressed
}

export interface HistoryEntry {
  text: string;
  state: EngineInternalState;
  code: string;
}

export class Tamil99Engine {
  private _text: string = '';
  private _state: EngineInternalState = {
    phase: 'IDLE',
    lastConsonantCode: null,
    lastConsonantChar: null,
    repeatCount: 0,
  };
  private _history: HistoryEntry[] = [];
  private _physicalKeystrokes: number = 0;

  constructor() {
    this.reset();
  }

  public reset(): void {
    this._text = '';
    this._state = {
      phase: 'IDLE',
      lastConsonantCode: null,
      lastConsonantChar: null,
      repeatCount: 0,
    };
    this._history = [];
    this._physicalKeystrokes = 0;
  }

  public get text(): string {
    return this._text;
  }

  public get physicalKeystrokes(): number {
    return this._physicalKeystrokes;
  }

  public get history(): ReadonlyArray<HistoryEntry> {
    return this._history;
  }

  public get state(): Readonly<EngineInternalState> {
    return { ...this._state };
  }

  /**
   * Process a physical key down event using event.code + shiftKey.
   * Completely independent of OS keyboard layout or Caps Lock.
   */
  public handleKeyDown(code: string, shift: boolean = false): { text: string; changed: boolean } {
    // ── Handle Backspace ──
    if (code === 'Backspace') {
      return this.handleBackspace();
    }

    // ── Handle Space ──
    if (code === 'Space') {
      this.pushHistory(code);
      this._text += ' ';
      this._state = {
        phase: 'IDLE',
        lastConsonantCode: null,
        lastConsonantChar: null,
        repeatCount: 0,
      };
      this._physicalKeystrokes++;
      return { text: this._text, changed: true };
    }

    // ── Handle Shift Layer (Grantha, Aytham & Shifted Punctuation) ──
    if (shift) {
      const shiftChar = TAMIL99_SHIFT_KEYS[code];
      if (shiftChar) {
        this.pushHistory(code);
        this._text += shiftChar;
        this._state = {
          phase: 'IDLE',
          lastConsonantCode: null,
          lastConsonantChar: null,
          repeatCount: 0,
        };
        this._physicalKeystrokes++;
        return { text: this._text, changed: true };
      }

      // Handle standard shifted punctuation / symbols (e.g. Slash -> ?, Digit1 -> !)
      const shiftPunctuation = this.resolvePunctuationOrDigit(code, true);
      if (shiftPunctuation) {
        this.pushHistory(code);
        this._text += shiftPunctuation;
        this._state = {
          phase: 'IDLE',
          lastConsonantCode: null,
          lastConsonantChar: null,
          repeatCount: 0,
        };
        this._physicalKeystrokes++;
        return { text: this._text, changed: true };
      }

      return { text: this._text, changed: false };
    }

    // ── Handle Consonants ──
    const consonant = TAMIL99_CONSONANT_KEYS[code];
    if (consonant) {
      return this.processConsonant(code, consonant);
    }

    // ── Handle Vowels ──
    const independentVowel = TAMIL99_VOWEL_KEYS[code];
    if (independentVowel) {
      return this.processVowel(code, independentVowel);
    }

    // ── Handle Explicit Pulli (KeyF) ──
    if (code === 'KeyF') {
      return this.processPulli(code);
    }

    // ── Handle standard punctuation / digits ──
    const punctuation = this.resolvePunctuationOrDigit(code, false);
    if (punctuation) {
      this.pushHistory(code);
      this._text += punctuation;
      this._state = {
        phase: 'IDLE',
        lastConsonantCode: null,
        lastConsonantChar: null,
        repeatCount: 0,
      };
      this._physicalKeystrokes++;
      return { text: this._text, changed: true };
    }

    return { text: this._text, changed: false };
  }

  /**
   * Reversible Backspace undo: pops the last physical keystroke state.
   */
  public handleBackspace(): { text: string; changed: boolean } {
    if (this._history.length === 0) {
      if (this._text.length > 0) {
        this._text = '';
        return { text: this._text, changed: true };
      }
      return { text: this._text, changed: false };
    }

    const previous = this._history.pop()!;
    this._text = previous.text;
    this._state = { ...previous.state };
    if (this._physicalKeystrokes > 0) {
      this._physicalKeystrokes--;
    }
    return { text: this._text, changed: true };
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Core Tamil99 Composition Logic
  // ─────────────────────────────────────────────────────────────────────────────

  private processConsonant(code: string, consonant: string): { text: string; changed: boolean } {
    this.pushHistory(code);
    this._physicalKeystrokes++;

    // ── Rule 4 & Rule 8: Repeated Identical Consonants ──
    if (this._state.phase === 'BARE_CONSONANT' && this._state.lastConsonantCode === code) {
      const count = this._state.repeatCount + 1;

      if (count === 2) {
        // Rule 4: Second press -> pulli on first consonant + second consonant bare (e.g. h,h -> க்க)
        // Remove the bare consonant previously added and append: consonant + pulli + consonant
        this._text = this._text.slice(0, -this._state.lastConsonantChar!.length) +
          this._state.lastConsonantChar + TAMIL_PULLI + consonant;

        this._state = {
          phase: 'PAIR_OUTPUT',
          lastConsonantCode: code,
          lastConsonantChar: consonant,
          repeatCount: 2,
        };
        return { text: this._text, changed: true };
      } else if (count === 3) {
        // Rule 8: 3rd press -> e-Kalappai / NHM standard: க்க + க -> க்கக
        this._text += consonant;
        this._state = {
          phase: 'BARE_CONSONANT',
          lastConsonantCode: code,
          lastConsonantChar: consonant,
          repeatCount: 3,
        };
        return { text: this._text, changed: true };
      } else if (count === 4) {
        // Rule 8: 4th press -> e-Kalappai / NHM standard: க்கக + க -> க்கக்க
        this._text = this._text.slice(0, -consonant.length) +
          consonant + TAMIL_PULLI + consonant;

        this._state = {
          phase: 'PAIR_OUTPUT',
          lastConsonantCode: code,
          lastConsonantChar: consonant,
          repeatCount: 4,
        };
        return { text: this._text, changed: true };
      }
    }

    // ── Rule 5: Mellinam + Vallinam pair auto-pulli (e.g. b,h -> ங்க) ──
    if (
      this._state.phase === 'BARE_CONSONANT' &&
      this._state.lastConsonantCode &&
      MELLINAM_VALLINAM_PAIRS[this._state.lastConsonantCode]?.vallinamCode === code
    ) {
      const pair = MELLINAM_VALLINAM_PAIRS[this._state.lastConsonantCode];
      // Replace previous bare mellinam with: mellinam + pulli + vallinam
      this._text = this._text.slice(0, -pair.mellinamChar.length) +
        pair.mellinamChar + TAMIL_PULLI + pair.vallinamChar;

      this._state = {
        phase: 'PAIR_OUTPUT',
        lastConsonantCode: code,
        lastConsonantChar: pair.vallinamChar,
        repeatCount: 1,
      };
      return { text: this._text, changed: true };
    }

    // Default: New bare consonant
    this._text += consonant;
    this._state = {
      phase: 'BARE_CONSONANT',
      lastConsonantCode: code,
      lastConsonantChar: consonant,
      repeatCount: 1,
    };
    return { text: this._text, changed: true };
  }

  private processVowel(code: string, independentVowel: string): { text: string; changed: boolean } {
    this.pushHistory(code);
    this._physicalKeystrokes++;

    // ── Rule 1: Consonant (bare) + Vowel Key (not KeyA) -> Consonant + Matra ──
    if (this._state.phase === 'BARE_CONSONANT' && code !== 'KeyA') {
      const matra = TAMIL99_MATRA_MAP[code];
      if (matra) {
        this._text += matra;
        this._state = {
          phase: 'IDLE',
          lastConsonantCode: null,
          lastConsonantChar: null,
          repeatCount: 0,
        };
        return { text: this._text, changed: true };
      }
    }

    // ── Rule 2: Consonant (bare) + KeyA ('அ') -> Consonant remains unchanged (inherent 'a') ──
    if (this._state.phase === 'BARE_CONSONANT' && code === 'KeyA') {
      // Consonant remains unchanged, but transitions to IDLE so subsequent vowels are independent
      this._state = {
        phase: 'IDLE',
        lastConsonantCode: null,
        lastConsonantChar: null,
        repeatCount: 0,
      };
      return { text: this._text, changed: true };
    }

    // ── Rule 7: Vowel after Rule 4 / Rule 5 output -> attaches to the LAST consonant ──
    if (this._state.phase === 'PAIR_OUTPUT') {
      if (code === 'KeyA') {
        // Inherent 'a' attaches; consonant remains bare in pair
        this._state = {
          phase: 'IDLE',
          lastConsonantCode: null,
          lastConsonantChar: null,
          repeatCount: 0,
        };
        return { text: this._text, changed: true };
      }

      const matra = TAMIL99_MATRA_MAP[code];
      if (matra) {
        this._text += matra;
        this._state = {
          phase: 'IDLE',
          lastConsonantCode: null,
          lastConsonantChar: null,
          repeatCount: 0,
        };
        return { text: this._text, changed: true };
      }
    }

    // ── Rule 6: Vowel when not after a bare consonant -> Independent Vowel ──
    this._text += independentVowel;
    this._state = {
      phase: 'IDLE',
      lastConsonantCode: null,
      lastConsonantChar: null,
      repeatCount: 0,
    };
    return { text: this._text, changed: true };
  }

  private processPulli(code: string): { text: string; changed: boolean } {
    this.pushHistory(code);
    this._physicalKeystrokes++;

    // ── Rule 3: Consonant + Pulli -> Consonant + Pulli (Mei) ──
    if (this._state.phase === 'BARE_CONSONANT') {
      this._text += TAMIL_PULLI;
      this._state = {
        phase: 'IDLE',
        lastConsonantCode: null,
        lastConsonantChar: null,
        repeatCount: 0,
      };
      return { text: this._text, changed: true };
    }

    // If pressed on empty or non-consonant, simply emit pulli
    this._text += TAMIL_PULLI;
    this._state = {
      phase: 'IDLE',
      lastConsonantCode: null,
      lastConsonantChar: null,
      repeatCount: 0,
    };
    return { text: this._text, changed: true };
  }

  private resolvePunctuationOrDigit(code: string, shift: boolean = false): string | null {
    if (shift) {
      const shiftPunctuationMap: Record<string, string> = {
        Slash: '?',
        Digit1: '!',
        Digit2: '@',
        Digit3: '#',
        Digit4: '$',
        Digit5: '%',
        Digit6: '^',
        Digit7: '&',
        Digit8: '*',
        Digit9: '(',
        Digit0: ')',
        Minus: '_',
        Equal: '+',
        Semicolon: ':',
        Quote: '"',
        Comma: '<',
        Period: '>',
        Backquote: '~',
        Backslash: '|',
        BracketLeft: '{',
        BracketRight: '}',
      };
      if (shiftPunctuationMap[code]) return shiftPunctuationMap[code];
      const directShiftLiterals = new Set([
        '?', '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '_', '+', ':', '"', '<', '>', '~', '|', '{', '}',
      ]);
      return directShiftLiterals.has(code) ? code : null;
    }

    const basePunctuationMap: Record<string, string> = {
      Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4', Digit5: '5',
      Digit6: '6', Digit7: '7', Digit8: '8', Digit9: '9', Digit0: '0',
      Minus: '-', Equal: '=', Comma: ',', Period: '.',
      Backquote: '`', Backslash: '\\',
    };
    if (basePunctuationMap[code]) return basePunctuationMap[code];

    const directBaseLiterals = new Set([
      '?', '!', ',', '.', '-', '=', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0',
      '`', '\\', ':', '"', '<', '>',
    ]);
    return directBaseLiterals.has(code) ? code : null;
  }

  private pushHistory(code: string): void {
    this._history.push({
      text: this._text,
      state: { ...this._state },
      code,
    });
  }

  /**
   * Prefix-aware validation helper:
   * Returns true if typedText is equal to or an in-progress prefix of targetText.
   */
  public static isPrefixMatch(typed: string, target: string): boolean {
    if (!typed) return true;
    if (typed === target) return true;
    return target.startsWith(typed);
  }
}
