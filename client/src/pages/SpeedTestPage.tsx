import { useState, useEffect, useRef, useCallback } from 'react';
import { Timer, RotateCcw, Trophy, Target, CheckCircle, AlertCircle, Loader2, Clock } from 'lucide-react';
import VirtualKeyboard from '@features/keyboard/components/VirtualKeyboard';
import LanguageSelector from '@features/keyboard/components/LanguageSelector';
import { useLanguage } from '@features/keyboard/context/LanguageContext';
import { useInputEngine } from '@features/typing-engine/hooks/useInputEngine';
import { useSessionSave } from '@features/typing-engine/hooks/useSessionSave';
import { splitGraphemes } from '@features/typing-engine/utils/scriptUtils';

type TestMode = 'passage' | 'timed';
const TIMED_DURATION = 60; // seconds

/**
 * SpeedTestPage — /speed-test
 *
 * Two modes:
 *  - Passage mode: type the full passage → auto-complete on finish
 *  - Timed mode:   60-second countdown → records WPM at timeout
 *
 * Features:
 *  - In-browser IME via InputEngine (physical keyboard → Indian Unicode)
 *  - Language selector (Tamil / Hindi / Kannada)
 *  - Session persistence via Supabase (anonymous + auth)
 *  - Correct ISTM WPM (5 grapheme clusters = 1 word)
 *  - Grapheme-cluster character comparison with color coding
 *  - VirtualKeyboard highlights active key + shift state
 */
