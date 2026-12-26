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
import { SkipConfirmModal } from './SkipConfirmModal';
import { saveTypingSession } from '../../../shared/lib/firebase';
import { tamil99Layout } from '../../../languages/tamil/tamilKeyboard';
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

  const [stageIndex, setStageIndex] = useState(0);
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [pendingStageIndex, setPendingStageIndex] = useState<number | null>(null);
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
    tamil99State,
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
    if (pendingStageIndex === null && !showResultsModal) {
      inputContainerRef.current?.focus();
    }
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
    return getNextTamil99Keystroke(currentStage.targetText, typedText, tamil99State);
  }, [currentStage.targetText, typedText, tamil99State]);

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

  const jumpToStage = useCallback((index: number) => {
    setStageIndex(index);
    setShowResultsModal(false);
    startTimeRef.current = null;
    reset();
    setTimeout(() => inputContainerRef.current?.focus(), 50);
  }, [reset]);

  const handleSelectStage = (index: number) => {
    const stg = lesson.stages[index];
    if (!stg) return;
    if (isStageUnlocked(stg.id)) {
      jumpToStage(index);
    } else {
      setPendingStageIndex(index);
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
    <div className="w-full max-w-6xl mx-auto space-y-3 select-none" onClick={handleCardClick}>
      {/* ── Top Navigation & Screen HUD ── */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onBackToCourse}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 transition"
          >
            <ArrowLeft size={16} />
            <span className={isTamil ? 'font-tamil' : ''}>{t('lessonPlayer.backToLessons')}</span>
          </button>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <span className={`text-sm font-bold text-slate-800 dark:text-slate-200 ${isTamil ? 'font-tamil' : ''}`}>
            {isTamil ? lesson.titleTamil : lesson.titleEnglish}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 whitespace-nowrap">
            {isTamil ? 'திரை' : 'Screen'} {stageIndex + 1} / {lesson.stages.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Live Speed, Accuracy & Progress Badges */}
          <div className="flex items-center gap-2.5 px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs text-xs font-semibold">
            <span className="text-slate-500 dark:text-slate-400">
              {t('lessonPlayer.speedWpm')}: <strong className="text-orange-600 dark:text-orange-400 font-black">{stats.wpm}</strong>
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-slate-500 dark:text-slate-400">
              {t('lessonPlayer.accuracy')}: <strong className="text-slate-800 dark:text-slate-200 font-bold">{stats.accuracy}%</strong>
            </span>
            <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
            <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">
              {progressPercentage}%
            </span>
          </div>

          <button
            onClick={toggleSound}
            className={`p-1.5 rounded-xl text-xs font-bold transition shadow-xs ${
              soundEnabled
                ? 'text-sky-700 dark:text-sky-300 bg-sky-100 dark:bg-sky-950/60 border border-sky-300 dark:border-sky-800'
                : 'text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
            }`}
            title="Toggle sound"
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button
            id="btn-reset-player"
            onClick={handleRetry}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 shadow-xs transition"
            title="Redo screen"
          >
            <RotateCcw size={13} />
            <span>{isTamil ? 'மீண்டும்' : 'Redo'}</span>
          </button>
        </div>
      </div>

      {/* ── Screen Navigation & Stage Instruction Bar ── */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-2.5 shadow-xs space-y-2">
        {/* Top-edge Screen Progress Bar (Typing.com style) */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-emerald-500 h-full transition-all duration-300 ease-out"
            style={{ width: `${Math.round(((stageIndex + 1) / lesson.stages.length) * 100)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          {/* Screen Pills (1..10) */}
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-0.5">
            {lesson.stages.map((stg, i) => {
              const unlocked = isStageUnlocked(stg.id);
              const isActive = i === stageIndex;
              const progress = getStageProgress(stg.id);
              const isDone = progress && progress.stars > 0;

              return (
                <button
                  key={stg.id}
                  onClick={() => handleSelectStage(i)}
                  className={`
                    flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all
                    ${
                      isActive
                        ? 'bg-sky-500 text-white shadow-xs ring-1 ring-sky-300 dark:ring-sky-700'
                        : isDone
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                        : unlocked
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                        : 'bg-slate-100 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 opacity-70 hover:opacity-100 hover:bg-slate-200 dark:hover:bg-slate-800'
                    }
                  `}
                >
                  {!unlocked && <Lock size={9} />}
                  {isDone && !isActive && <CheckCircle2 size={10} className="text-emerald-500" />}
                  <span>{i + 1}</span>
                  {progress && progress.stars > 0 && (
                    <span className="text-[9px] text-amber-500">★{progress.stars}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Target criteria & Stage Instruction snippet */}
          <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-tamil font-medium text-orange-950 dark:text-orange-200 truncate max-w-[280px] sm:max-w-md">
              {currentStage.instructionTamil}
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
            <span className="hidden sm:inline font-bold text-slate-500 dark:text-slate-400">
              {t('lessonPlayer.minSpeedLabel', { minWpm: currentStage.minWpm })} | {t('lessonPlayer.minAccuracyLabel', { minAccuracy: currentStage.minAccuracy })}
            </span>
          </div>
        </div>
      </div>

      {/* Typo Alert Banner when stopOnError rejects a wrong key */}
      {!isPrefixValid && (
        <div className="flex items-center justify-between p-2 bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-200 animate-pulse text-xs font-bold">
          <div className="flex items-center gap-2">
            <AlertTriangle size={15} className="text-rose-600 dark:text-rose-400 shrink-0" />
            <span className={isTamil ? 'font-tamil' : ''}>{t('lessonPlayer.typoAlert')}</span>
          </div>
        </div>
      )}

      {/* ── Live Typing Display Box (Compact, TypingClub style) ── */}
      <div
        ref={inputContainerRef}
        tabIndex={0}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        className={`
          relative py-3 px-4 rounded-2xl border-2 outline-none cursor-text transition-all flex flex-col items-center justify-center
          ${
            !isPrefixValid
              ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-400 dark:border-rose-600 ring-2 ring-rose-100 dark:ring-rose-950/40'
              : isFocused
              ? 'bg-white dark:bg-slate-900 border-sky-500 ring-2 ring-sky-100 dark:ring-sky-950/40 shadow-sm'
              : 'bg-slate-50/80 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800'
          }
        `}
      >
        {/* Row Paging Indicator */}
        {targetRows.length > 1 && (
          <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            <span>{isTamil ? 'வரிசை' : 'Row'} {currentRowIndex + 1} / {targetRows.length}</span>
            <div className="flex items-center gap-1 ml-1">
              {targetRows.map((_, rIdx) => (
                <span
                  key={rIdx}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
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
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 py-1 max-w-full">
          {currentRow?.graphemes.map((cluster, i) => {
            const globalIndex = currentRow.startIndex + i;
            const isCompleted = globalIndex < clusterProgress.completedCount;
            const isInProgress = globalIndex === clusterProgress.inProgressIndex;
            const isActive = !isInProgress && globalIndex === clusterProgress.activeClusterIndex;
            const isSpace = cluster === ' ';

            if (isInProgress) {
              return (
                <div
                  key={`inprogress-${globalIndex}`}
                  className={`
                    flex flex-col items-center justify-center min-w-[3.2rem] sm:min-w-[4rem] h-12 sm:h-14 px-2.5 rounded-xl font-bold font-tamil shadow-sm select-none transition-all scale-105
                    ${
                      !isPrefixValid
                        ? 'bg-rose-600 text-white border border-rose-400 animate-pulse'
                        : 'bg-amber-500 text-white border border-amber-300 shadow-amber-500/30 ring-2 ring-amber-200 dark:ring-amber-900/40 animate-pulse'
                    }
                  `}
                >
                  <span className="text-xl sm:text-2xl leading-none">{cluster}</span>
                  <span className="text-[9px] font-mono tracking-wider font-semibold opacity-95">
                    {isTamil ? 'விசை 1 ✓' : 'Key 1 ✓'}
                  </span>
                </div>
              );
            }

            if (isActive) {
              if (isSpace) {
                return (
                  <div
                    key={`active-${globalIndex}`}
                    className={`
                      flex items-center justify-center min-w-[2.8rem] sm:min-w-[3.4rem] h-12 sm:h-14 px-2.5 rounded-xl font-bold font-mono text-xs shadow-sm transition-all scale-105 select-none
                      ${
                        !isPrefixValid
                          ? 'bg-rose-600 text-white border border-rose-400 animate-pulse'
                          : 'bg-[#0284c7] text-white border border-sky-400 shadow-sky-500/30 ring-2 ring-sky-200 dark:ring-sky-900/40'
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
                    flex items-center justify-center min-w-[3.2rem] sm:min-w-[4rem] h-12 sm:h-14 px-3 rounded-xl font-bold font-tamil shadow-sm transition-all scale-105 select-none
                    ${
                      !isPrefixValid
                        ? 'bg-rose-600 text-white border border-rose-400 animate-pulse'
                        : 'bg-[#0284c7] text-white border border-sky-400 shadow-sky-500/30 ring-2 ring-sky-200 dark:ring-sky-900/40'
                    }
                  `}
                >
                  <span className="text-2xl sm:text-3xl leading-none">{cluster}</span>
                </div>
              );
            }

            if (isCompleted) {
              if (isSpace) {
                return (
                  <div
                    key={`completed-${globalIndex}`}
                    className="w-2.5 sm:w-3 h-10 sm:h-12 flex items-center justify-center text-emerald-500/70 font-mono text-xs select-none"
                  >
                    ·
                  </div>
                );
              }

              return (
                <div
                  key={`completed-${globalIndex}`}
                  className="flex items-center justify-center min-w-[2.8rem] sm:min-w-[3.4rem] h-11 sm:h-13 px-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-400 dark:border-emerald-600 text-emerald-700 dark:text-emerald-300 font-bold font-tamil shadow-xs select-none"
                >
                  <span className="text-xl sm:text-2xl leading-none">{cluster}</span>
                </div>
              );
            }

            if (isSpace) {
              return (
                <div
                  key={`upcoming-${globalIndex}`}
                  className="w-2.5 sm:w-3 h-10 sm:h-12 flex items-center justify-center text-slate-300 dark:text-slate-600 font-mono text-xs select-none"
                >
                  ·
                </div>
              );
            }

            return (
              <div
                key={`upcoming-${globalIndex}`}
                className="flex items-center justify-center min-w-[2.8rem] sm:min-w-[3.4rem] h-11 sm:h-13 px-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold font-tamil shadow-xs select-none opacity-85"
              >
                <span className="text-xl sm:text-2xl leading-none">{cluster}</span>
              </div>
            );
          })}

          {clusterProgress.completedCount >= targetGraphemes.length && (
            <div className="flex items-center justify-center px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-400 text-emerald-800 dark:text-emerald-200 font-bold text-xs">
              ✓ {t('lessonPlayer.allCompleted')}
            </div>
          )}
        </div>

        {/* Upcoming Preview Row */}
        {previewRow && (
          <div className="mt-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 max-w-full opacity-40 dark:opacity-30 select-none pointer-events-none transition-all duration-300 scale-95">
            {previewRow.graphemes.map((cluster, pIdx) => {
              if (cluster === ' ') {
                return (
                  <div key={`preview-sp-${pIdx}`} className="w-2 sm:w-2.5 text-slate-400 text-center font-mono text-xs">
                    ·
                  </div>
                );
              }
              return (
                <div
                  key={`preview-${pIdx}`}
                  className="flex items-center justify-center min-w-[2.2rem] sm:min-w-[2.6rem] h-8 sm:h-9 px-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-bold font-tamil text-base sm:text-lg"
                >
                  {cluster}
                </div>
              );
            })}
          </div>
        )}

        {/* Typing Focus Prompt & Helper */}
        <div className="mt-2 w-full flex flex-wrap items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 gap-2 px-1">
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

      {/* ── 5-Row Visual Keyboard with Next Key Glowing, Light Beam, and Overlaid Hands ── */}
      <div className="w-full overflow-x-auto md:overflow-visible pb-2 md:pb-0">
        <div className="min-w-[700px] md:min-w-0">
          <VirtualKeyboard
            highlightKey={nextGuidance ? nextGuidance.code : activeKey}
            activeKeys={activeCode ? [activeCode] : []}
            activeFinger={nextGuidance?.finger}
            requiresShift={nextGuidance?.requiresShift}
            showShift={isShiftActive || Boolean(nextGuidance?.requiresShift)}
            showHands={true}
          />
        </div>
      </div>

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

      {pendingStageIndex !== null && (
        <SkipConfirmModal
          title={t('tutorial.skipConfirmStageTitle')}
          message={t('tutorial.skipConfirmStageBody', { num: pendingStageIndex + 1 })}
          confirmLabel={t('tutorial.skipConfirmOpenScreen')}
          onCancel={() => {
            setPendingStageIndex(null);
            setTimeout(() => inputContainerRef.current?.focus(), 50);
          }}
          onConfirm={() => {
            const targetIdx = pendingStageIndex;
            setPendingStageIndex(null);
            jumpToStage(targetIdx);
          }}
        />
      )}
    </div>
  );
};
