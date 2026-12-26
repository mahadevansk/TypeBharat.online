import type { KeyboardLayout } from '@languages/types';
import { normalizeNFC, removeLastGrapheme } from '../utils/scriptUtils';
import { Tamil99Engine, type EngineInternalState } from '../tamil99/Tamil99Engine';

/**
 * InputEngine — the core in-browser IME for TypeBharat.
 *
 * Intercepts keyboard events using physical event.code to remain completely
 * independent of the user's OS keyboard layout and Caps Lock state.
 *
 * For Tamil99 ('tamil-99'), delegates composition to Tamil99Engine which
 * implements rules 1-8 and maintains a keystroke history stack for exact undo.
 *
 * For other Indian language layouts (e.g., InScript, KGP), performs layout
 * mapping with NFC normalization and grapheme-aware backspacing.
 */
export class InputEngine {
  private layout: KeyboardLayout;
  private tamil99Engine: Tamil99Engine;
  private _genericText: string = '';
  private _genericKeystrokes: number = 0;
  private _isShift: boolean = false;

  /** Called whenever the typed text changes */
  onTextChange?: (text: string) => void;
  /** Called when the user presses Enter (e.g., to submit) */
  onSubmit?: (text: string) => void;

  constructor(layout: KeyboardLayout) {
    this.layout = layout;
    this.tamil99Engine = new Tamil99Engine();
  }

  get text(): string {
    if (this.isTamil99) {
      return this.tamil99Engine.text;
    }
    return this._genericText;
  }

  get physicalKeystrokes(): number {
    if (this.isTamil99) {
      return this.tamil99Engine.physicalKeystrokes;
    }
    return this._genericKeystrokes;
  }

  get tamil99State(): EngineInternalState | undefined {
    return this.isTamil99 ? this.tamil99Engine.state : undefined;
  }

  private get isTamil99(): boolean {
    return this.layout.id === 'tamil-99' || this.layout.language === 'ta';
  }

  /** Switch to a new keyboard layout */
  setLayout(layout: KeyboardLayout): void {
    this.layout = layout;
  }

  /** Reset the typed text and composition state */
  reset(): void {
    this.tamil99Engine.reset();
    this._genericText = '';
    this._genericKeystrokes = 0;
    this.onTextChange?.('');
  }

  /** Silently revert the last keystroke without firing onTextChange. */
  revertLastKeystroke(): void {
    if (this.isTamil99) {
      this.tamil99Engine.handleBackspace();
    } else {
      this._genericText = removeLastGrapheme(this._genericText);
      if (this._genericKeystrokes > 0) {
        this._genericKeystrokes -= 1;
      }
    }
  }

  /** Programmatically set the text */
  setText(text: string): void {
    this.reset();
    if (this.isTamil99) {
      this.onTextChange?.(normalizeNFC(text));
    } else {
      this._genericText = normalizeNFC(text);
      this.onTextChange?.(this._genericText);
    }
  }

  /**
   * Main entry point — attach to keydown event on the typing area.
   */
  handleKeyDown(e: KeyboardEvent | React.KeyboardEvent): void {
    // ── Pass-through OS modifier shortcuts (Ctrl+C, Ctrl+A, Cmd+R, etc.) ──
    if (e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }

    // ── Ignore IME composition in progress (e.g. Japanese/Chinese IME active) ──
    const isComp =
      'isComposing' in e
        ? (e as KeyboardEvent).isComposing
        : Boolean(
            (e as unknown as { nativeEvent?: { isComposing?: boolean } }).nativeEvent
              ?.isComposing
          );
    if (isComp) {
      return;
    }

    // ── Shift state tracking ──
    if (e.key === 'Shift') {
      this._isShift = true;
      return;
    }

    // ── Enter key ──
    if (e.key === 'Enter') {
      e.preventDefault?.();
      this.onSubmit?.(this.text);
      return;
    }

    // ── Tab key ──
    if (e.key === 'Tab') {
      e.preventDefault?.();
      return;
    }

    // ── Escape key ──
    if (e.key === 'Escape') {
      e.preventDefault?.();
      return;
    }

    // ── Arrow keys & Navigation keys — pass through ──
    if (
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowRight' ||
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'Home' ||
      e.key === 'End' ||
      e.key === 'PageUp' ||
      e.key === 'PageDown'
    ) {
      return;
    }

    // ── Function keys F1-F12 ──
    if (e.key.startsWith('F') && e.key.length <= 3 && !isNaN(parseInt(e.key.slice(1)))) {
      return;
    }

    // ── Process Tamil99 using physical event.code ──
    if (this.isTamil99) {
      e.preventDefault?.();
      const code = e.code || this.fallbackCodeFromKey(e.key);
      const shift = e.shiftKey || this._isShift;

      const result = this.tamil99Engine.handleKeyDown(code, shift);
      if (result.changed) {
        this.onTextChange?.(this.tamil99Engine.text);
      }
      return;
    }

    // ── Generic Indian Layout Handling ──
    if (e.key === 'Backspace') {
      e.preventDefault?.();
      this._genericKeystrokes += 1;
      this._genericText = removeLastGrapheme(this._genericText);
      this.onTextChange?.(this._genericText);
      return;
    }

    if (e.key === ' ' || e.code === 'Space') {
      e.preventDefault?.();
      this._genericKeystrokes += 1;
      this._genericText += ' ';
      this.onTextChange?.(this._genericText);
      return;
    }

    // Single character input
    if (e.key.length === 1) {
      const isShift = e.shiftKey || this._isShift;
      const lookupKey = isShift ? e.key.toUpperCase() : e.key.toLowerCase();
      const mapped =
        this.layout.mappings?.[e.key] ??
        this.layout.mappings?.[lookupKey];

      if (mapped) {
        e.preventDefault?.();
        this._genericKeystrokes += 1;
        this._genericText = normalizeNFC(this._genericText + mapped);
        this.onTextChange?.(this._genericText);
        return;
      } else {
        // Fallback for unmapped characters
        e.preventDefault?.();
        this._genericKeystrokes += 1;
        this._genericText = normalizeNFC(this._genericText + e.key);
        this.onTextChange?.(this._genericText);
        return;
      }
    }
  }

  handleKeyUp(e: KeyboardEvent | React.KeyboardEvent): void {
    if (e.key === 'Shift') {
      this._isShift = false;
    }
  }

  /** Get the current shift state */
  get isShiftActive(): boolean {
    return this._isShift;
  }

  /**
   * Fallback for virtual or simulated events where e.code may not be populated
   */
  private fallbackCodeFromKey(key: string): string {
    if (key === 'Backspace') return 'Backspace';
    if (key === ' ') return 'Space';
    if (key.length === 1 && key >= 'a' && key <= 'z') {
      return `Key${key.toUpperCase()}`;
    }
    if (key.length === 1 && key >= 'A' && key <= 'Z') {
      return `Key${key}`;
    }
    if (key.length === 1 && key >= '0' && key <= '9') {
      return `Digit${key}`;
    }
    const special: Record<string, string> = {
      '[': 'BracketLeft',
      ']': 'BracketRight',
      ';': 'Semicolon',
      "'": 'Quote',
      ',': 'Comma',
      '.': 'Period',
      '/': 'Slash',
      '-': 'Minus',
      '=': 'Equal',
      '`': 'Backquote',
      '\\': 'Backslash',
    };
    return special[key] ?? key;
  }
}
