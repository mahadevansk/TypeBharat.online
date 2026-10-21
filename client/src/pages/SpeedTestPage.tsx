import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Timer, RotateCcw, Trophy, Target, CheckCircle, AlertCircle, Loader2, Clock } from 'lucide-react';
import VirtualKeyboard from '@features/keyboard/components/VirtualKeyboard';
import LanguageSelector from '@features/keyboard/components/LanguageSelector';
import { useLanguage } from '@features/keyboard/context/LanguageContext';
import { useInputEngine } from '@features/typing-engine/hooks/useInputEngine';
import { useSessionSave } from '@features/typing-engine/hooks/useSessionSave';
import { splitGraphemes } from '@features/typing-engine/utils/scriptUtils';
import { getNextTamil99Keystroke } from '@features/typing-engine/tamil99/tamil99KeyGuide';

type TestMode = 'passage' | 'timed';
const TIMED_DURATION = 60; // seconds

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

  // Focus input automatically
  useEffect(() => {
    inputRef.current?.focus();
  }, [targetText]);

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
        duration_seconds: Math.max(1, duration),
        mode: testMode === 'timed' ? 'speed_test_timed' : 'speed_test',
        language: activeLanguage.code,
      });
    },
    [save, testMode, activeLanguage.code]
  );

  const { typedText, stats, activeCode, activeKey, isShiftActive, handleKeyDown, handleKeyUp, reset } =
    useInputEngine({
      targetText,
      layout: activeLanguage.layout,
      stopOnError: false,
      onComplete: (s) => {
        if (testMode === 'passage') {
          handleComplete(s.wpm, s.accuracy, typedText);
        }
      },
    });

  // Next expected key guidance
  const nextGuidance = useMemo(() => {
    return getNextTamil99Keystroke(targetText, typedText);
  }, [targetText, typedText]);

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
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // Auto-start on any physical keypress
  const handleKeyDownWrapper = (e: React.KeyboardEvent) => {
    if (!isStarted && !isFinished && e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt') {
      setIsStarted(true);
      startTimeRef.current = Date.now();
    }
    handleKeyDown(e);
  };

  // ── Precision Character comparison ──
  const targetGraphemes = splitGraphemes(targetText);
  const typedGraphemes = splitGraphemes(typedText);

  const getGraphemeStyle = (index: number) => {
    const isTyped = index < typedGraphemes.length;
    const isLastTyped = index === typedGraphemes.length - 1;
    const isCursor = index === typedGraphemes.length;

    if (isTyped) {
      if (typedGraphemes[index] === targetGraphemes[index]) {
        return 'text-green-700 bg-green-50 rounded font-semibold';
      }
      if (isLastTyped && targetGraphemes[index]?.startsWith(typedGraphemes[index])) {
        return 'text-amber-800 bg-amber-100 rounded font-bold animate-pulse';
      }
      return 'text-red-600 bg-red-100 rounded font-bold underline';
    }
    return isCursor
      ? 'border-b-4 border-orange-500 bg-orange-100/60 text-gray-900 rounded'
      : 'text-gray-400';
  };

  const countdownColor =
    countdown > 30 ? 'text-gray-800' :
    countdown > 10 ? 'text-yellow-600' :
    'text-red-600 animate-pulse';

  return (
    <div className="max-w-5xl mx-auto space-y-8" onClick={() => inputRef.current?.focus()}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900">தமிழ்99 வேகப் பரிசோதனை (Speed Test)</h1>
          <p className="text-gray-500 text-sm mt-1">ISTM முறை: 5 விசை அழுத்தங்கள் = 1 சொல் (5 keystrokes = 1 word)</p>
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
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all ${
              testMode === mode
                ? 'bg-orange-600 text-white shadow-md shadow-orange-500/20'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-300'
            }`}
          >
            {mode === 'passage' ? <><Trophy size={16} /> பத்தி முறை (Full Passage)</> : <><Clock size={16} /> 60 வினாடிகள் (60s Timed)</>}
          </button>
        ))}
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl shadow-sm p-5 text-center border border-gray-200">
          <div className="flex items-center justify-center gap-2 text-blue-600 mb-1">
            <Timer size={18} />
            <span className="text-xs font-bold uppercase tracking-wider">
              {testMode === 'timed' ? 'மீதமுள்ள நேரம்' : 'சென்ற நேரம்'}
            </span>
          </div>
          <div className={`text-3xl font-black ${testMode === 'timed' ? countdownColor : 'text-gray-900'}`}>
            {testMode === 'timed' ? `${countdown}s` : `${elapsedTime}s`}
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-5 text-center border border-gray-200">
          <div className="flex items-center justify-center gap-2 text-orange-600 mb-1">
            <Trophy size={18} />
            <span className="text-xs font-bold uppercase tracking-wider">வேகம் (WPM)</span>
          </div>
          <div className="text-3xl font-black text-orange-600">{stats.wpm}</div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-5 text-center border border-gray-200">
          <div className="flex items-center justify-center gap-2 text-green-600 mb-1">
            <Target size={18} />
            <span className="text-xs font-bold uppercase tracking-wider">துல்லியம்</span>
          </div>
          <div className="text-3xl font-black text-emerald-600">{stats.accuracy}%</div>
        </div>
      </div>

      {/* Typing Area */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-8 space-y-6">
        {/* Target text */}
        <div>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
            {testMode === 'timed' ? 'முடிந்தவரை வேகமாகத் தட்டச்சு செய்க' : 'கீழே உள்ள வாக்கியத்தைத் தட்டச்சு செய்க'}
          </h3>
          <div
            className="text-2xl leading-loose p-6 bg-slate-50/80 rounded-2xl border-2 border-slate-200 min-h-[90px] font-tamil select-none"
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
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">உங்கள் உள்ளீடு</h3>
            <span className="text-xs text-orange-600 font-semibold">
              {isStarted ? '● தேர்வு இயங்குகிறது' : '💡 தட்டச்சு செய்யத் தொடங்கியவுடன் நேரம் தொடங்கும்'}
            </span>
          </div>
          <div
            ref={inputRef}
            tabIndex={0}
            onKeyDown={!isFinished ? handleKeyDownWrapper : undefined}
            onKeyUp={handleKeyUp}
            className={`
              w-full min-h-[90px] p-5 text-2xl leading-loose rounded-2xl border-2 outline-none cursor-text font-tamil transition-all
              ${isStarted && !isFinished
                ? 'border-orange-500 ring-4 ring-orange-100 bg-white shadow-sm'
                : 'border-gray-200 bg-gray-50'
              }
            `}
            style={{ fontFamily: activeLanguage.fontFamily }}
          >
            {typedText || (
              <span className="text-gray-300 select-none text-xl">
                இங்கு கிளிக் செய்து நேரடியாகத் தட்டச்சு செய்க…
              </span>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-4">
          {!isStarted ? (
            <button
              id="btn-start-test"
              onClick={handleStart}
              className="flex-1 bg-orange-600 hover:bg-orange-700 text-white px-8 py-3.5 rounded-2xl font-bold transition shadow-lg shadow-orange-500/20 text-base"
            >
              {testMode === 'timed' ? '▶ 60s தேர்வைத் தொடங்கு' : '▶ தேர்வைத் தொடங்கு (Start Test)'}
            </button>
          ) : (
            <button
              id="btn-reset-test"
              onClick={handleReset}
              className="flex-1 bg-gray-800 hover:bg-gray-900 text-white px-8 py-3.5 rounded-2xl font-bold transition flex items-center justify-center gap-2"
            >
              <RotateCcw size={18} /> மீண்டும் தொடங்கு (Reset)
            </button>
          )}
        </div>

        {/* Save Status Feedback */}
        {saveStatus === 'saving' && (
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Loader2 className="animate-spin text-orange-600" size={16} />
            முடிவுகள் சேமிக்கப்படுகின்றன…
          </div>
        )}
        {saveStatus === 'saved' && (
          <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
            <CheckCircle size={16} />
            முடிவுகள் வெற்றிகரமாக சேமிக்கப்பட்டன!
          </div>
        )}
        {saveStatus === 'error' && (
          <div className="flex items-center gap-2 text-sm text-amber-600">
            <AlertCircle size={16} />
            உள்ளூர் நினைவகத்தில் சேமிக்கப்பட்டது ({saveError})
          </div>
        )}
      </div>

      {/* 5-Row Visual Keyboard and Hand Visualizer with Next Expected Key Glow */}
      <VirtualKeyboard
        highlightKey={nextGuidance ? nextGuidance.code : activeKey}
        activeKeys={activeCode ? [activeCode] : []}
        activeFinger={nextGuidance?.finger}
        requiresShift={nextGuidance?.requiresShift}
        showShift={isShiftActive || Boolean(nextGuidance?.requiresShift)}
        showHands={true}
      />
    </div>
  );
}
