/**
 * Tamil99SvgKeyboard.tsx
 *
 * Authentic SVG Virtual Keyboard + Hand Guidance component for TypeIndia.io Tamil99.
 * Reuses the exact vector keyboard layout (keyboard.svg) and gesture linkage (hand.svg)
 * from the open-source vkeyboardhand package (MIT License by ayuday), with full Tamil99
 * script legends, Shift layer (Grantha/Aytham), and rainbow finger-zone coloring.
 */

import React, { useMemo, useRef, useEffect } from 'react';
import type { FingerId } from '../../typing-engine/tamil99/tamil99Constants';
import {
  resolveGesturesForKeystroke,
  normalizePhysicalCode,
  type HandGestureId,
} from '../../typing-engine/tamil99/fingerMapping';
import handSvgRaw from '../assets/hand.svg?raw';

export interface Tamil99SvgKeyboardProps {
  /** Target key from lesson engine (code like 'KeyH' or char like 'க' or ' ') */
  highlightKey?: string;
  /** Active pressed physical key codes */
  activeKeys?: string[];
  /** Whether the target key requires Shift */
  requiresShift?: boolean;
  /** Active finger override */
  activeFinger?: FingerId | null;
  /** Whether hand guidance is shown */
  showHands?: boolean;
  /** Hand guidance mode: 'overlay' (integrated over SVG keys) | 'below' (card below) | 'off' */
  handsMode?: 'overlay' | 'below' | 'off';
  /** Whether hand animation transitions are enabled */
  enableAnimation?: boolean;
  /** Active theme key color */
  accentColor?: 'cyan' | 'orange';
  /** Click key callback */
  onKeyClick?: (code: string) => void;
  className?: string;
}

interface SvgKeyDef {
  id: string; // e.g. 'letter-bg-q'
  code: string; // e.g. 'KeyQ'
  d: string;
  qwerty?: string;
  base?: string;
  shift?: string;
  label?: string; // for special keys
  finger: string; // 'lp', 'lr', 'lm', 'li', 'ri', 'rm', 'rr', 'rp', 'th'
  // Text coordinates
  textX: number;
  textY: number;
}

