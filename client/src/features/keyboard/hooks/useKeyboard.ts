import { useState, useCallback, useRef } from 'react';
import type { KeyboardLayout } from '@languages/types';

interface UseKeyboardReturn {
  /** The key currently being pressed (physical key code) */
  currentKey: string;
  /** Whether Shift is currently held */
  isShiftActive: boolean;
  /** Handler to attach to onKeyDown on the typing textarea */
  handleKeyDown: (e: React.KeyboardEvent) => void;
  /** Handler to attach to onKeyUp to clear shift state */
  handleKeyUp: (e: React.KeyboardEvent) => void;
  /** Resolve what character a given physical key produces in the current layout */
  resolveChar: (physicalKey: string) => string;
}

/**
 * useKeyboard — manages keyboard state for the typing features.
 *
 * @param layout - the language layout to use for character resolution
 * @param highlightDurationMs - how long a key highlight lasts (default 200ms)
 */
export function useKeyboard(layout: KeyboardLayout, highlightDurationMs = 200): UseKeyboardReturn {
  const [currentKey, setCurrentKey] = useState('');
  const [isShiftActive, setIsShiftActive] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Shift') {
      setIsShiftActive(true);
      return;
    }
    setCurrentKey(e.key);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => setCurrentKey(''), highlightDurationMs);
  }, [highlightDurationMs]);

  const handleKeyUp = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Shift') setIsShiftActive(false);
  }, []);

  const resolveChar = useCallback((physicalKey: string): string => {
    const lookupKey = isShiftActive ? physicalKey.toUpperCase() : physicalKey.toLowerCase();
    return layout.mappings[lookupKey] ?? physicalKey;
  }, [layout, isShiftActive]);

  return { currentKey, isShiftActive, handleKeyDown, handleKeyUp, resolveChar };
}
