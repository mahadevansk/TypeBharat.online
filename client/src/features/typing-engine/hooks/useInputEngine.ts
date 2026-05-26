import { useRef, useState, useCallback, useEffect } from 'react';
import type { KeyboardLayout } from '@languages/types';
import { InputEngine } from '../engine/InputEngine';
import { calculateWpm, calculateAccuracy } from '../utils/scriptUtils';

export interface TypingStats {
  wpm: number;
  accuracy: number;
  graphemeCount: number;
  errorCount: number;
  isComplete: boolean;
}

export interface UseInputEngineOptions {
  /** The target text the user should type */
  targetText: string;
  /** Keyboard layout to use */
  layout: KeyboardLayout;
  /** Called when the typed text changes */
  onChange?: (typed: string) => void;
  /** Called when the user completes typing the entire target text */
  onComplete?: (stats: TypingStats) => void;
}

export interface UseInputEngineReturn {
  /** The current typed text (Indian Unicode characters) */
  typedText: string;
  /** Live typing stats */
  stats: TypingStats;
  /** Whether the user has finished typing the target text */
  isComplete: boolean;
  /** The key currently being pressed (for VirtualKeyboard highlight) */
  activeKey: string;
  /** Whether Shift is currently held */
  isShiftActive: boolean;
  /** Attach to onKeyDown of the typing area */
  handleKeyDown: (e: React.KeyboardEvent) => void;
  /** Attach to onKeyUp of the typing area */
  handleKeyUp: (e: React.KeyboardEvent) => void;
  /** Reset typed text and stats (e.g., when starting a new exercise) */
  reset: () => void;
  /** Start timing (call when user starts typing or clicks Start) */
  start: () => void;
}

/**
 * useInputEngine — React hook that wraps InputEngine for use in components.
 *
 * Provides:
 * - typedText: current typed text in Indian script
 * - stats: live WPM / accuracy / grapheme count
 * - handleKeyDown / handleKeyUp: attach to the typing textarea
 * - activeKey: currently pressed physical key (for VirtualKeyboard highlight)
 * - reset(): clear typed text for a new exercise
 *
 * The hook uses a ref for the InputEngine to avoid re-creating it on every render.
 * typedText is synced to state so React re-renders on every keystroke.
 */
export function useInputEngine({
  targetText,
  layout,
  onChange,
  onComplete,
}: UseInputEngineOptions): UseInputEngineReturn {
  const engineRef = useRef<InputEngine | null>(null);
  const [typedText, setTypedText] = useState('');
  const [activeKey, setActiveKey] = useState('');
  const [isShiftActive, setIsShiftActive] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const startTimeRef = useRef<number | null>(null);
  const activeKeyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Compute stats from current state
  const computeStats = useCallback((typed: string): TypingStats => {
    const durationMs = startTimeRef.current ? Date.now() - startTimeRef.current : 0;
    const wpm = calculateWpm(typed, durationMs);
    const accuracy = calculateAccuracy(targetText, typed);
    const graphemeCount = typed.length > 0 ? [...typed].length : 0;
    const complete = typed === targetText || typed.length >= targetText.length;
    return { wpm, accuracy, graphemeCount, errorCount: 0, isComplete: complete };
  }, [targetText]);

  const [stats, setStats] = useState<TypingStats>({ wpm: 0, accuracy: 100, graphemeCount: 0, errorCount: 0, isComplete: false });

  // Initialize engine
  if (!engineRef.current) {
    engineRef.current = new InputEngine(layout);
  }

  // Update layout when it changes (language switch)
  useEffect(() => {
    engineRef.current?.setLayout(layout);
  }, [layout]);

  // Wire onTextChange callback
  useEffect(() => {
    const engine = engineRef.current!;
    engine.onTextChange = (text: string) => {
      setTypedText(text);
      const newStats = computeStats(text);
      setStats(newStats);
      onChange?.(text);

      if (newStats.isComplete && !isComplete) {
        setIsComplete(true);
        onComplete?.(newStats);
      }
    };
  }, [computeStats, onChange, onComplete, isComplete]);

  const start = useCallback(() => {
    startTimeRef.current = Date.now();
  }, []);

  const reset = useCallback(() => {
    engineRef.current?.reset();
    setTypedText('');
    setActiveKey('');
    setIsShiftActive(false);
    setIsComplete(false);
    setStats({ wpm: 0, accuracy: 100, graphemeCount: 0, errorCount: 0, isComplete: false });
    startTimeRef.current = null;
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    const engine = engineRef.current;
    if (!engine) return;

    // Auto-start timer on first real keystroke
    if (!startTimeRef.current && e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt') {
      startTimeRef.current = Date.now();
    }

    // Update active key for VirtualKeyboard highlight
    if (e.key !== 'Shift' && e.key !== 'Backspace' && e.key.length === 1) {
      setActiveKey(e.key);
      if (activeKeyTimerRef.current) clearTimeout(activeKeyTimerRef.current);
      activeKeyTimerRef.current = setTimeout(() => setActiveKey(''), 200);
    }

    if (e.key === 'Shift') setIsShiftActive(true);

    engine.handleKeyDown(e);
  }, []);

  const handleKeyUp = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Shift') setIsShiftActive(false);
    engineRef.current?.handleKeyUp(e);
  }, []);

  return {
    typedText,
    stats,
    isComplete,
    activeKey,
    isShiftActive,
    handleKeyDown,
    handleKeyUp,
    reset,
    start,
  };
}
