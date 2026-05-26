import type { KeyboardLayout } from '@languages/types';
import { normalizeNFC, removeLastGrapheme } from '../utils/scriptUtils';

/**
 * InputEngine — the core in-browser IME for Indian language typing.
 *
 * Intercepts keyboard events and maps physical key presses to Indian
 * script Unicode characters using the active KeyboardLayout's mappings.
 *
 * Works entirely in the browser — no OS keyboard layout changes needed.
 *
 * Usage:
 *   const engine = new InputEngine(tamilLayout);
 *   engine.onTextChange = (text) => setState(text);
 *   // Wire to a <textarea> or <div contenteditable>:
 *   textarea.addEventListener('keydown', (e) => engine.handleKeyDown(e));
 *
 * For React, use the useInputEngine hook instead.
 */
export class InputEngine {
  private layout: KeyboardLayout;
  private _text: string = '';
  private _isShift: boolean = false;

  /** Called whenever the typed text changes */
  onTextChange?: (text: string) => void;
  /** Called when the user presses Enter (e.g., to submit) */
  onSubmit?: (text: string) => void;

  constructor(layout: KeyboardLayout) {
    this.layout = layout;
  }

  get text(): string {
    return this._text;
  }

  /** Switch to a new keyboard layout (when user changes language) */
  setLayout(layout: KeyboardLayout): void {
    this.layout = layout;
  }

  /** Reset the typed text (e.g., when starting a new exercise) */
  reset(): void {
    this._text = '';
    this.onTextChange?.('');
  }

  /** Programmatically set the text (e.g., for loading saved draft) */
  setText(text: string): void {
    this._text = normalizeNFC(text);
    this.onTextChange?.(this._text);
  }

  /**
   * Main entry point — attach to keydown event on the typing area.
   * Call e.preventDefault() for all character-producing keys to stop
   * the browser's default input behavior.
   */
  handleKeyDown(e: KeyboardEvent | React.KeyboardEvent): void {
    const key = e.key;

    // ── Pass-through modifier combinations (Ctrl+C, Ctrl+V, etc.) ──
    if (e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }

    // ── Shift state tracking ──
    if (key === 'Shift') {
      this._isShift = true;
      return;
    }

    // ── Special keys ──
    if (key === 'Backspace') {
      e.preventDefault();
      this._text = removeLastGrapheme(this._text);
      this.onTextChange?.(this._text);
      return;
    }

    if (key === 'Enter') {
      e.preventDefault();
      this.onSubmit?.(this._text);
      return;
    }

    if (key === 'Tab') {
      e.preventDefault();
      return; // Ignore tab in typing area
    }

    // ── Dead keys / compose sequences — let the browser handle these natively ──
    if (key === 'Dead') {
      return;
    }

    // ── Space bar ──
    if (key === ' ') {
      e.preventDefault();
      this._text += ' ';
      this.onTextChange?.(this._text);
      return;
    }

    // ── Arrow keys, Home, End, Page Up/Down — navigation, pass through ──
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(key)) {
      return;
    }

    // ── Function keys — ignore ──
    if (key.startsWith('F') && key.length <= 3 && !isNaN(parseInt(key.slice(1)))) {
      return;
    }

    // ── Escape — clear text ──
    if (key === 'Escape') {
      e.preventDefault();
      return;
    }

    // ── Produce a character from the layout mapping ──
    e.preventDefault();
    const char = this.resolveChar(key);
    if (char) {
      this._text = normalizeNFC(this._text + char);
      this.onTextChange?.(this._text);
    }
  }

  handleKeyUp(e: KeyboardEvent | React.KeyboardEvent): void {
    if (e.key === 'Shift') {
      this._isShift = false;
    }
  }

  /**
   * Resolve what character a physical key produces in the current layout.
   * Looks up both the lowercase (normal) and uppercase (shift) forms.
   *
   * @param physicalKey — the value from e.key (e.g. "a", "A", "1", "!")
   * @returns the Indian script character, or empty string if unmapped
   */
  resolveChar(physicalKey: string): string {
    // Try the key directly first (handles single-char e.key values)
    const directLookup = this.layout.mappings[physicalKey];
    if (directLookup !== undefined) return directLookup;

    // If shift is active, try uppercase version
    if (this._isShift) {
      const shiftLookup = this.layout.mappings[physicalKey.toUpperCase()];
      if (shiftLookup !== undefined) return shiftLookup;
    }

    // Try lowercase
    const lowerLookup = this.layout.mappings[physicalKey.toLowerCase()];
    if (lowerLookup !== undefined) return lowerLookup;

    return '';
  }

  /** Get the current shift state */
  get isShiftActive(): boolean {
    return this._isShift;
  }
}