// Complete SVG key path definitions extracted from keyboard.svg
const SVG_KEYS: SvgKeyDef[] = [
  // ── Number Row (Row 0) ──
  { id: 'letter-bg-tilda', code: 'Backquote', d: 'M58.4,53.7c0,1.7-1.4,3-3,3H18.9c-1.6,0-3-1.3-3-3V18.3c0-1.7,1.3-3,3-3h36.5c1.6,0,3,1.3,3,3V53.7z', qwerty: '`', base: '`', shift: '~', finger: 'lp', textX: 38.65, textY: 36 },
  { id: 'letter-bg-1', code: 'Digit1', d: 'M103.4,53.7c0,1.7-1.3,3-3,3H63.9c-1.7,0-3-1.3-3-3V18.3c0-1.6,1.3-3,3-3h36.5c1.7,0,3,1.4,3,3V53.7z', qwerty: '1', base: '1', shift: '!', finger: 'lp', textX: 83.65, textY: 36 },
  { id: 'letter-bg-2', code: 'Digit2', d: 'M148.4,53.7c0,1.7-1.4,3-3,3h-36.5c-1.6,0-3-1.3-3-3V18.3c0-1.6,1.4-3,3-3h36.5c1.6,0,3,1.4,3,3V53.7z', qwerty: '2', base: '2', shift: '@', finger: 'lr', textX: 128.4, textY: 36 },
  { id: 'letter-bg-3', code: 'Digit3', d: 'M193.4,53.7c0,1.7-1.4,3-3,3h-36.5c-1.7,0-3-1.3-3-3V18.3c0-1.6,1.3-3,3-3h36.5c1.6,0,3,1.4,3,3V53.7z', qwerty: '3', base: '3', shift: '#', finger: 'lm', textX: 173.4, textY: 36 },
  { id: 'letter-bg-4', code: 'Digit4', d: 'M238.4,53.7c0,1.7-1.4,3-3,3H199c-1.7,0-3-1.3-3-3V18.3c0-1.7,1.3-3,3-3h36.5c1.6,0,3,1.3,3,3V53.7z', qwerty: '4', base: '4', shift: '$', finger: 'li', textX: 218.4, textY: 36 },
  { id: 'letter-bg-5', code: 'Digit5', d: 'M283.4,53.7c0,1.7-1.3,3-3,3h-36.5c-1.7,0-3-1.3-3-3V18.3c0-1.7,1.3-3,3-3h36.5c1.7,0,3,1.3,3,3V53.7z', qwerty: '5', base: '5', shift: '%', finger: 'li', textX: 263.4, textY: 36 },
  { id: 'letter-bg-6', code: 'Digit6', d: 'M328.4,53.7c0,1.7-1.3,3-3,3h-36.5c-1.6,0-3-1.3-3-3V18.3c0-1.7,1.4-3,3-3h36.5c1.7,0,3,1.3,3,3V53.7z', qwerty: '6', base: '6', shift: '^', finger: 'ri', textX: 308.4, textY: 36 },
  { id: 'letter-bg-7', code: 'Digit7', d: 'M373.4,53.7c0,1.7-1.3,3-3,3h-36.5c-1.6,0-3-1.3-3-3V18.3c0-1.6,1.4-3,3-3h36.5c1.7,0,3,1.4,3,3V53.7z', qwerty: '7', base: '7', shift: '&', finger: 'ri', textX: 353.4, textY: 36 },
  { id: 'letter-bg-8', code: 'Digit8', d: 'M418.4,53.7c0,1.7-1.3,3-3,3h-36.5c-1.6,0-3-1.3-3-3V18.3c0-1.6,1.4-3,3-3h36.5c1.7,0,3,1.4,3,3V53.7z', qwerty: '8', base: '8', shift: '*', finger: 'rm', textX: 398.4, textY: 36 },
  { id: 'letter-bg-9', code: 'Digit9', d: 'M463.4,53.7c0,1.7-1.3,3-3,3h-36.5c-1.6,0-3-1.3-3-3V18.3c0-1.6,1.4-3,3-3h36.5c1.7,0,3,1.4,3,3V53.7z', qwerty: '9', base: '9', shift: '(', finger: 'rr', textX: 443.4, textY: 36 },
  { id: 'letter-bg-0', code: 'Digit0', d: 'M508.4,53.7c0,1.7-1.3,3-3,3h-36.5c-1.6,0-3-1.3-3-3V18.3c0-1.6,1.4-3,3-3h36.5c1.7,0,3,1.4,3,3V53.7z', qwerty: '0', base: '0', shift: ')', finger: 'rp', textX: 488.4, textY: 36 },
  { id: 'letter-bg-minus', code: 'Minus', d: 'M553.4,53.7c0,1.7-1.4,3-3,3h-36.5c-1.7,0-3-1.3-3-3V18.3c0-1.7,1.4-3,3-3h36.5c1.6,0,3,1.3,3,3V53.7z', qwerty: '-', base: '-', shift: '_', finger: 'rp', textX: 533.4, textY: 36 },
  { id: 'letter-bg-equal', code: 'Equal', d: 'M598.4,53.7c0,1.7-1.4,3-3,3h-36.5c-1.7,0-3-1.3-3-3V18.3c0-1.6,1.3-3,3-3h36.5c1.6,0,3,1.4,3,3V53.7z', qwerty: '=', base: '=', shift: '+', finger: 'rp', textX: 578.4, textY: 36 },
  { id: 'letter-bg-backspace', code: 'Backspace', d: 'M668.8,53.7c0,1.7-1.3,3-3,3h-61.9c-1.7,0-3-1.3-3-3V18.3c0-1.6,1.3-3,3-3h61.9c1.7,0,3,1.4,3,3V53.7z', label: 'BACKSPACE', finger: 'rp', textX: 636.35, textY: 36 },

  // ── Top Row (Row 1) ──
  { id: 'letter-bg-tab', code: 'Tab', d: 'M81.7,97.6c0,1.6-1.3,3-3,3H18.9c-1.6,0-3-1.4-3-3V62.3c0-1.6,1.3-3,3-3h59.8c1.7,0,3,1.4,3,3V97.6z', label: 'TAB', finger: 'lp', textX: 50.3, textY: 80 },
  { id: 'letter-bg-q', code: 'KeyQ', d: 'M126.7,97.6c0,1.6-1.3,3-3,3H87.2c-1.7,0-3-1.4-3-3V62.3c0-1.6,1.3-3,3-3h36.5c1.7,0,3,1.4,3,3V97.6z', qwerty: 'Q', base: 'ஆ', shift: 'ஸ', finger: 'lp', textX: 106.95, textY: 80 },
  { id: 'letter-bg-w', code: 'KeyW', d: 'M171.7,97.6c0,1.6-1.3,3-3,3h-36.5c-1.6,0-3-1.4-3-3V62.3c0-1.6,1.4-3,3-3h36.5c1.7,0,3,1.4,3,3V97.6z', qwerty: 'W', base: 'ஈ', shift: 'ஷ', finger: 'lr', textX: 151.95, textY: 80 },
  { id: 'letter-bg-e', code: 'KeyE', d: 'M216.7,97.6c0,1.6-1.3,3-3,3h-36.5c-1.6,0-3-1.4-3-3V62.3c0-1.7,1.4-3,3-3h36.5c1.7,0,3,1.3,3,3V97.6z', qwerty: 'E', base: 'ஊ', shift: 'ஜ', finger: 'lm', textX: 196.95, textY: 80 },
  { id: 'letter-bg-r', code: 'KeyR', d: 'M261.7,97.6c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3V62.3c0-1.6,1.4-3,3-3h36.5c1.6,0,3,1.4,3,3V97.6z', qwerty: 'R', base: 'ஐ', shift: 'ஹ', finger: 'li', textX: 241.95, textY: 80 },
  { id: 'letter-bg-t', code: 'KeyT', d: 'M306.7,97.6c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3V62.3c0-1.6,1.4-3,3-3h36.5c1.6,0,3,1.4,3,3V97.6z', qwerty: 'T', base: 'ஏ', shift: 'க்ஷ', finger: 'li', textX: 286.95, textY: 80 },
  { id: 'letter-bg-y', code: 'KeyY', d: 'M351.7,97.6c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3V62.3c0-1.6,1.4-3,3-3h36.5c1.6,0,3,1.4,3,3V97.6z', qwerty: 'Y', base: 'ள', shift: 'ஸ்ரீ', finger: 'ri', textX: 331.95, textY: 80 },
  { id: 'letter-bg-u', code: 'KeyU', d: 'M396.7,97.6c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3V62.3c0-1.6,1.4-3,3-3h36.5c1.6,0,3,1.4,3,3V97.6z', qwerty: 'U', base: 'ற', finger: 'ri', textX: 376.95, textY: 80 },
  { id: 'letter-bg-i', code: 'KeyI', d: 'M441.7,97.6c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3V62.3c0-1.6,1.4-3,3-3h36.5c1.6,0,3,1.4,3,3V97.6z', qwerty: 'I', base: 'ன', finger: 'rm', textX: 421.95, textY: 80 },
  { id: 'letter-bg-o', code: 'KeyO', d: 'M486.7,97.6c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3V62.3c0-1.6,1.4-3,3-3h36.5c1.6,0,3,1.4,3,3V97.6z', qwerty: 'O', base: 'ட', finger: 'rr', textX: 466.95, textY: 80 },
  { id: 'letter-bg-p', code: 'KeyP', d: 'M531.7,97.6c0,1.6-1.3,3-3,3h-36.5c-1.6,0-3-1.4-3-3V62.3c0-1.6,1.4-3,3-3h36.5c1.7,0,3,1.4,3,3V97.6z', qwerty: 'P', base: 'ண', finger: 'rp', textX: 511.95, textY: 80 },
  { id: 'letter-bg-left-center-bracket', code: 'BracketLeft', d: 'M576.7,97.6c0,1.6-1.3,3-3,3h-36.5c-1.6,0-3-1.4-3-3V62.3c0-1.6,1.4-3,3-3h36.5c1.7,0,3,1.4,3,3V97.6z', qwerty: '[', base: 'ச', shift: '{', finger: 'rp', textX: 556.95, textY: 80 },
  { id: 'letter-bg-right-center-bracket', code: 'BracketRight', d: 'M621.7,97.6c0,1.6-1.3,3-3,3h-36.5c-1.6,0-3-1.4-3-3V62.3c0-1.6,1.4-3,3-3h36.5c1.7,0,3,1.4,3,3V97.6z', qwerty: ']', base: 'ஞ', shift: '}', finger: 'rp', textX: 601.95, textY: 80 },
  { id: 'letter-bg-backslash', code: 'Backslash', d: 'M668.8,97.6c0,1.6-1.3,3-3,3h-38.6c-1.6,0-3-1.4-3-3V62.4c0-1.6,1.4-3,3-3h38.6c1.7,0,3,1.4,3,3V97.6z', qwerty: '\\', base: '\\', shift: '|', finger: 'rp', textX: 648, textY: 80 },

  // ── Home Row (Row 2) ──
  { id: 'letter-bg-capslock', code: 'CapsLock', d: 'M92.4,141.5c0,1.6-1.3,3-3,3H18.9c-1.6,0-3-1.4-3-3v-35.4c0-1.7,1.3-3,3-3h70.4c1.7,0,3,1.3,3,3V141.5z', label: 'CAPS', finger: 'lp', textX: 55.65, textY: 123.8 },
  { id: 'letter-bg-a', code: 'KeyA', d: 'M137.4,141.5c0,1.6-1.4,3-3,3H97.9c-1.7,0-3-1.4-3-3v-35.4c0-1.7,1.3-3,3-3h36.5c1.6,0,3,1.3,3,3V141.5z', qwerty: 'A', base: 'அ', finger: 'lp', textX: 117.65, textY: 123.8 },
  { id: 'letter-bg-s', code: 'KeyS', d: 'M182.4,141.5c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3v-35.4c0-1.7,1.4-3,3-3h36.5c1.6,0,3,1.3,3,3V141.5z', qwerty: 'S', base: 'இ', finger: 'lr', textX: 162.65, textY: 123.8 },
  { id: 'letter-bg-d', code: 'KeyD', d: 'M227.4,141.5c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3v-35.4c0-1.7,1.4-3,3-3h36.5c1.6,0,3,1.3,3,3V141.5z', qwerty: 'D', base: 'உ', finger: 'lm', textX: 207.65, textY: 123.8 },
  { id: 'letter-bg-f', code: 'KeyF', d: 'M272.4,141.5c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3v-35.4c0-1.7,1.4-3,3-3h36.5c1.6,0,3,1.3,3,3V141.5z', qwerty: 'F', base: '்', shift: 'ஃ', finger: 'li', textX: 252.65, textY: 123.8 },
  { id: 'letter-bg-g', code: 'KeyG', d: 'M317.4,141.5c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3v-35.4c0-1.7,1.4-3,3-3h36.5c1.6,0,3,1.3,3,3V141.5z', qwerty: 'G', base: 'எ', finger: 'li', textX: 297.65, textY: 123.8 },
  { id: 'letter-bg-h', code: 'KeyH', d: 'M362.4,141.5c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3v-35.4c0-1.7,1.4-3,3-3h36.5c1.6,0,3,1.3,3,3V141.5z', qwerty: 'H', base: 'க', finger: 'ri', textX: 342.65, textY: 123.8 },
  { id: 'letter-bg-j', code: 'KeyJ', d: 'M407.4,141.5c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3v-35.4c0-1.7,1.4-3,3-3h36.5c1.6,0,3,1.3,3,3V141.5z', qwerty: 'J', base: 'ப', finger: 'ri', textX: 387.65, textY: 123.8 },
  { id: 'letter-bg-k', code: 'KeyK', d: 'M452.4,141.5c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3v-35.4c0-1.7,1.4-3,3-3h36.5c1.6,0,3,1.3,3,3V141.5z', qwerty: 'K', base: 'ம', finger: 'rm', textX: 432.65, textY: 123.8 },
  { id: 'letter-bg-l', code: 'KeyL', d: 'M497.4,141.5c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3v-35.4c0-1.7,1.4-3,3-3h36.5c1.6,0,3,1.3,3,3V141.5z', qwerty: 'L', base: 'த', finger: 'rr', textX: 477.65, textY: 123.8 },
  { id: 'letter-bg-semicolon', code: 'Semicolon', d: 'M542.4,141.5c0,1.6-1.4,3-3,3h-36.5c-1.6,0-3-1.4-3-3v-35.4c0-1.7,1.4-3,3-3h36.5c1.6,0,3,1.3,3,3V141.5z', qwerty: ';', base: 'ந', shift: ':', finger: 'rp', textX: 522.65, textY: 123.8 },
  { id: 'letter-bg-quote', code: 'Quote', d: 'M587.4,141.5c0,1.6-1.4,3-3,3h-36.5c-1.7,0-3-1.4-3-3v-35.4c0-1.7,1.3-3,3-3h36.5c1.6,0,3,1.3,3,3V141.5z', qwerty: "'", base: 'ய', shift: '"', finger: 'rp', textX: 567.65, textY: 123.8 },
  { id: 'letter-bg-enter', code: 'Enter', d: 'M668.8,141.5c0,1.6-1.3,3-3,3h-72.9c-1.7,0-3-1.4-3-3v-35.4c0-1.7,1.3-3,3-3h72.9c1.7,0,3,1.3,3,3V141.5z', label: 'ENTER', finger: 'rp', textX: 630.85, textY: 123.8 },

  // ── Bottom Row (Row 3) ──
  { id: 'letter-bg-shift-left', code: 'ShiftLeft', d: 'M115.8,185.4c0,1.7-1.3,3-3,3H18.9c-1.6,0-3-1.3-3-3v-35.3c0-1.6,1.3-3,3-3h93.8c1.7,0,3,1.4,3,3V185.4z', label: 'SHIFT', finger: 'lp', textX: 67.35, textY: 167.75 },
  { id: 'letter-bg-z', code: 'KeyZ', d: 'M160.8,185.4c0,1.7-1.4,3-3,3h-36.5c-1.7,0-3-1.3-3-3v-35.3c0-1.7,1.3-3,3-3h36.5c1.6,0,3,1.3,3,3V185.4z', qwerty: 'Z', base: 'ஔ', finger: 'lp', textX: 141.05, textY: 167.75 },
  { id: 'letter-bg-x', code: 'KeyX', d: 'M205.8,185.4c0,1.7-1.4,3-3,3h-36.5c-1.7,0-3-1.3-3-3v-35.3c0-1.6,1.3-3,3-3h36.5c1.6,0,3,1.4,3,3V185.4z', qwerty: 'X', base: 'ஓ', finger: 'lr', textX: 186.05, textY: 167.75 },
  { id: 'letter-bg-c', code: 'KeyC', d: 'M250.8,185.4c0,1.7-1.4,3-3,3h-36.5c-1.7,0-3-1.3-3-3v-35.3c0-1.6,1.3-3,3-3h36.5c1.6,0,3,1.4,3,3V185.4z', qwerty: 'C', base: 'ஒ', finger: 'lm', textX: 231.05, textY: 167.75 },
  { id: 'letter-bg-v', code: 'KeyV', d: 'M295.8,185.4c0,1.7-1.4,3-3,3h-36.5c-1.7,0-3-1.3-3-3v-35.3c0-1.6,1.3-3,3-3h36.5c1.6,0,3,1.4,3,3V185.4z', qwerty: 'V', base: 'வ', finger: 'li', textX: 276.05, textY: 167.75 },
  { id: 'letter-bg-b', code: 'KeyB', d: 'M340.8,185.4c0,1.7-1.4,3-3,3h-36.6c-1.6,0-3-1.3-3-3v-35.3c0-1.6,1.4-3,3-3h36.6c1.6,0,3,1.4,3,3V185.4z', qwerty: 'B', base: 'ங', finger: 'li', textX: 321, textY: 167.75 },
  { id: 'letter-bg-n', code: 'KeyN', d: 'M385.8,185.4c0,1.7-1.4,3-3,3h-36.5c-1.6,0-3-1.3-3-3v-35.3c0-1.6,1.4-3,3-3h36.5c1.6,0,3,1.4,3,3V185.4z', qwerty: 'N', base: 'ல', finger: 'ri', textX: 366.05, textY: 167.75 },
  { id: 'letter-bg-m', code: 'KeyM', d: 'M430.8,185.4c0,1.7-1.4,3-3,3h-36.5c-1.6,0-3-1.3-3-3v-35.3c0-1.6,1.4-3,3-3h36.5c1.6,0,3,1.4,3,3V185.4z', qwerty: 'M', base: 'ர', finger: 'ri', textX: 411.05, textY: 167.75 },
  { id: 'letter-bg-comma', code: 'Comma', d: 'M475.8,185.4c0,1.7-1.4,3-3,3h-36.5c-1.6,0-3-1.3-3-3v-35.3c0-1.6,1.4-3,3-3h36.5c1.6,0,3,1.4,3,3V185.4z', qwerty: ',', base: ',', shift: '<', finger: 'rm', textX: 456.05, textY: 167.75 },
  { id: 'letter-bg-dot', code: 'Period', d: 'M520.8,185.4c0,1.7-1.3,3-3,3h-36.5c-1.6,0-3-1.3-3-3v-35.3c0-1.6,1.4-3,3-3h36.5c1.7,0,3,1.4,3,3V185.4z', qwerty: '.', base: '.', shift: '>', finger: 'rr', textX: 501.05, textY: 167.75 },
  { id: 'letter-bg-slash', code: 'Slash', d: 'M565.8,185.4c0,1.7-1.3,3-3,3h-36.5c-1.6,0-3-1.3-3-3v-35.3c0-1.6,1.4-3,3-3h36.5c1.7,0,3,1.4,3,3V185.4z', qwerty: '/', base: 'ழ', shift: '?', finger: 'rp', textX: 546.05, textY: 167.75 },
  { id: 'letter-bg-shift-right', code: 'ShiftRight', d: 'M668.8,185.4c0,1.7-1.3,3-3,3h-94.5c-1.6,0-3-1.3-3-3v-35.3c0-1.6,1.4-3,3-3h94.5c1.7,0,3,1.4,3,3V185.4z', label: 'SHIFT', finger: 'rp', textX: 620.05, textY: 167.75 },

  // ── Bottom Control Row (Row 4) ──
  { id: 'letter-bg-control', code: 'ControlLeft', d: 'M105,236c0,1.6-1.3,3-3,3H18.9c-1.6,0-3-1.4-3-3v-42c0-1.7,1.3-3,3-3H102c1.7,0,3,1.3,3,3V236z', label: 'Ctrl', finger: 'lp', textX: 61.95, textY: 215 },
  { id: 'letter-bg-alt-left', code: 'AltLeft', d: 'M182.4,236c0,1.7-1.4,3-3,3h-68.8c-1.7,0-3-1.3-3-3v-42c0-1.7,1.3-3,3-3h68.8c1.6,0,3,1.3,3,3V236z', label: 'Alt', finger: 'th', textX: 146.5, textY: 215 },
  { id: 'letter-bg-space', code: 'Space', d: 'M460.4,191c1.6,0,3,1.4,3,3v42c0,1.7-1.4,3-3,3H187.5c-1.6,0-3-1.3-3-3v-42c0-1.6,1.4-3,3-3H460.4z', label: 'Space Bar (வெற்றிடம்)', finger: 'th', textX: 323.95, textY: 215 },
  { id: 'letter-bg-alt-right', code: 'AltRight', d: 'M531.8,191c1.7,0,3,1.4,3,3v42c0,1.7-1.3,3-3,3h-62.9c-1.6,0-3-1.3-3-3v-42c0-1.6,1.4-3,3-3H531.8z', label: 'Alt', finger: 'th', textX: 498.85, textY: 215 },
  { id: 'letter-bg-control-right', code: 'ControlRight', d: 'M668.8,236.1c0,1.7-1.3,3-3,3H540.3c-1.6,0-3-1.3-3-3v-42c0-1.6,1.4-3,3-3h125.5c1.7,0,3,1.4,3,3V236.1z', label: 'Ctrl', finger: 'rp', textX: 604.55, textY: 215 },
];

