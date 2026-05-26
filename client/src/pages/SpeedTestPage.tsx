import { useState, useEffect, useRef, useCallback } from 'react';
import { Timer, RotateCcw, Trophy, Target } from 'lucide-react';
import VirtualKeyboard from '@features/keyboard/components/VirtualKeyboard';
import LanguageSelector from '@features/keyboard/components/LanguageSelector';
import { useLanguage } from '@features/keyboard/context/LanguageContext';
import { useInputEngine } from '@features/typing-engine/hooks/useInputEngine';
import { splitGraphemes } from '@features/typing-engine/utils/scriptUtils';

/**
 * SpeedTestPage — /speed-test route.
 *
 * Key improvements over original:
 * - Uses InputEngine: physical keys → Indian Unicode characters (real IME)
 * - Language selector: Tamil / Hindi / Kannada switchable without page reload
 * - Correct WPM: 5 grapheme clusters = 1 word (ISTM standard, not space-split)
 * - Accurate character comparison: grapheme cluster level, not codepoint level
 * - VirtualKeyboard highlights the correct key for the active language
 */
export default function SpeedTestPage() {
  const { activeLanguage } = useLanguage();
  const [targetText, setTargetText] = useState('');
  const [isStarted, setIsStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const inputRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const selectRandomText = useCallback(() => {
    const texts = activeLanguage.speedTestTexts;
    const idx = Math.floor(Math.random() * texts.length);
    setTargetText(texts[idx]);
  }, [activeLanguage]);

  useEffect(() => {
    selectRandomText();
  }, [selectRandomText]);

  const { typedText, stats, activeKey, isShiftActive, handleKeyDown, handleKeyUp, reset } =
    useInputEngine({
      targetText,
      layout: activeLanguage.layout,
      onComplete: (s) => {
        setIsFinished(true);
        if (timerRef.current) clearInterval(timerRef.current);
      },
    });

  // Live timer
  useEffect(() => {
    if (isStarted && !isFinished) {
      startTimeRef.current = Date.now();
      timerRef.current = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - (startTimeRef.current ?? Date.now())) / 1000));
      }, 500);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isStarted, isFinished]);

  const handleStart = () => {
    setIsStarted(true);
    setIsFinished(false);
    setElapsedTime(0);
    reset();
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleReset = () => {
    setIsStarted(false);
    setIsFinished(false);
    setElapsedTime(0);
    if (timerRef.current) clearInterval(timerRef.current);
    reset();
    selectRandomText();
  };

  // Character-level comparison for target text highlighting (grapheme-aware)
  const targetGraphemes = splitGraphemes(targetText);
  const typedGraphemes = splitGraphemes(typedText);

  const getGraphemeStyle = (index: number) => {
    if (index >= typedGraphemes.length) return 'text-gray-400';
    if (index === typedGraphemes.length - 1) return 'text-gray-900 underline decoration-orange-500 decoration-2';
    return typedGraphemes[index] === targetGraphemes[index]
      ? 'text-green-700 bg-green-50 rounded'
      : 'text-red-600 bg-red-50 rounded';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Typing Speed Test</h1>
          <p className="text-gray-500 text-sm mt-1">
            WPM calculated using ISTM standard (5 grapheme clusters = 1 word)
          </p>
        </div>
        <LanguageSelector />
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-md p-5 text-center border border-gray-100">
          <div className="flex items-center justify-center gap-2 text-blue-600 mb-2">
            <Timer size={20} />
            <span className="text-sm font-semibold uppercase tracking-wide">Time</span>
          </div>
          <div className="text-3xl font-bold text-gray-800">{elapsedTime}s</div>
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
        {/* Target text with per-grapheme coloring */}
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Target Text — {activeLanguage.name}
          </h3>
          <div
            className={`text-2xl leading-loose p-6 bg-gray-50 rounded-xl border-2 border-gray-200 min-h-[80px] ${activeLanguage.fontClass}`}
            style={{ fontFamily: activeLanguage.fontFamily }}
          >
            {targetGraphemes.map((char, i) => (
              <span key={i} className={`${getGraphemeStyle(i)} transition-colors`}>
                {char}
              </span>
            ))}
          </div>
        </div>

        {/* Typing input — contentEditable div driven by InputEngine */}
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Your Input
          </h3>
          <div
            ref={inputRef}
            tabIndex={0}
            onKeyDown={isStarted && !isFinished ? handleKeyDown : undefined}
            onKeyUp={handleKeyUp}
            className={`
              w-full min-h-[80px] p-4 text-xl leading-loose rounded-xl border-2 outline-none
              ${isStarted && !isFinished
                ? 'border-orange-400 ring-2 ring-orange-100 bg-white cursor-text'
                : 'border-gray-200 bg-gray-50 cursor-not-allowed'
              }
              ${activeLanguage.fontClass}
            `}
            style={{ fontFamily: activeLanguage.fontFamily }}
            aria-label="Typing input area"
            aria-readonly={!isStarted || isFinished}
          >
            {typedText || (
              <span className="text-gray-400 select-none">
                {isStarted ? 'Start typing...' : 'Click "Start Test" then type here'}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-2">
            ⌨️ Your physical keyboard is mapped to {activeLanguage.name} ({activeLanguage.layout.name}) — no OS changes needed
          </p>
        </div>

        {/* Controls */}
        <div className="flex gap-4">
          {!isStarted ? (
            <button
              id="btn-start-test"
              onClick={handleStart}
              className="flex-1 bg-orange-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-orange-700 transition-colors shadow-lg"
            >
              Start Test
            </button>
          ) : (
            <button
              id="btn-reset-test"
              onClick={handleReset}
              className="flex-1 bg-gray-700 text-white px-8 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw size={20} />
              Reset
            </button>
          )}
        </div>

        {/* Completion card */}
        {isFinished && (
          <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl">
            <h4 className="text-xl font-bold text-green-800 mb-4">🎉 Test Complete!</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-sm text-green-700 font-medium">WPM</div>
                <div className="text-2xl font-bold text-green-900">{stats.wpm}</div>
              </div>
              <div>
                <div className="text-sm text-green-700 font-medium">Accuracy</div>
                <div className="text-2xl font-bold text-green-900">{stats.accuracy}%</div>
              </div>
              <div>
                <div className="text-sm text-green-700 font-medium">Characters</div>
                <div className="text-2xl font-bold text-green-900">{typedGraphemes.length}</div>
              </div>
              <div>
                <div className="text-sm text-green-700 font-medium">Time</div>
                <div className="text-2xl font-bold text-green-900">{elapsedTime}s</div>
              </div>
            </div>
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
