import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Timer,
  RotateCcw,
  Trophy,
  Target,
  CheckCircle,
  AlertCircle,
  Loader2,
  Clock,
  Keyboard,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  BookOpen,
  Library,
  Flame,
  Award,
  ExternalLink,
} from 'lucide-react';
import VirtualKeyboard from '@features/keyboard/components/VirtualKeyboard';
import LanguageSelector from '@features/keyboard/components/LanguageSelector';
import { useLanguage } from '@features/keyboard/context/LanguageContext';
import { useInputEngine } from '@features/typing-engine/hooks/useInputEngine';
import { useSessionSave } from '@features/typing-engine/hooks/useSessionSave';
import { splitGraphemes } from '@features/typing-engine/utils/scriptUtils';
import { getNextTamil99Keystroke } from '@features/typing-engine/tamil99/tamil99KeyGuide';
import { readWithFallback } from '@shared/lib/localStorageMigration';
import {
  selectPassage,
  getNextContinuation,
  LITERATURE_CATEGORIES,
  getWorksByCategory,
  allTamilLiterature,
  DURATION_OPTIONS,
} from '@languages/tamil/literature';
import type { LiteratureCategory, LiteratureWork, SpeedTestDuration } from '@languages/tamil/literature';
import { useTranslation } from '@shared/i18n';