export default function SpeedTestPage() {
  const { activeLanguage } = useLanguage();
  const [testMode, setTestMode] = useState<TestMode>('passage');
  const [targetText, setTargetText] = useState('');
  const [isStarted, setIsStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [countdown, setCountdown] = useState(TIMED_DURATION);
  const inputRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const { save, saveStatus, saveError } = useSessionSave();

  const selectRandomText = useCallback(() => {
    const texts = activeLanguage.speedTestTexts;
    setTargetText(texts[Math.floor(Math.random() * texts.length)]);
  }, [activeLanguage]);

  useEffect(() => {
    selectRandomText();
  }, [selectRandomText]);

  // ── onComplete callback — fires when passage mode finishes ──
  const handleComplete = useCallback(
    async (wpm: number, accuracy: number, typed: string) => {
      setIsFinished(true);
      if (timerRef.current) clearInterval(timerRef.current);
      const duration = startTimeRef.current
        ? Math.round((Date.now() - startTimeRef.current) / 1000)
        : 0;
      await save({
        wpm,
        accuracy,
        text_typed: typed,
        duration_seconds: duration,
        mode: testMode === 'timed' ? 'speed_test_timed' : 'speed_test',
        language: activeLanguage.code,
      });
    },
    [save, testMode, activeLanguage.code]
  );

  const { typedText, stats, activeKey, isShiftActive, handleKeyDown, handleKeyUp, reset } =
    useInputEngine({
      targetText,
      layout: activeLanguage.layout,
      onComplete: (s) => {
        if (testMode === 'passage') {
          handleComplete(s.wpm, s.accuracy, typedText);
        }
      },
    });

  // ── Timer logic ──
  useEffect(() => {
    if (!isStarted || isFinished) return;

    startTimeRef.current = startTimeRef.current ?? Date.now();

    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - (startTimeRef.current ?? Date.now())) / 1000);
      setElapsedTime(elapsed);

      if (testMode === 'timed') {
        const remaining = TIMED_DURATION - elapsed;
        setCountdown(Math.max(0, remaining));
        if (remaining <= 0) {
          handleComplete(stats.wpm, stats.accuracy, typedText);
        }
      }
    }, 250);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isStarted, isFinished, testMode, stats.wpm, stats.accuracy, typedText, handleComplete]);

  const handleStart = () => {
    startTimeRef.current = Date.now();
    setIsStarted(true);
    setIsFinished(false);
    setElapsedTime(0);
    setCountdown(TIMED_DURATION);
    reset();
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleReset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsStarted(false);
    setIsFinished(false);
    setElapsedTime(0);
    setCountdown(TIMED_DURATION);
    startTimeRef.current = null;
    reset();
    selectRandomText();
  };

  // ── Character comparison ──
  const targetGraphemes = splitGraphemes(targetText);
  const typedGraphemes = splitGraphemes(typedText);

  const getGraphemeStyle = (index: number) => {
    if (index >= typedGraphemes.length) {
      return index === typedGraphemes.length
        ? 'border-b-2 border-orange-500 text-gray-900'
        : 'text-gray-400';
    }
    return typedGraphemes[index] === targetGraphemes[index]
      ? 'text-green-700 bg-green-50 rounded'
      : 'text-red-600 bg-red-100 rounded';
  };

  // ── Countdown color ──
  const countdownColor =
    countdown > 30 ? 'text-gray-800' :
    countdown > 10 ? 'text-yellow-600' :
    'text-red-600 animate-pulse';

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Typing Speed Test</h1>
          <p className="text-gray-500 text-sm mt-1">ISTM standard: 5 grapheme clusters = 1 word</p>
        </div>
        <LanguageSelector />
      </div>

      {/* Mode Selector */}
      <div className="flex gap-3">
        {(['passage', 'timed'] as TestMode[]).map((mode) => (
          <button
            key={mode}
            id={`mode-${mode}`}
            onClick={() => { setTestMode(mode); handleReset(); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all ${
              testMode === mode
                ? 'bg-orange-600 text-white shadow'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-300'
            }`}
          >
            {mode === 'passage' ? <><Trophy size={16} /> Passage</> : <><Clock size={16} /> 60 Seconds</>}
          </button>
        ))}
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-md p-5 text-center border border-gray-100">
          <div className="flex items-center justify-center gap-2 text-blue-600 mb-2">
            <Timer size={20} />
            <span className="text-sm font-semibold uppercase tracking-wide">
              {testMode === 'timed' ? 'Remaining' : 'Time'}
            </span>
          </div>
          <div className={`text-3xl font-bold ${testMode === 'timed' ? countdownColor : 'text-gray-800'}`}>
            {testMode === 'timed' ? `${countdown}s` : `${elapsedTime}s`}
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-5 text-center border border-gray-100">
          <div className="flex items-center justify-center gap-2 text-orange-600 mb-2">
            <Trophy size={20} />
            <span className="text-sm font-semibold uppercase tracking-wide">WPM</span>
          </div>
          <div className="text-3xl font-bold text-gray-800">{stats.wpm}</div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-5 text-center border border-gray-100">
          <div className="flex items-center justify-center gap-2 text-green-600 mb-2">
            <Target size={20} />
            <span className="text-sm font-semibold uppercase tracking-wide">Accuracy</span>
          </div>
          <div className="text-3xl font-bold text-gray-800">{stats.accuracy}%</div>
        </div>
      </div>

      {/* Typing Area */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 space-y-6">
        {/* Target text */}
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            {testMode === 'timed' ? 'Type as much as you can' : 'Type this passage'} — {activeLanguage.name}
          </h3>
          <div
            className={`text-2xl leading-loose p-6 bg-gray-50 rounded-xl border-2 border-gray-200 min-h-[80px] ${activeLanguage.fontClass}`}
            style={{ fontFamily: activeLanguage.fontFamily }}
          >
            {targetGraphemes.map((char, i) => (
              <span key={i} className={`${getGraphemeStyle(i)} transition-colors`}>
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </div>
        </div>

        {/* Input area */}
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Your Input</h3>
          <div
            ref={inputRef}
            tabIndex={0}
            onKeyDown={isStarted && !isFinished ? handleKeyDown : undefined}
            onKeyUp={handleKeyUp}
            className={`
              w-full min-h-[80px] p-4 text-xl leading-loose rounded-xl border-2 outline-none
              ${isStarted && !isFinished
                ? 'border-orange-400 ring-2 ring-orange-100 bg-white cursor-text'
                : 'border-gray-200 bg-gray-50 cursor-default'
              }
              ${activeLanguage.fontClass}
            `}
            style={{ fontFamily: activeLanguage.fontFamily }}
            aria-label={`Typing input for ${activeLanguage.name}`}
          >
            {typedText || (
              <span className="text-gray-300 select-none text-xl">
                {isStarted ? 'Start typing…' : 'Click "Start Test" then type here'}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-2">
            ⌨️ Keyboard remapped to {activeLanguage.name} ({activeLanguage.layout.name}) — no OS changes needed
          </p>
        </div>

        {/* Controls */}
        <div className="flex gap-4">
          {!isStarted ? (
            <button
              id="btn-start-test"
              onClick={handleStart}
              className="flex-1 bg-orange-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-orange-700 transition-colors shadow-lg text-lg"
            >
              {testMode === 'timed' ? '▶ Start 60s Test' : '▶ Start Test'}
            </button>
          ) : (
            <button
              id="btn-reset-test"
              onClick={handleReset}
              className="flex-1 bg-gray-700 text-white px-8 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw size={20} /> Reset
            </button>
          )}
        </div>

        {/* Completion card */}
        {isFinished && (
          <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xl font-bold text-green-800">
                {testMode === 'timed' ? '⏱ Time\'s Up!' : '🎉 Test Complete!'}
              </h4>
              {/* Save status indicator */}
              <div className="flex items-center gap-2 text-sm">
                {saveStatus === 'saving' && <><Loader2 size={16} className="animate-spin text-gray-500" /><span className="text-gray-500">Saving…</span></>}
                {saveStatus === 'saved' && <><CheckCircle size={16} className="text-green-600" /><span className="text-green-600">Session saved</span></>}
                {saveStatus === 'error' && <><AlertCircle size={16} className="text-red-500" /><span className="text-red-500" title={saveError ?? ''}>Save failed</span></>}
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-sm text-green-700 font-medium">WPM</div>
                <div className="text-3xl font-bold text-green-900">{stats.wpm}</div>
              </div>
              <div>
                <div className="text-sm text-green-700 font-medium">Accuracy</div>
                <div className="text-3xl font-bold text-green-900">{stats.accuracy}%</div>
              </div>
              <div>
                <div className="text-sm text-green-700 font-medium">Characters</div>
                <div className="text-3xl font-bold text-green-900">{typedGraphemes.length}</div>
              </div>
              <div>
                <div className="text-sm text-green-700 font-medium">Time</div>
                <div className="text-3xl font-bold text-green-900">
                  {testMode === 'timed' ? `${TIMED_DURATION}s` : `${elapsedTime}s`}
                </div>
              </div>
            </div>
            <p className="text-xs text-green-700 text-center">
              Results saved to your dashboard {saveStatus === 'saved' ? '✓' : ''}
            </p>
          </div>
        )}
      </div>

      {/* Virtual Keyboard */}
      <VirtualKeyboard
        languageCode={activeLanguage.code}
        highlightKey={activeKey}
        showShift={isShiftActive}
      />
    </div>
  );
}
