import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { CheckCircle2, Lock, RotateCcw, ArrowLeft, AlertTriangle, Volume2, VolumeX } from 'lucide-react';
import type { CurriculumLesson } from '../../curriculum/curriculumData';
import {
  isStageUnlocked,
  recordStageCompletion,
  getStageProgress,
} from '../../curriculum/curriculumProgress';
import { useInputEngine } from '../../typing-engine/hooks/useInputEngine';
import { splitGraphemes, getClusterProgress } from '../../typing-engine/utils/scriptUtils';
import { VirtualKeyboard } from '../../keyboard/components/VirtualKeyboard';
import { LessonResultsModal } from './LessonResultsModal';
import { saveTypingSession } from '../../../shared/lib/supabase';
import { tamil99Layout } from '../../../languages/tamil/tamilKeyboard';
import { FINGER_COLOR_MAP } from '../../typing-engine/tamil99/tamil99Constants';
import { getNextTamil99Keystroke } from '../../typing-engine/tamil99/tamil99KeyGuide';
import { useTranslation } from '@shared/i18n';
import { useKeyboardSound } from '@shared/audio';

interface LessonPlayerProps {
  lesson: CurriculumLesson;
  onBackToCourse: () => void;
  onLessonComplete?: () => void;
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  onBackToCourse,
  onLessonComplete,
}) => {
  const { t, language } = useTranslation();
  const isTamil = language === 'ta';
  const { enabled: soundEnabled, toggleSound } = useKeyboardSound();

  const getLocalizedFingerName = (fingerId: string) => {
    // @ts-expect-error dynamic lookup
    const localized = t(`keyboard.fingers.${fingerId}`);
    return localized && !localized.startsWith('keyboard.fingers')
      ? localized
      : FINGER_COLOR_MAP[fingerId as keyof typeof FINGER_COLOR_MAP]?.name ?? fingerId;
  };

  const [stageIndex, setStageIndex] = useState(0);
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [isFocused, setIsFocused] = useState(true);
  const inputContainerRef = useRef<HTMLDivElement>(null);

  const [resultsState, setResultsState] = useState<{
    wpm: number;
    accuracy: number;
    correctKeystrokes: number;
    totalKeystrokes: number;
    durationSeconds: number;
    stars: number;
    passed: boolean;
  }>({
    wpm: 0,
    accuracy: 0,
    correctKeystrokes: 0,
    totalKeystrokes: 0,
    durationSeconds: 0,
    stars: 0,
    passed: false,
  });

  const currentStage = lesson.stages[stageIndex] ?? lesson.stages[0];
  const isTestStage = currentStage.stageType === 'test';

  const {
    typedText,
    stats,
    activeCode,
    activeKey,
    isShiftActive,
    isPrefixValid,
    handleKeyDown,
    handleKeyUp,
    reset,
  } = useInputEngine({
    targetText: currentStage.targetText,
    layout: tamil99Layout,
    stopOnError: !isTestStage,
  });

  // Focus typing container on mount and stage change
  useEffect(() => {
    inputContainerRef.current?.focus();
  }, [stageIndex, lesson.id]);

  // Keep typing container focused when user clicks anywhere in the card
  const handleCardClick = () => {
    inputContainerRef.current?.focus();
  };

  const targetGraphemes = useMemo(() => splitGraphemes(currentStage.targetText), [currentStage.targetText]);

  // Break target text into distinct rows (by word boundaries, ~6-8 items per row).
  // A row stays visible while being typed; only when all items in the row are typed does it disappear and the next row appear.
  const targetRows = useMemo(() => {
    const rows: { startIndex: number; endIndex: number; graphemes: string[] }[] = [];
    let rowStart = 0;

    while (rowStart < targetGraphemes.length) {
      let targetEnd = Math.min(rowStart + 8, targetGraphemes.length);

      if (targetEnd < targetGraphemes.length) {
        let spaceIdx = -1;
        for (let i = targetEnd; i >= Math.max(rowStart + 4, targetEnd - 3); i--) {
          if (targetGraphemes[i - 1] === ' ') {
            spaceIdx = i;
            break;
          }
        }
        if (spaceIdx !== -1) {
          targetEnd = spaceIdx;
        } else {
          for (let i = targetEnd; i <= Math.min(rowStart + 11, targetGraphemes.length); i++) {
            if (targetGraphemes[i - 1] === ' ') {
              targetEnd = i;
              break;
            }
          }
        }
      }

      rows.push({
        startIndex: rowStart,
        endIndex: targetEnd,
        graphemes: targetGraphemes.slice(rowStart, targetEnd),
      });
      rowStart = targetEnd;
    }

    return rows;
  }, [targetGraphemes]);

  // Accurate cluster progress tracking (handles 2-key compound letters like ம -> ம+் -> ம்)
  const clusterProgress = useMemo(() => {
    return getClusterProgress(targetGraphemes, typedText);
  }, [targetGraphemes, typedText]);

  // Active row index derived from cluster progress
  const currentRowIndex = useMemo(() => {
    const activeIdx = clusterProgress.activeClusterIndex;
    const idx = targetRows.findIndex(
      (r) => activeIdx >= r.startIndex && activeIdx < r.endIndex
    );
    return idx === -1 ? Math.max(0, targetRows.length - 1) : idx;
  }, [targetRows, clusterProgress.activeClusterIndex]);

  const currentRow = targetRows[currentRowIndex];
  const previewRow = currentRowIndex + 1 < targetRows.length ? targetRows[currentRowIndex + 1] : null;

  // Intelligent next keystroke guidance
  const nextGuidance = useMemo(() => {
    return getNextTamil99Keystroke(currentStage.targetText, typedText);
  }, [currentStage.targetText, typedText]);

  const startTimeRef = useRef<number | null>(null);

  if (typedText.length > 0 && startTimeRef.current === null) {
    startTimeRef.current = Date.now();
  }

  const durationSeconds = startTimeRef.current
    ? Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
    : 1;

  const correctKeystrokes = Math.max(0, stats.physicalKeystrokes - stats.errorCount);
  const totalKeystrokes = stats.physicalKeystrokes;
  const progressPercentage = Math.min(
    100,
    Math.round((clusterProgress.completedCount / Math.max(1, targetGraphemes.length)) * 100)
  );

  // Handle stage completion
  useEffect(() => {
    const isCompleted =
      clusterProgress.completedCount >= targetGraphemes.length && targetGraphemes.length > 0;
    if (isCompleted && !showResultsModal) {
      const outcome = recordStageCompletion(currentStage, stats.wpm, stats.accuracy);

      setResultsState({
        wpm: stats.wpm,
        accuracy: stats.accuracy,
        correctKeystrokes,
        totalKeystrokes,
        durationSeconds,
        stars: outcome.stars,
        passed: outcome.passed,
      });

      setShowResultsModal(true);

      // Save to persistence
      void saveTypingSession({
        wpm: stats.wpm,
        accuracy: stats.accuracy,
        duration_seconds: durationSeconds,
        mode: 'lesson',
        language: 'ta',
        text_typed: typedText,
      });
    }
  }, [
    clusterProgress.completedCount,
    targetGraphemes.length,
    showResultsModal,
    currentStage,
    stats,
    typedText,
    correctKeystrokes,
    totalKeystrokes,
    durationSeconds,
  ]);

  const handleSelectStage = (index: number) => {
    const stg = lesson.stages[index];
    if (stg && isStageUnlocked(stg.id)) {
      setStageIndex(index);
      setShowResultsModal(false);
      startTimeRef.current = null;
      reset();
      setTimeout(() => inputContainerRef.current?.focus(), 50);
    }
  };

  const handleRetry = useCallback(() => {
    setShowResultsModal(false);
    startTimeRef.current = null;
    reset();
    setTimeout(() => inputContainerRef.current?.focus(), 50);
  }, [reset]);

  const handleContinue = useCallback(() => {
    setShowResultsModal(false);
    startTimeRef.current = null;
    reset();
    if (stageIndex < lesson.stages.length - 1) {
      setStageIndex((idx) => idx + 1);
      setTimeout(() => inputContainerRef.current?.focus(), 50);
    } else {
      if (onLessonComplete) {
        onLessonComplete();
      } else {
        onBackToCourse();
      }
    }
  }, [stageIndex, lesson.stages.length, reset, onLessonComplete, onBackToCourse]);

  return (
    <div className="max-w-5xl mx-auto space-y-6 select-none" onClick={handleCardClick}>
      {/* Top Navigation & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={onBackToCourse}
          className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 transition"
        >
          <ArrowLeft size={18} />
          <span className={isTamil ? 'font-tamil' : ''}>{t('lessonPlayer.backToLessons')}</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-3 py-1 bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 rounded-full font-tamil">
            {t('lessonPlayer.layoutBadge')}
          </span>
          <span className="text-xs font-semibold px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full">
            {isTamil ? lesson.titleTamil : lesson.titleEnglish}
          </span>
        </div>
      </div>

      {/* Lesson Container with Typing.com Screen Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 space-y-6 overflow-hidden">
        {/* Top-edge Screen Progress Bar (Typing.com style) */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-emerald-500 h-full transition-all duration-300 ease-out"
            style={{ width: `${Math.round(((stageIndex + 1) / lesson.stages.length) * 100)}%` }}
          />
        </div>

        {/* Top Screen Bar with Title, Screen Counter, Redo, and Sounds Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className={`text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100 ${isTamil ? 'font-tamil' : ''}`}>
                {isTamil ? lesson.titleTamil : lesson.titleEnglish}
              </h1>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 whitespace-nowrap">
                {isTamil ? 'திரை' : 'Screen'} {stageIndex + 1} / {lesson.stages.length}
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-tamil">{lesson.descriptionTamil}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRetry}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 shadow-sm transition"
              title="Redo screen"
            >
              <RotateCcw size={14} />
              <span>{isTamil ? 'மீண்டும்' : 'Redo'}</span>
            </button>
            <button
              onClick={toggleSound}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                soundEnabled
                  ? 'text-sky-700 dark:text-sky-300 bg-sky-100 dark:bg-sky-950/60 border border-sky-300 dark:border-sky-800'
                  : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
              }`}
              title="Toggle sound"
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span>{isTamil ? 'ஒலி' : 'Sounds'}</span>
            </button>
          </div>
        </div>

        {/* Screen Navigation Strip (10 screens / mini pills) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {lesson.stages.map((stg, i) => {
            const unlocked = isStageUnlocked(stg.id);
            const isActive = i === stageIndex;
            const progress = getStageProgress(stg.id);
            const isDone = progress && progress.stars > 0;

            return (
              <button
                key={stg.id}
                onClick={() => handleSelectStage(i)}
                disabled={!unlocked}
                className={`
                  flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all
                  ${
                    isActive
                      ? 'bg-sky-500 text-white shadow-sm ring-2 ring-sky-300 dark:ring-sky-700'
                      : isDone
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                      : unlocked
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                      : 'bg-slate-100 dark:bg-slate-800/40 text-slate-400 dark:text-slate-600 opacity-50 cursor-not-allowed'
                  }
                `}
              >
                {!unlocked && <Lock size={10} />}
                {isDone && !isActive && <CheckCircle2 size={12} className="text-emerald-500" />}
                <span>{i + 1}</span>
                {progress && progress.stars > 0 && (
                  <span className="text-[10px] text-amber-500">★{progress.stars}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Stage Instruction & Criteria Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-orange-50/80 dark:bg-orange-950/30 rounded-2xl border border-orange-200 dark:border-orange-900/60">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
            <span className="text-sm font-medium text-orange-950 dark:text-orange-200 font-tamil">
              {currentStage.instructionTamil}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-bold text-orange-800 dark:text-orange-300">
            <span>{t('lessonPlayer.minSpeedLabel', { minWpm: currentStage.minWpm })}</span>
            <span>•</span>
            <span>{t('lessonPlayer.minAccuracyLabel', { minAccuracy: currentStage.minAccuracy })}</span>
          </div>
        </div>

        {/* Typo Alert Banner when stopOnError prevents advance */}
        {!isPrefixValid && (
          <div className="flex items-center justify-between p-3 bg-rose-50 dark:bg-rose-950/30 border-2 border-rose-300 dark:border-rose-800 rounded-2xl text-rose-800 dark:text-rose-200 animate-pulse">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
              <AlertTriangle size={18} className="text-rose-600 dark:text-rose-400 shrink-0" />
              <span className={isTamil ? 'font-tamil' : ''}>{t('lessonPlayer.typoAlert')}</span>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-800 rounded-lg text-rose-700 dark:text-rose-300">
              {t('lessonPlayer.backspaceKey')}
            </span>
          </div>
        )}

        {/* Live Typing Display Box — Row-by-Row Display: Entire row stays visible until completed, then next row appears */}
        <div
          ref={inputContainerRef}
          tabIndex={0}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          className={`
            relative p-6 sm:p-8 rounded-3xl border-2 outline-none cursor-text transition-all flex flex-col items-center justify-center min-h-[180px]
            ${
              !isPrefixValid
                ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-400 dark:border-rose-600 ring-4 ring-rose-100 dark:ring-rose-950/40'
                : isFocused
                ? 'bg-white dark:bg-slate-900 border-orange-500 ring-4 ring-orange-100 dark:ring-orange-950/40 shadow-lg'
                : 'bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800'
            }
          `}
        >
          {/* Row Paging Indicator */}
          {targetRows.length > 1 && (
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500">
              <span>{isTamil ? 'வரிசை' : 'Row'} {currentRowIndex + 1} / {targetRows.length}</span>
              <div className="flex items-center gap-1.5 ml-1">
                {targetRows.map((_, rIdx) => (
                  <span
                    key={rIdx}
                    className={`w-2 h-2 rounded-full transition-all ${
                      rIdx < currentRowIndex
                        ? 'bg-emerald-500'
                        : rIdx === currentRowIndex
                        ? 'bg-sky-500 scale-125'
                        : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Current Row Cards: Stay in position until all cards in this row are typed */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 py-2 max-w-full">
            {currentRow?.graphemes.map((cluster, i) => {
              const globalIndex = currentRow.startIndex + i;
              const isCompleted = globalIndex < clusterProgress.completedCount;
              const isInProgress = globalIndex === clusterProgress.inProgressIndex;
              const isActive = !isInProgress && globalIndex === clusterProgress.activeClusterIndex;
              const isSpace = cluster === ' ';

              if (isInProgress) {
                // Key 1 typed for a 2-key compound letter (e.g. 'ம' typed towards 'ம்' or 'மா')
                // Displays in-progress amber/gold styling: First key done, waiting for key 2!
                return (
                  <div
                    key={`inprogress-${globalIndex}`}
                    className={`
                      flex flex-col items-center justify-center min-w-[4.2rem] sm:min-w-[5.4rem] h-16 sm:h-20 px-3 rounded-2xl font-bold font-tamil shadow-lg select-none transition-all scale-105
                      ${
                        !isPrefixValid
                          ? 'bg-rose-600 text-white border-2 border-rose-400 animate-pulse'
                          : 'bg-amber-500 text-white border-2 border-amber-300 shadow-amber-500/30 ring-4 ring-amber-200 dark:ring-amber-900/40 animate-pulse'
                      }
                    `}
                  >
                    <span className="text-2xl sm:text-3xl leading-none">
                      {cluster}
                    </span>
                    <span className="text-[10px] font-mono tracking-wider font-semibold opacity-95 mt-1">
                      {isTamil ? 'விசை 1 ✓' : 'Key 1 ✓'}
                    </span>
                  </div>
                );
              }

              if (isActive) {
                // Active cursor waiting for initial keystroke
                if (isSpace) {
                  return (
                    <div
                      key={`active-${globalIndex}`}
                      className={`
                        flex items-center justify-center min-w-[3.4rem] sm:min-w-[4.4rem] h-14 sm:h-16 px-3 rounded-2xl font-bold font-mono text-xs sm:text-sm shadow-md transition-all scale-105 select-none
                        ${
                          !isPrefixValid
                            ? 'bg-rose-600 text-white border-2 border-rose-400 animate-pulse'
                            : 'bg-[#0284c7] text-white border-2 border-sky-400 shadow-sky-500/30 ring-4 ring-sky-200 dark:ring-sky-900/40'
                        }
                      `}
                    >
                      ␣ Space
                    </div>
                  );
                }

                return (
                  <div
                    key={`active-${globalIndex}`}
                    className={`
                      flex items-center justify-center min-w-[4rem] sm:min-w-[5.2rem] h-16 sm:h-20 px-4 rounded-2xl font-bold font-tamil shadow-lg transition-all scale-105 select-none
                      ${
                        !isPrefixValid
                          ? 'bg-rose-600 text-white border-2 border-rose-400 animate-pulse'
                          : 'bg-[#0284c7] text-white border-2 border-sky-400 shadow-sky-500/30 ring-4 ring-sky-200 dark:ring-sky-900/40'
                      }
                    `}
                  >
                    <span className="text-3xl sm:text-4xl leading-none">
                      {cluster}
                    </span>
                  </div>
                );
              }

              if (isCompleted) {
                // Fully completed - final green color!
                if (isSpace) {
                  return (
                    <div
                      key={`completed-${globalIndex}`}
                      className="w-3 sm:w-4 h-12 sm:h-14 flex items-center justify-center text-emerald-500/70 font-mono text-xs select-none"
                    >
                      ·
                    </div>
                  );
                }

                return (
                  <div
                    key={`completed-${globalIndex}`}
                    className="flex items-center justify-center min-w-[3.5rem] sm:min-w-[4.5rem] h-14 sm:h-18 px-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-400 dark:border-emerald-600 text-emerald-700 dark:text-emerald-300 font-bold font-tamil shadow-sm select-none"
                  >
                    <span className="text-2xl sm:text-3xl leading-none">
                      {cluster}
                    </span>
                  </div>
                );
              }

              if (isSpace) {
                return (
                  <div
                    key={`upcoming-${globalIndex}`}
                    className="w-3 sm:w-4 h-12 sm:h-14 flex items-center justify-center text-slate-300 dark:text-slate-600 font-mono text-xs select-none"
                  >
                    ·
                  </div>
                );
              }

              return (
                <div
                  key={`upcoming-${globalIndex}`}
                  className="flex items-center justify-center min-w-[3.5rem] sm:min-w-[4.5rem] h-14 sm:h-18 px-3 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold font-tamil shadow-sm select-none opacity-85"
                >
                  <span className="text-2xl sm:text-3xl leading-none">
                    {cluster}
                  </span>
                </div>
              );
            })}

            {clusterProgress.completedCount >= targetGraphemes.length && (
              <div className="flex items-center justify-center px-6 py-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-400 text-emerald-800 dark:text-emerald-200 font-bold text-sm">
                ✓ {t('lessonPlayer.allCompleted')}
              </div>
            )}
          </div>

          {/* Upcoming Preview Row: Directly beneath active line, slides upward when current line completes (Typing.com style) */}
          {previewRow && (
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 max-w-full opacity-40 dark:opacity-30 select-none pointer-events-none transition-all duration-300 scale-95">
              {previewRow.graphemes.map((cluster, pIdx) => {
                if (cluster === ' ') {
                  return (
                    <div key={`preview-sp-${pIdx}`} className="w-2.5 sm:w-3 text-slate-400 text-center font-mono text-xs">
                      ·
                    </div>
                  );
                }
                return (
                  <div
                    key={`preview-${pIdx}`}
                    className="flex items-center justify-center min-w-[2.8rem] sm:min-w-[3.4rem] h-10 sm:h-12 px-2 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-bold font-tamil text-lg sm:text-xl"
                  >
                    {cluster}
                  </div>
                );
              })}
            </div>
          )}

          {/* Typing Focus Prompt & Helper */}
          <div className="mt-4 w-full flex flex-wrap items-center justify-between text-xs text-slate-400 dark:text-slate-500 gap-2 px-2">
            <span className={isFocused ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-orange-600 dark:text-orange-400 font-semibold'}>
              {isFocused ? t('lessonPlayer.keyboardReady') : t('lessonPlayer.clickToFocus')}
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-slate-500 dark:text-slate-400 font-semibold">
                {clusterProgress.completedCount} / {targetGraphemes.length}
              </span>
              <span>•</span>
              <span>{t('lessonPlayer.escToReset')}</span>
            </div>
          </div>
        </div>

        {/* Intelligent Next Key and Finger Guidance Bar */}
        {nextGuidance ? (
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-100/90 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('lessonPlayer.nextKey')}
              </span>
              <div className="flex items-center gap-2 px-3 py-1 bg-white dark:bg-slate-800 border-2 border-orange-500 rounded-xl shadow-sm">
                <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">
                  {nextGuidance.charKey}
                </span>
                <span className="font-tamil font-bold text-lg text-orange-600 dark:text-orange-400">
                  {nextGuidance.displayGlyph}
                </span>
                {nextGuidance.requiresShift && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 rounded">
                    Shift
                  </span>
                )}
              </div>
              {nextGuidance.isInProgressCluster && (
                <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-950/60 px-2 py-0.5 rounded-full font-tamil">
                  {t('lessonPlayer.step2Compound')}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>{t('lessonPlayer.fingerToUse')}</span>
              <span className="px-2.5 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 font-bold shadow-sm">
                {getLocalizedFingerName(nextGuidance.finger)}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold text-center">
            {t('lessonPlayer.allCompleted')}
          </div>
        )}

        {/* Real-time Performance HUD */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-6">
            <div>
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                {t('lessonPlayer.speedWpm')}
              </span>
              <span className="text-2xl font-black text-orange-600 dark:text-orange-400">{stats.wpm}</span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                {t('lessonPlayer.accuracy')}
              </span>
              <span className="text-2xl font-black text-slate-800 dark:text-slate-200">{stats.accuracy}%</span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                {t('lessonPlayer.progress')}
              </span>
              <span className="text-2xl font-black text-slate-800 dark:text-slate-200">{progressPercentage}%</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-reset-player"
              onClick={reset}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 shadow-sm transition"
            >
              <RotateCcw size={14} />
              <span className={isTamil ? 'font-tamil' : ''}>{t('lessonPlayer.resetBtn')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 5-Row Visual Keyboard with Next Key Glowing and Hand Guidance */}
      <VirtualKeyboard
        highlightKey={nextGuidance ? nextGuidance.code : activeKey}
        activeKeys={activeCode ? [activeCode] : []}
        activeFinger={nextGuidance?.finger}
        requiresShift={nextGuidance?.requiresShift}
        showShift={isShiftActive || Boolean(nextGuidance?.requiresShift)}
        showHands={true}
      />

      {/* Results Modal */}
      {showResultsModal && (
        <LessonResultsModal
          stage={currentStage}
          wpm={resultsState.wpm}
          accuracy={resultsState.accuracy}
          correctKeystrokes={resultsState.correctKeystrokes}
          totalKeystrokes={resultsState.totalKeystrokes}
          durationSeconds={resultsState.durationSeconds}
          stars={resultsState.stars}
          passed={resultsState.passed}
          onRetry={handleRetry}
          onContinue={handleContinue}
          onBackToCourse={onBackToCourse}
        />
      )}
    </div>
  );
};