export const Tamil99SvgKeyboard: React.FC<Tamil99SvgKeyboardProps> = ({
  highlightKey = '',
  activeKeys = [],
  requiresShift = false,
  showHands = true,
  handsMode = 'overlay',
  enableAnimation = true,
  accentColor = 'cyan',
  onKeyClick,
  className = '',
}) => {
  const handContainerRef = useRef<HTMLDivElement>(null);
  const handGroupsRef = useRef<Record<string, SVGGElement>>({});

  // Resolve target keycode
  const targetCode = useMemo(() => {
    return normalizePhysicalCode(highlightKey);
  }, [highlightKey]);

  // Priority: Currently pressed key by user, then expected target key
  const activeCode = useMemo(() => {
    if (activeKeys.length > 0) {
      const nonShift = activeKeys.filter((k) => k !== 'ShiftLeft' && k !== 'ShiftRight');
      if (nonShift.length > 0) return nonShift[nonShift.length - 1];
      return activeKeys[activeKeys.length - 1];
    }
    return targetCode;
  }, [activeKeys, targetCode]);

  // Resolve dual-hand gesture IDs
  const gestures = useMemo(() => {
    if (!activeCode) {
      return {
        leftGesture: 'hand-neutral-left' as HandGestureId,
        rightGesture: 'hand-neutral-right' as HandGestureId,
        activeFinger: 'thumb' as FingerId,
        requiresShift: false,
      };
    }
    const effectiveShift = requiresShift || activeKeys.includes('ShiftLeft') || activeKeys.includes('ShiftRight');
    return resolveGesturesForKeystroke(activeCode, effectiveShift);
  }, [activeCode, requiresShift, activeKeys]);

  // One-time SVG Hand Mount inside the SVG layer
  useEffect(() => {
    const container = handContainerRef.current;
    if (!container) return;

    const parser = new DOMParser();
    const doc = parser.parseFromString(handSvgRaw, 'image/svg+xml');
    const svgElement = doc.documentElement as unknown as SVGSVGElement;

    if (!svgElement || svgElement.tagName.toLowerCase() !== 'svg') {
      return;
    }

    svgElement.removeAttribute('width');
    svgElement.removeAttribute('height');
    svgElement.style.display = 'block';
    svgElement.style.height = '100%';
    svgElement.style.width = 'auto';
    svgElement.setAttribute('aria-hidden', 'true');

    const groups: Record<string, SVGGElement> = {};
    svgElement.querySelectorAll('g[id]').forEach((el) => {
      const g = el as SVGGElement;
      groups[g.id] = g;
      g.style.display = 'none';
      g.classList.add('st0');
    });

    handGroupsRef.current = groups;
    container.innerHTML = '';
    container.appendChild(svgElement);

    return () => {
      handGroupsRef.current = {};
      if (container) container.innerHTML = '';
    };
  }, [showHands, handsMode]);

  // Update visible hand gesture groups whenever target gestures change
  useEffect(() => {
    const groups = handGroupsRef.current;
    if (!groups || Object.keys(groups).length === 0) return;

    const { leftGesture, rightGesture } = gestures;
    const activeGroupIds = new Set<string>();

    if (leftGesture && groups[leftGesture]) activeGroupIds.add(leftGesture);
    if (rightGesture && groups[rightGesture]) activeGroupIds.add(rightGesture);

    if (!leftGesture || leftGesture === 'hand-neutral-left') activeGroupIds.add('hand-neutral-left');
    if (!rightGesture || rightGesture === 'hand-neutral-right') activeGroupIds.add('hand-neutral-right');

    Object.entries(groups).forEach(([id, g]) => {
      const shouldShow = activeGroupIds.has(id);
      if (shouldShow) {
        g.style.display = 'inline';
        g.classList.remove('st0');
        g.classList.add('vk-show');
      } else {
        g.style.display = 'none';
        g.classList.add('st0');
        g.classList.remove('vk-show');
      }

      if (!enableAnimation) {
        g.style.transition = 'none';
      } else {
        g.style.transition = 'opacity 140ms ease-out, transform 140ms ease-out';
      }
    });
  }, [gestures, enableAnimation, showHands, handsMode]);

  const accentHex = accentColor === 'cyan' ? '#0284c7' : '#ea580c';
  const strikeColor = accentColor === 'cyan' ? '#f724d6' : '#ea580c';

  return (
    <div className={`vk-hand-wrapper w-full max-w-4xl mx-auto select-none ${className}`}>
      {/* Dynamic CSS Styles (exact vkeyboardhand 363px container + coordinate linkage) */}
      <style>{`
        .vk-svg-chassis {
          position: relative;
          width: 100%;
          max-width: 685px;
          height: 363px;
          margin: 0 auto;
        }
        .vk-keyboard-svg {
          display: block;
          width: 100%;
          height: auto;
          overflow: visible;
        }

        /* ── Rainbow Theme Keycap Colors (vkeyboardhand colorful convention) ── */
        .vk-keyboard-svg path[data-finger="lp"] { fill: #fff0f6; stroke: #d6a0b9; stroke-width: 1; }
        .vk-keyboard-svg path[data-finger="lr"] { fill: #f7efff; stroke: #c6a4df; stroke-width: 1; }
        .vk-keyboard-svg path[data-finger="lm"] { fill: #eef4ff; stroke: #9fb4e3; stroke-width: 1; }
        .vk-keyboard-svg path[data-finger="li"] { fill: #eaf9f8; stroke: #83bec2; stroke-width: 1; }
        .vk-keyboard-svg path[data-finger="ri"] { fill: #eef9f1; stroke: #8ac29c; stroke-width: 1; }
        .vk-keyboard-svg path[data-finger="rm"] { fill: #fffbe8; stroke: #c2bb76; stroke-width: 1; }
        .vk-keyboard-svg path[data-finger="rr"] { fill: #fff4e8; stroke: #d9aa71; stroke-width: 1; }
        .vk-keyboard-svg path[data-finger="rp"] { fill: #fff0ef; stroke: #d69a98; stroke-width: 1; }
        .vk-keyboard-svg path[data-finger="th"] { fill: #f2f4f7; stroke: #9fa8b5; stroke-width: 1; }

        /* Key Hover */
        .vk-keyboard-svg path.vk-clickable {
          cursor: pointer;
          transition: fill 0.15s ease, stroke 0.15s ease;
        }
        .vk-keyboard-svg path.vk-clickable:hover {
          filter: brightness(0.96);
        }

        /* Active Key Highlight (high contrast dark navy + active border matching official upstream) */
        .vk-keyboard-svg path.active,
        .vk-keyboard-svg path[data-finger].active {
          fill: #27303f !important;
          stroke: ${accentHex} !important;
          stroke-width: 2 !important;
          filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.35));
        }
        .vk-keyboard-svg text.active {
          fill: #ffffff !important;
        }

        /* ── Shift Layer Guidance Styling ── */
        .vk-keyboard-svg path.shift-target {
          fill: #7c2d12 !important;
          stroke: #ea580c !important;
          stroke-width: 2.5 !important;
          animation: vk-shift-pulse 1.3s ease-in-out infinite alternate;
          filter: drop-shadow(0 0 10px rgba(234, 88, 12, 0.8)) !important;
        }
        .vk-keyboard-svg path.shift-pressed {
          fill: #15803d !important;
          stroke: #22c55e !important;
          stroke-width: 2.5 !important;
          filter: drop-shadow(0 0 10px rgba(34, 197, 94, 0.8)) !important;
        }
        @keyframes vk-shift-pulse {
          0% {
            stroke: #ea580c;
            filter: drop-shadow(0 0 4px rgba(234, 88, 12, 0.5));
          }
          100% {
            stroke: #f97316;
            filter: drop-shadow(0 0 14px rgba(249, 115, 22, 0.95));
          }
        }

        /* ── Hand Overlay Layer (Exact vkeyboardhand 363px formula & geometry) ── */
        .vk-hand-overlay-layer {
          position: absolute;
          pointer-events: none;
          height: 363px;
          top: -10px;
          left: 0;
          opacity: 0.88;
          transform: translate(55px) scale(1.55);
        }
        .vk-hand-overlay-layer > svg {
          display: block;
          height: 100%;
          width: auto;
        }
        .vk-hand-overlay-layer .st1 {
          fill: #f9f8f4;
          opacity: 0.72;
        }
        .vk-hand-overlay-layer .st2 {
          stroke: #4a4949;
          stroke-width: 1.5;
        }
        .vk-hand-overlay-layer .st5 {
          stroke: ${strikeColor} !important;
          stroke-width: 3.5 !important;
          stroke-linecap: round !important;
          filter: drop-shadow(0 0 6px rgba(247, 36, 214, 0.85)) !important;
        }
        /* Specific glowing orange strike outline on the Shift hand pinky */
        .vk-hand-overlay-layer g#hand-shift-left .st5,
        .vk-hand-overlay-layer g#hand-shift-right .st5 {
          stroke: #ea580c !important;
          stroke-width: 4 !important;
          filter: drop-shadow(0 0 8px rgba(234, 88, 12, 0.95)) !important;
        }
      `}</style>

      {/* SVG Keyboard Chassis */}
      <div className="vk-svg-chassis">
        <svg
          viewBox="0 0 683.3 254"
          xmlns="http://www.w3.org/2000/svg"
          className="vk-keyboard-svg"
        >
          {/* Keycap Background Paths */}
          <g id="letters-background">
            {SVG_KEYS.map((k) => {
              const isTarget = targetCode === k.code;
              const isShiftTarget = gestures.requiresShift && gestures.shiftCode === k.code;
              const isShiftPressed = (k.code === 'ShiftLeft' || k.code === 'ShiftRight') && activeKeys.includes(k.code);
              const isPressed = activeKeys.includes(k.code);
              const isActive = isTarget || isPressed;

              let keyClass = 'vk-clickable';
              if (isShiftTarget) {
                keyClass += ' shift-target';
              } else if (isShiftPressed) {
                keyClass += ' shift-pressed';
              } else if (isActive) {
                keyClass += ' active';
              }

              return (
                <path
                  key={k.id}
                  id={k.code === 'Space' ? 'key-Space' : `key-${k.code}`}
                  data-key={k.code}
                  data-svg-id={k.id}
                  d={k.d}
                  data-finger={k.finger}
                  className={keyClass}
                  onClick={() => onKeyClick?.(k.code)}
                />
              );
            })}
          </g>

          {/* Key Text Legends (Tamil99 + QWERTY + Shift) */}
          <g id="letters" className="pointer-events-none select-none">
            {SVG_KEYS.map((k) => {
              const isTarget = targetCode === k.code;
              const isShiftTarget = gestures.requiresShift && gestures.shiftCode === k.code;
              const isShiftPressed = (k.code === 'ShiftLeft' || k.code === 'ShiftRight') && activeKeys.includes(k.code);
              const isPressed = activeKeys.includes(k.code);
              const isActive = isTarget || isPressed;

              // Special key with centered label
              if (k.label) {
                const isShiftKey = k.code === 'ShiftLeft' || k.code === 'ShiftRight';
                const isShiftHighlight = isShiftTarget || isShiftPressed;

                return (
                  <text
                    key={`label-${k.id}`}
                    x={k.textX}
                    y={k.textY + 4}
                    textAnchor="middle"
                    className={`font-sans font-bold text-[10px] tracking-wider transition-colors ${
                      isShiftHighlight || isActive ? 'fill-white active font-extrabold' : 'fill-slate-600'
                    }`}
                  >
                    {isShiftKey && isShiftTarget ? '⇧ SHIFT' : k.label}
                  </text>
                );
              }

              // Standard key: QWERTY (top-left), Shift (top-right), Tamil Base (center)
              return (
                <g key={`group-${k.id}`}>
                  {/* Top-left: Small QWERTY character */}
                  {k.qwerty && (
                    <text
                      x={k.textX - 13}
                      y={k.textY - 6}
                      textAnchor="start"
                      className={`font-sans font-bold text-[9px] uppercase transition-colors ${
                        isActive ? 'fill-sky-100 active' : 'fill-slate-400'
                      }`}
                    >
                      {k.qwerty}
                    </text>
                  )}

                  {/* Top-right: Orange Shift symbol if available */}
                  {k.shift && (
                    <text
                      x={k.textX + 13}
                      y={k.textY - 6}
                      textAnchor="end"
                      className={`font-bold transition-all ${
                        isTarget && gestures.requiresShift
                          ? 'fill-amber-300 text-[13px] font-extrabold'
                          : isActive
                          ? 'fill-yellow-200 text-[10px] active'
                          : 'fill-[#ea580c] text-[10px]'
                      }`}
                      style={{ fontFamily: "'Noto Sans Tamil', system-ui" }}
                    >
                      {k.shift}
                    </text>
                  )}

                  {/* Center: Large bold Tamil base character */}
                  {k.base && (
                    <text
                      x={k.textX}
                      y={k.textY + 9}
                      textAnchor="middle"
                      className={`font-bold text-[15px] transition-colors ${
                        isTarget && gestures.requiresShift
                          ? 'fill-slate-400 opacity-60'
                          : isActive
                          ? 'fill-white active'
                          : 'fill-slate-900'
                      }`}
                      style={{ fontFamily: "'Noto Sans Tamil', 'Latha', system-ui" }}
                    >
                      {k.code === 'KeyF' ? '\u25CC\u0BCD' : k.base}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Hand Overlay Layer (Only when mode === 'overlay') */}
        {showHands && handsMode === 'overlay' && (
          <div ref={handContainerRef} className="vk-hand-overlay-layer" />
        )}
      </div>
    </div>
  );
};

export default Tamil99SvgKeyboard;
