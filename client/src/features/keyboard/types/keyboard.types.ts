import type { KeyboardLayout, KeyDefinition } from '@languages/types';

/** Props passed to VirtualKeyboard */
export interface VirtualKeyboardProps {
  /** The language layout to render */
  layout: KeyboardLayout;
  /** Key to highlight (physical key code, e.g. "a", "KeyA", or raw char) */
  highlightKey?: string;
  /** If true, show shift-layer characters as primary */
  showShift?: boolean;
  /** Override font family for the language characters */
  fontFamily?: string;
}

/** Props for an individual rendered key cell */
export interface KeyCellProps {
  definition: KeyDefinition;
  isHighlighted: boolean;
  showShift: boolean;
  fontFamily: string;
}