export default function SpeedTestPage() {
  const { activeLanguage } = useLanguage();
  const isTamil = activeLanguage.code === 'ta';
  const { t, language } = useTranslation();
  const isTamilUi = language === 'ta';

  // ── Duration Selection (1, 2, 3, 5 minutes) ──
  const [selectedDuration, setSelectedDuration] = useState<SpeedTestDuration>(() => {
    try {
      const saved = readWithFallback('tb_speedtest_duration', 'ti_speedtest_duration');
      const parsed = Number(saved);
      if ([60, 120, 180, 300].includes(parsed)) return parsed as SpeedTestDuration;
      return 60;
    } catch {
      return 60;
    }
  });

  // ── Literature Category & Work Selection ──
  const [selectedCategory, setSelectedCategory] = useState<LiteratureCategory>('all');
  const [selectedWorkId, setSelectedWorkId] = useState<string>('random');
  const [currentWork, setCurrentWork] = useState<LiteratureWork | null>(null);

  // ── Target Text & Flow State ──
  const [targetText, setTargetText] = useState('');
  const [isStarted, setIsStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [countdown, setCountdown] = useState<number>(selectedDuration);

  // Continuation tracking
  const continuationIndexRef = useRef<number>(0);
  const lastWorkIdRef = useRef<string | undefined>(undefined);
  const lastAuthorRef = useRef<string | undefined>(undefined);

  // Keyboard guidance toggle
  const [showKeyboard, setShowKeyboard] = useState<boolean>(() => {
    try {
      const saved = readWithFallback('tb_speedtest_show_keyboard', 'ti_speedtest_show_keyboard');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  const toggleKeyboard = () => {
    setShowKeyboard((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('tb_speedtest_show_keyboard', String(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const passageBoxRef = useRef<HTMLDivElement>(null);
  const activeCursorRef = useRef<HTMLSpanElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const { save, saveStatus, saveError } = useSessionSave();

  // ── Load or Refresh Passage ──
  const loadPassage = useCallback(
    (duration: SpeedTestDuration, category: LiteratureCategory, workId: string) => {
      if (!isTamil) {
        // Fallback for non-Tamil languages
        const texts = activeLanguage.speedTestTexts;
        const text = texts[Math.floor(Math.random() * texts.length)] || '';
        setTargetText(text);
        setCurrentWork(null);
        return;
      }

      const selection = selectPassage({
        category,
        workId,
        duration,
        lastWorkId: lastWorkIdRef.current,
        lastAuthor: lastAuthorRef.current,
      });

      setCurrentWork(selection.work);
      setTargetText(selection.targetText);
      continuationIndexRef.current = 0;
      lastWorkIdRef.current = selection.work.id;
      lastAuthorRef.current = selection.work.author;
    },
    [activeLanguage, isTamil]
  );

  // Initialize passage when language, duration, category or work changes (and not mid-test)
  useEffect(() => {
    if (!isStarted) {
      loadPassage(selectedDuration, selectedCategory, selectedWorkId);
    }
  }, [loadPassage, selectedDuration, selectedCategory, selectedWorkId, isStarted]);

  // Sync countdown whenever duration changes and test has not started
  useEffect(() => {
    if (!isStarted && !isFinished) {
      setCountdown(selectedDuration);
    }
  }, [selectedDuration, isStarted, isFinished]);

  // Focus passage automatically
  useEffect(() => {
    passageBoxRef.current?.focus();
  }, [targetText]);

  // ── Smooth continuation: when typing reaches end of text, append continuation ──
  const appendContinuation = useCallback(() => {
    if (!currentWork) return;
    const nextChunk = getNextContinuation(currentWork, continuationIndexRef.current);
    continuationIndexRef.current += 1;

    if (nextChunk) {
      setTargetText((prev) => `${prev} ${nextChunk}`);
    } else {
      // If exhausted explicit continuations, wrap around with a sequential repetition
      const loopPart = currentWork.passages[60] || currentWork.text;
      setTargetText((prev) => `${prev} ${loopPart}`);
    }
  }, [currentWork]);

  // ── onComplete callback — fires when time expires ──
  const handleComplete = useCallback(
    async (wpm: number, accuracy: number, typed: string) => {
      setIsFinished(true);
      if (timerRef.current) clearInterval(timerRef.current);

      const actualDuration = startTimeRef.current
        ? Math.round((Date.now() - startTimeRef.current) / 1000)
        : selectedDuration;

      await save({
        wpm,
        accuracy,
        text_typed: typed,
        duration_seconds: actualDuration,
        mode: 'speed_test_timed',
        language: activeLanguage.code,
      });
    },
    [save, selectedDuration, activeLanguage.code]
  );

  const { typedText, stats, activeCode, activeKey, isShiftActive, handleKeyDown, handleKeyUp, reset } =
    useInputEngine({
      targetText,
      layout: activeLanguage.layout,
      stopOnError: false,
      onComplete: () => {
        // In timed lessons, never end early! Continue smoothly with next section
        appendContinuation();
      },
    });

  // Next expected key guidance
  const nextGuidance = useMemo(() => {
    return getNextTamil99Keystroke(targetText, typedText);
  }, [targetText, typedText]);

  // Precision Character comparison
  const targetGraphemes = useMemo(() => splitGraphemes(targetText), [targetText]);
  const typedGraphemes = useMemo(() => splitGraphemes(typedText), [typedText]);

  // Auto-scroll passage view to keep cursor visible at comfortable vertical position (~35% from top)
  useEffect(() => {
    const container = passageBoxRef.current;
    const cursor = activeCursorRef.current;
    if (!container || !cursor) return;

    // Calculate position of cursor relative to container's scroll view
    const cursorOffsetTop = cursor.offsetTop;
    const containerHeight = container.clientHeight;

    // Position active line at ~32% from the top so previous line and 2-3 upcoming lines are visible
    const idealScrollTop = cursorOffsetTop - containerHeight * 0.32;

    container.scrollTo({
      top: Math.max(0, idealScrollTop),
      behavior: 'smooth',
    });
  }, [typedGraphemes.length]);

  // Check if nearing end of text to proactively append continuation
  useEffect(() => {
    if (isStarted && !isFinished && targetGraphemes.length > 0) {
      if (typedGraphemes.length >= targetGraphemes.length - 3) {
        appendContinuation();
      }
    }
  }, [typedGraphemes.length, targetGraphemes.length, isStarted, isFinished, appendContinuation]);

  // ── Accurate Timer Logic ──
  useEffect(() => {
    if (!isStarted || isFinished) return;

    startTimeRef.current = startTimeRef.current ?? Date.now();

    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - (startTimeRef.current ?? Date.now())) / 1000);
      setElapsedTime(elapsed);

      const remaining = selectedDuration - elapsed;
      setCountdown(Math.max(0, remaining));

      if (remaining <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        handleComplete(stats.wpm, stats.accuracy, typedText);
      }
    }, 250);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isStarted, isFinished, selectedDuration, stats.wpm, stats.accuracy, typedText, handleComplete]);

  // Duration change handler
  const handleDurationChange = (duration: SpeedTestDuration) => {
    if (isStarted && !isFinished) return; // Protected against accidental reset
    setSelectedDuration(duration);
    setCountdown(duration);
    try {
      localStorage.setItem('tb_speedtest_duration', String(duration));
    } catch {
      /* ignore */
    }
    loadPassage(duration, selectedCategory, selectedWorkId);
  };

  const handleStart = () => {
    startTimeRef.current = Date.now();
    setIsStarted(true);
    setIsFinished(false);
    setElapsedTime(0);
    setCountdown(selectedDuration);
    reset();
    setTimeout(() => passageBoxRef.current?.focus(), 50);
  };

  const handleReset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsStarted(false);
    setIsFinished(false);
    setElapsedTime(0);
    setCountdown(selectedDuration);
    startTimeRef.current = null;
    reset();
    loadPassage(selectedDuration, selectedCategory, selectedWorkId);
    setTimeout(() => passageBoxRef.current?.focus(), 50);
  };

  // Auto-start on any physical keypress & handle Esc for reset
  const handleKeyDownWrapper = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      handleReset();
      return;
    }
    if (!isStarted && !isFinished && e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt') {
      setIsStarted(true);
      startTimeRef.current = Date.now();
    }
    handleKeyDown(e);
  };

  const getGraphemeStyle = (index: number) => {
    const isTyped = index < typedGraphemes.length;
    const isLastTyped = index === typedGraphemes.length - 1;
    const isCursor = index === typedGraphemes.length;

    if (isTyped) {
      if (typedGraphemes[index] === targetGraphemes[index]) {
        return 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 rounded font-semibold';
      }
      if (isLastTyped && targetGraphemes[index]?.startsWith(typedGraphemes[index])) {
        return 'text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 rounded font-bold animate-pulse';
      }
      return 'text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-950/60 rounded font-bold underline';
    }
    return isCursor
      ? 'border-b-4 border-orange-500 bg-orange-100/60 dark:bg-orange-950/60 text-slate-900 dark:text-slate-100 rounded font-bold'
      : 'text-slate-400 dark:text-slate-600';
  };

  // Timer formatted as mm:ss
  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const countdownColor =
    countdown > 30
      ? 'text-slate-800 dark:text-slate-100'
      : countdown > 10
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-rose-600 dark:text-rose-400 animate-pulse';

  // Speed level evaluation
  const getSpeedTier = (wpm: number) => {
    if (wpm >= 40)
      return {
        title: isTamilUi ? 'மின்னல் வேகம்' : t('speedTest.tierExpert'),
        badge: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
      };
    if (wpm >= 25)
      return {
        title: isTamilUi ? 'வேகத் தட்டச்சாளர்' : t('speedTest.tierFast'),
        badge: 'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-800',
      };
    if (wpm >= 15)
      return {
        title: isTamilUi ? 'இடைநிலை' : t('speedTest.tierIntermediate'),
        badge: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800',
      };
    return {
      title: isTamilUi ? 'தொடக்க நிலை' : t('speedTest.tierPracticing'),
      badge: 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700',
    };
  };

  // Available works for dropdown
  const availableWorks = useMemo(() => {
    return selectedCategory === 'all' ? allTamilLiterature : getWorksByCategory(selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="max-w-5xl mx-auto space-y-7 select-none" onClick={() => passageBoxRef.current?.focus()}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800/50 flex items-center gap-1 font-tamil">
              <Sparkles size={12} /> {t('speedTest.badge')}
            </span>
          </div>
          <h1 className={`text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight ${isTamilUi ? 'font-tamil' : ''}`}>
            {t('speedTest.title')}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {t('speedTest.subtitle')}
          </p>
        </div>
        <LanguageSelector />
      </div>

      {/* ── 1. Duration Selector UI (1 min | 2 min | 3 min | 5 min) ── */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-orange-600 dark:text-orange-400" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              {t('speedTest.durationLabel')}
            </span>
            {isStarted && !isFinished && (
              <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800">
                {t('speedTest.testLocked')}
              </span>
            )}
          </div>

          {/* Keyboard Guidance Toggle */}
          <button
            type="button"
            onClick={toggleKeyboard}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition shadow-sm ${
              showKeyboard
                ? 'bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
            title="Toggle Virtual Keyboard"
          >
            <Keyboard size={14} className={showKeyboard ? 'text-orange-600 dark:text-orange-400' : 'text-slate-400'} />
            <span>{t('speedTest.keyboardLabel')}</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono uppercase ${
                showKeyboard
                  ? 'bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {showKeyboard ? t('speedTest.on') : t('speedTest.off')}
            </span>
            {showKeyboard ? <Eye size={12} className="text-slate-400" /> : <EyeOff size={12} className="text-slate-400" />}
          </button>
        </div>

        {/* Four Clearly Visible Duration Options */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {DURATION_OPTIONS.map((opt) => {
            const isSelected = selectedDuration === opt.duration;
            const disabled = isStarted && !isFinished;
            const durationLabel = isTamilUi ? opt.labelTamil : opt.label;
            const durationSub = isTamilUi ? opt.label : opt.labelTamil;
            return (
              <button
                key={opt.duration}
                id={`btn-duration-${opt.duration}`}
                disabled={disabled}
                onClick={() => handleDurationChange(opt.duration)}
                className={`relative flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                  isSelected
                    ? 'border-orange-600 bg-orange-50/80 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300 shadow-sm shadow-orange-500/10'
                    : 'border-slate-200 dark:border-slate-800 hover:border-orange-300 dark:hover:border-orange-800/60 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:scale-[1.01]'}`}
              >
                <div className="flex items-center gap-1.5">
                  <span className={`text-base font-black tracking-tight ${isTamilUi ? 'font-tamil' : ''}`}>{durationLabel}</span>
                  <span className="text-xs opacity-75 font-semibold">({opt.duration}s)</span>
                </div>
                <div className="text-[11px] font-medium opacity-80 mt-0.5">{durationSub}</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-mono">
                  {t('speedTest.targetChars', { count: opt.preferred })}
                </div>
                {isSelected && (
                  <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-orange-600 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 2. Literature Category & Work Selection Bar (Tamil) ── */}
      {isTamil && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Library size={16} className="text-orange-600 dark:text-orange-400" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                {t('speedTest.categoryLabel')}
              </span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {t('speedTest.worksCount', { count: allTamilLiterature.length })}
            </span>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {LITERATURE_CATEGORIES.map((cat) => {
              const label =
                cat.id === 'all'
                  ? isTamilUi ? 'அனைத்துப் படைப்புகளும்' : 'All Literature'
                  : cat.id === 'bharathiar'
                  ? isTamilUi ? 'பாரதியார் கவிதைகள்' : 'Bharathiar'
                  : cat.id === 'gandhi'
                  ? isTamilUi ? 'காந்தியடிகளின் கடிதங்கள்' : 'Gandhi Letters'
                  : cat.id === 'pudhumaipithan'
                  ? isTamilUi ? 'புதுமைப்பித்தன் சிறுகதைகள்' : 'Pudhumaipithan'
                  : isTamilUi ? 'பிற தமிழ் இலக்கியங்கள்' : 'Classical & Modern';

              return (
                <button
                  key={cat.id}
                  id={`cat-${cat.id}`}
                  disabled={isStarted && !isFinished}
                  onClick={() => {
                    if (isStarted && !isFinished) return;
                    setSelectedCategory(cat.id);
                    setSelectedWorkId('random');
                    loadPassage(selectedDuration, cat.id, 'random');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    selectedCategory === cat.id
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  } ${isStarted && !isFinished ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  <span>{label}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200/60 dark:bg-slate-700 font-mono">
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Specific Work Selector Dropdown */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
            <label htmlFor="work-select" className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('speedTest.selectWorkLabel')}
            </label>
            <select
              id="work-select"
              disabled={isStarted && !isFinished}
              value={selectedWorkId}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedWorkId(val);
                loadPassage(selectedDuration, selectedCategory, val);
              }}
              className="text-xs font-medium bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 outline-none focus:border-orange-500"
            >
              <option value="random">{t('speedTest.randomWork')}</option>
              {availableWorks.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.titleTamil} — {w.authorTamil}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* ── 3. Literary Work Attribution & Metadata Card ── */}
      {isTamil && currentWork && (
        <div className="bg-gradient-to-r from-orange-500/5 via-amber-500/5 to-transparent dark:from-orange-950/20 dark:via-amber-950/10 dark:to-transparent rounded-2xl p-4 border border-orange-200/60 dark:border-orange-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BookOpen size={16} className="text-orange-600 dark:text-orange-400 shrink-0" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                {currentWork.titleTamil}
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                • {currentWork.authorTamil} ({currentWork.publicationDate})
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>{currentWork.attribution}</span>
              {currentWork.sourceUrl && (
                <a
                  href={currentWork.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-0.5 font-medium"
                >
                  {currentWork.sourceTitle}
                  <ExternalLink size={10} />
                </a>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-sm">
              {t('speedTest.passageChars', { count: targetGraphemes.length })}
            </span>
            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
              {currentWork.license}
            </span>
          </div>
        </div>
      )}

      {/* ── 4. Stats & Progress Bar ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Timer Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm p-4 text-center border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-center gap-1.5 text-blue-600 dark:text-blue-400 mb-0.5">
            <Timer size={16} />
            <span className="text-[11px] font-bold uppercase tracking-wider">{t('speedTest.timeRemaining')}</span>
          </div>
          <div className={`text-2xl sm:text-3xl font-black ${countdownColor}`}>
            {formatTimer(countdown)}
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
            {countdown}s / {selectedDuration}s
          </div>
        </div>

        {/* Speed Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm p-4 text-center border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-center gap-1.5 text-orange-600 dark:text-orange-400 mb-0.5">
            <Trophy size={16} />
            <span className="text-[11px] font-bold uppercase tracking-wider">{t('speedTest.speedWpm')}</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-orange-600 dark:text-orange-400">
            {stats.wpm}
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500">{t('speedTest.wordsPerMin')}</div>
        </div>

        {/* Accuracy Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm p-4 text-center border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-center gap-1.5 text-emerald-600 dark:text-emerald-400 mb-0.5">
            <Target size={16} />
            <span className="text-[11px] font-bold uppercase tracking-wider">{t('speedTest.accuracy')}</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {stats.accuracy}%
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500">{t('speedTest.correctKeystrokes')}</div>
        </div>

        {/* Characters Typed Progress */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm p-4 text-center border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-center gap-1.5 text-purple-600 dark:text-purple-400 mb-0.5">
            <Flame size={16} />
            <span className="text-[11px] font-bold uppercase tracking-wider">{t('speedTest.progress')}</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-purple-600 dark:text-purple-400">
            {typedGraphemes.length}
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500">
            {t('speedTest.charsRatio', { total: targetGraphemes.length })}
          </div>
        </div>
      </div>

      {/* ── 5. Spacious Interactive Typing Arena ── */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isStarted && !isFinished ? 'bg-orange-500 animate-ping' : 'bg-slate-400'}`} />
              {t('speedTest.arenaTitle')}
            </h3>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              {t('speedTest.arenaHint')}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
            <span>{t('speedTest.progress')}:</span>
            <span className="font-bold text-orange-600 dark:text-orange-400">
              {Math.min(100, Math.round((typedGraphemes.length / Math.max(1, targetGraphemes.length)) * 100))}%
            </span>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span>{typedGraphemes.length} / {targetGraphemes.length} {isTamilUi ? 'எழுத்துக்கள்' : 'characters'}</span>
          </div>
        </div>

        {/* Large, Spacious Passage Box with Auto-scroll & Vertical Caret */}
        <div
          ref={passageBoxRef}
          tabIndex={0}
          onKeyDown={!isFinished ? handleKeyDownWrapper : undefined}
          onKeyUp={handleKeyUp}
          className={`
            w-full min-h-[300px] sm:min-h-[360px] max-h-[400px] sm:max-h-[460px]
            overflow-y-auto p-6 sm:p-8 rounded-2xl border-2 outline-none cursor-text font-tamil
            transition-all scroll-smooth select-none relative
            text-2xl sm:text-[28px] md:text-3xl leading-[3.6rem] sm:leading-[4.2rem]
            bg-[linear-gradient(to_bottom,transparent_96%,rgba(226,232,240,0.5)_96%)]
            dark:bg-[linear-gradient(to_bottom,transparent_96%,rgba(51,65,85,0.4)_96%)]
            bg-[length:100%_4.2rem]
            ${
              isStarted && !isFinished
                ? 'border-orange-500 ring-4 ring-orange-500/20 bg-white dark:bg-slate-900 shadow-lg shadow-orange-500/5'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/30 hover:border-orange-300 dark:hover:border-slate-600'
            }
          `}
          style={{ fontFamily: activeLanguage.fontFamily }}
        >
          {targetGraphemes.map((char, i) => {
            const isCursor = i === typedGraphemes.length;
            return (
              <span
                key={i}
                ref={isCursor ? activeCursorRef : null}
                className={`relative inline-block ${getGraphemeStyle(i)} transition-colors`}
              >
                {/* Modern blinking vertical caret directly at typing position */}
                {isCursor && (
                  <span className="absolute -left-[3px] -top-1 -bottom-1 w-[3.5px] bg-orange-600 dark:orange-400 rounded-full animate-pulse shadow-md shadow-orange-500/50 z-10" />
                )}
                {char === ' ' ? '\u00A0' : char}
              </span>
            );
          })}
        </div>

        {/* Sleek Live Status & Keystroke Feedback Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <span className={`w-2.5 h-2.5 rounded-full ${isStarted ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
            <span className="font-medium">
              {isStarted
                ? t('speedTest.statusRunning')
                : t('speedTest.statusIdle')}
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-slate-500 dark:text-slate-400">
            <span className="text-[11px] uppercase tracking-wider">{t('speedTest.directInput')}</span>
            <span className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 font-bold border border-slate-200 dark:border-slate-700 min-w-[120px] max-w-[240px] truncate text-center text-sm">
              {typedText ? typedText.slice(-15) : '—'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          {!isStarted ? (
            <button
              id="btn-start-test"
              onClick={handleStart}
              className="flex-1 bg-orange-600 hover:bg-orange-700 text-white px-8 py-3.5 rounded-2xl font-bold transition shadow-lg shadow-orange-500/20 text-base flex items-center justify-center gap-2"
            >
              {t('speedTest.startTestBtn', { minutes: selectedDuration / 60 })}
            </button>
          ) : (
            <button
              id="btn-reset-test"
              onClick={handleReset}
              className="flex-1 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white px-8 py-3.5 rounded-2xl font-bold transition flex items-center justify-center gap-2"
            >
              <RotateCcw size={18} /> {t('speedTest.resetBtn')}
            </button>
          )}

          <button
            type="button"
            disabled={isStarted && !isFinished}
            onClick={() => {
              if (isStarted && !isFinished) return;
              loadPassage(selectedDuration, selectedCategory, 'random');
              setSelectedWorkId('random');
              reset();
            }}
            className={`px-6 py-3.5 rounded-2xl font-bold text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition flex items-center justify-center gap-2 ${
              isStarted && !isFinished ? 'opacity-60 cursor-not-allowed' : ''
            }`}
          >
            <BookOpen size={16} /> {t('speedTest.nextPassageBtn')}
          </button>
        </div>

        {/* Save Status Feedback */}
        {saveStatus === 'saving' && (
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Loader2 className="animate-spin text-orange-600" size={16} />
            {t('speedTest.saving')}
          </div>
        )}
        {saveStatus === 'saved' && (
          <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
            <CheckCircle size={16} />
            {t('speedTest.saved')}
          </div>
        )}
        {saveStatus === 'error' && (
          <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400">
            <AlertCircle size={16} />
            {t('speedTest.localBackup', { error: saveError || '' })}
          </div>
        )}
      </div>

      {/* ── 6. Virtual Keyboard & Hand Visualizer with Next Expected Key Glow ── */}
      {showKeyboard && isTamil && (
        <div className="transition-all duration-300">
          <VirtualKeyboard
            highlightKey={nextGuidance ? nextGuidance.code : activeKey}
            activeKeys={activeCode ? [activeCode] : []}
            activeFinger={nextGuidance?.finger}
            requiresShift={nextGuidance?.requiresShift}
            showShift={isShiftActive || Boolean(nextGuidance?.requiresShift)}
            showHands={true}
          />
        </div>
      )}

      {/* ── 7. Speed Test Results Modal ── */}
      {isFinished && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden text-center p-8">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center shadow-inner">
                <Sparkles size={36} />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-1">
              {t('speedTest.resultTitle')}
            </h2>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">
              {t('speedTest.resultSubtitle', { minutes: selectedDuration / 60 })}
            </p>

            {/* Work Title Attribution in Result */}
            {currentWork && (
              <div className="mb-4 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 py-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 inline-block">
                📖 {currentWork.titleTamil} — {currentWork.authorTamil}
              </div>
            )}

            {/* Speed Tier Badge */}
            <div className="mb-6 flex justify-center">
              <span className={`px-4 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 ${getSpeedTier(stats.wpm).badge}`}>
                <Award size={14} />
                {getSpeedTier(stats.wpm).title}
              </span>
            </div>

            {/* Performance Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              <div className="bg-orange-50 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-900/40 rounded-2xl p-3">
                <div className="text-[11px] font-bold text-orange-700 dark:text-orange-400 uppercase tracking-wider mb-0.5">{t('speedTest.resultSpeed')}</div>
                <div className="text-2xl font-black text-orange-600 dark:text-orange-400">{stats.wpm}</div>
                <div className="text-[10px] text-orange-500">WPM</div>
              </div>

              <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 rounded-2xl p-3">
                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-0.5">{t('speedTest.resultAccuracy')}</div>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{stats.accuracy}%</div>
                <div className="text-[10px] text-emerald-500">{t('speedTest.correctKeystrokes')}</div>
              </div>

              <div className="bg-sky-50 dark:bg-sky-950/30 border border-sky-100 dark:border-sky-900/40 rounded-2xl p-3">
                <div className="text-[11px] font-bold text-sky-700 dark:text-sky-400 uppercase tracking-wider mb-0.5">{t('speedTest.resultTime')}</div>
                <div className="text-2xl font-black text-sky-600 dark:text-sky-400">{elapsedTime}s</div>
                <div className="text-[10px] text-sky-500">{t('speedTest.resultTimeSub', { minutes: selectedDuration / 60 })}</div>
              </div>

              <div className="bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40 rounded-2xl p-3">
                <div className="text-[11px] font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider mb-0.5">{t('speedTest.resultChars')}</div>
                <div className="text-2xl font-black text-purple-600 dark:text-purple-400">{stats.graphemeCount}</div>
                <div className="text-[10px] text-purple-500">{t('speedTest.resultCharsSub', { keystrokes: stats.physicalKeystrokes, errors: stats.errorCount })}</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleReset}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition"
              >
                <RotateCcw size={16} />
                {t('speedTest.tryAgainBtn')}
              </button>
              <button
                onClick={() => {
                  handleReset();
                  loadPassage(selectedDuration, selectedCategory, 'random');
                  setSelectedWorkId('random');
                }}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm bg-orange-600 hover:bg-orange-700 text-white shadow-lg shadow-orange-500/20 transition"
              >
                {t('speedTest.nextPassageBtn')}
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
