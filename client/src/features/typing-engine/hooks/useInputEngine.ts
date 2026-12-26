import { useRef, useState, useCallback, useEffect } from 'react';
import type { KeyboardLayout } from '@languages/types';
import { InputEngine } from '../engine/InputEngine';
import { Tamil99Engine, type EngineInternalState } from '../tamil99/Tamil99Engine';
import { splitGraphemes, calculateAccuracy } from '../utils/scriptUtils';
import { keyboardSoundService } from '@shared/audio';

export interface TypingStats {
  wpm: number;
  accuracy: number;
  graphemeCount: number;
  physicalKeystrokes: number;
  errorCount: number;
  isComplete: boolean;
}

export interface UseInputEngineOptions {
  /** The target text the user should type */
  targetText: string;
  /** Keyboard layout to use */
  layout: KeyboardLayout;
  /** Stop on error mode (drills) */
  stopOnError?: boolean;
  /** Whether to play keyboard sound effects (defaults to true; respects global sound preference) */
  enableSound?: boolean;
  /** Called when the typed text changes */
  onChange?: (typed: string) => void;
  /** Called when the user completes typing the entire target text */
  onComplete?: (stats: TypingStats) => void;
}

export interface UseInputEngineReturn {
  /** The current typed text (Tamil Unicode characters) */
  typedText: string;
  /** Live typing stats */
  stats: TypingStats;
  /** Whether the user has finished typing the target text */
  isComplete: boolean;
  /** The physical key code currently being pressed (for VirtualKeyboard highlight) */
  activeCode: string;
  /** The character currently being pressed */
  activeKey: string;
  /** Whether Shift is currently held */
  isShiftActive: boolean;
  /** Whether the current input is a valid in-progress prefix of the target text */
  isPrefixValid: boolean;
  /** Current Tamil99 composition phase/state for accurate next-key guidance */
  tamil99State?: EngineInternalState;
  /** Attach to onKeyDown of the typing area */
  handleKeyDown: (e: React.KeyboardEvent) => void;
  /** Attach to onKeyUp of the typing area */
  handleKeyUp: (e: React.KeyboardEvent) => void;
  /** Reset typed text and stats */
  reset: () => void;
  /** Start timing */
  start: () => void;
}

/**
 * useInputEngine — React hook wrapping InputEngine with prefix-aware validation
 * and ISTM physical keystroke-based WPM calculations (5 physical keystrokes = 1 word).
 */
export function useInputEngine({
  targetText,
  layout,
  stopOnError = false,
  enableSound = true,
  onChange,
  onComplete,
}: UseInputEngineOptions): UseInputEngineReturn {
  const engineRef = useRef<InputEngine | null>(null);
  const [typedText, setTypedText] = useState('');
  const [activeCode, setActiveCode] = useState('');
  const [activeKey, setActiveKey] = useState('');
  const [isShiftActive, setIsShiftActive] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isPrefixValid, setIsPrefixValid] = useState(true);
  const [tamil99State, setTamil99State] = useState<EngineInternalState | undefined>(undefined);
  const startTimeRef = useRef<number | null>(null);
  const activeKeyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Compute stats: ISTM standard (5 physical keystrokes = 1 word)
  const computeStats = useCallback((typed: string, keystrokes: number): TypingStats => {
    const durationMs = startTimeRef.current ? Math.max(1, Date.now() - startTimeRef.current) : 0;
    const durationMin = durationMs / 60_000;
    const words = keystrokes / 5;
    const wpm = durationMin > 0 ? Math.round(words / durationMin) : 0;

    const accuracy = calculateAccuracy(targetText, typed);
    const typedGraphemes = splitGraphemes(typed);
    const targetGraphemes = splitGraphemes(targetText);
    const complete = typed === targetText || (targetGraphemes.length > 0 && typedGraphemes.length >= targetGraphemes.length);

    let errorCount = 0;
    const compareLength = Math.min(targetGraphemes.length, typedGraphemes.length);
    for (let i = 0; i < compareLength; i++) {
      if (targetGraphemes[i] !== typedGraphemes[i]) errorCount++;
    }
    if (typedGraphemes.length > targetGraphemes.length) {
      errorCount += (typedGraphemes.length - targetGraphemes.length);
    }

    return {
      wpm,
      accuracy,
      graphemeCount: typedGraphemes.length,
      physicalKeystrokes: keystrokes,
      errorCount,
      isComplete: complete,
    };
  }, [targetText]);

  const [stats, setStats] = useState<TypingStats>({
    wpm: 0,
    accuracy: 100,
    graphemeCount: 0,
    physicalKeystrokes: 0,
    errorCount: 0,
    isComplete: false,
  });

  // Initialize engine
  if (!engineRef.current) {
    engineRef.current = new InputEngine(layout);
  }

  // Update layout when it changes
  useEffect(() => {
    engineRef.current?.setLayout(layout);
  }, [layout]);

  // Wire onTextChange callback
  useEffect(() => {
    const engine = engineRef.current!;
    engine.onTextChange = (text: string) => {
      const isValidPrefix = Tamil99Engine.isPrefixMatch(text, targetText);
      if (stopOnError && !isValidPrefix) {
        // Keep typedText at the last valid prefix so the user can type the right key without pressing Backspace
        engine.revertLastKeystroke();
        setIsPrefixValid(false);
        return;
      }

      setTypedText(text);
      setTamil99State(engine.tamil99State);
      setIsPrefixValid(isValidPrefix);

      const newStats = computeStats(text, engine.physicalKeystrokes);
      setStats(newStats);
      onChange?.(text);

      if (newStats.isComplete && !isComplete) {
        setIsComplete(true);
        onComplete?.(newStats);
      } else if (!newStats.isComplete && isComplete) {
        setIsComplete(false);
      }
    };
  }, [computeStats, onChange, onComplete, isComplete, stopOnError, targetText]);

  const start = useCallback(() => {
    startTimeRef.current = Date.now();
  }, []);

  const reset = useCallback(() => {
    engineRef.current?.reset();
    setTypedText('');
    setActiveCode('');
    setActiveKey('');
    setIsShiftActive(false);
    setIsComplete(false);
    setIsPrefixValid(true);
    setTamil99State(engineRef.current?.tamil99State);
    setStats({
      wpm: 0,
      accuracy: 100,
      graphemeCount: 0,
      physicalKeystrokes: 0,
      errorCount: 0,
      isComplete: false,
    });
    startTimeRef.current = null;
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    const engine = engineRef.current;
    if (!engine) return;

    // Auto-start timer on first real keystroke
    if (!startTimeRef.current && e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt') {
      startTimeRef.current = Date.now();
    }

    // If user presses Backspace while showing an error, clear the error state without deleting valid text
    if (stopOnError && !isPrefixValid && e.key === 'Backspace') {
      e.preventDefault();
      if (enableSound) keyboardSoundService.playKeyForEvent(e);
      setIsPrefixValid(true);
      return;
    }

    // Play keyboard sound effect if enabled
    if (enableSound) {
      keyboardSoundService.playKeyForEvent(e);
    }

    // Update active key code for VirtualKeyboard highlight
    if (e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt') {
      setActiveCode(e.code);
      setActiveKey(e.key);
      if (activeKeyTimerRef.current) clearTimeout(activeKeyTimerRef.current);
      activeKeyTimerRef.current = setTimeout(() => {
        setActiveCode('');
        setActiveKey('');
      }, 200);
    }

    if (e.key === 'Shift') setIsShiftActive(true);

    engine.handleKeyDown(e);
  }, [isPrefixValid, stopOnError, enableSound]);

  const handleKeyUp = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Shift') setIsShiftActive(false);
    engineRef.current?.handleKeyUp(e);
  }, []);

  return {
    typedText,
    stats,
    isComplete,
    activeCode,
    activeKey,
    isShiftActive,
    isPrefixValid,
    tamil99State,
    handleKeyDown,
    handleKeyUp,
    reset,
    start,
  };
}
