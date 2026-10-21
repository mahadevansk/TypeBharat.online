import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Award, CheckCircle2, Lock, RotateCcw, ArrowLeft, Star, AlertTriangle } from 'lucide-react';
import type { CurriculumLesson } from '../../curriculum/curriculumData';
import {
  isStageUnlocked,
  recordStageCompletion,
  getStageProgress,
} from '../../curriculum/curriculumProgress';
import { useInputEngine } from '../../typing-engine/hooks/useInputEngine';
import { splitGraphemes } from '../../typing-engine/utils/scriptUtils';
import { VirtualKeyboard } from '../../keyboard/components/VirtualKeyboard';
import { LessonResultsModal } from './LessonResultsModal';
import { saveTypingSession } from '../../../shared/lib/supabase';
import { tamil99Layout } from '../../../languages/tamil/tamilKeyboard';
import { FINGER_COLOR_MAP } from '../../typing-engine/tamil99/tamil99Constants';
import { getNextTamil99Keystroke } from '../../typing-engine/tamil99/tamil99KeyGuide';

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
  const typedGraphemes = useMemo(() => splitGraphemes(typedText), [typedText]);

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
    Math.round((typedGraphemes.length / Math.max(1, targetGraphemes.length)) * 100)
  );

  // Handle stage completion
  useEffect(() => {
    const isCompleted = typedGraphemes.length >= targetGraphemes.length && targetGraphemes.length > 0;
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
    typedGraphemes.length,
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
    <div className="max-w-5xl mx-auto space-y-6" onClick={handleCardClick}>
      {/* Top Navigation & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={onBackToCourse}
          className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-orange-600 transition"
        >
          <ArrowLeft size={18} />
          பாடப் பட்டியல் (Back to Lessons)
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1 bg-orange-100 text-orange-800 rounded-full">
            தமிழ்99 (Tamil99)
          </span>
          <span className="text-xs font-semibold px-3 py-1 bg-slate-100 text-slate-700 rounded-full">
            {lesson.titleEnglish}
          </span>
        </div>
      </div>

      {/* Lesson Title & Stage Tabs */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900">{lesson.titleTamil}</h1>
            <p className="text-sm text-gray-500 mt-1">{lesson.descriptionTamil}</p>
          </div>

          {/* Stage Tabs (Learn / Practice / Test) */}
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl">
            {lesson.stages.map((stg, i) => {
              const unlocked = isStageUnlocked(stg.id);
              const isActive = i === stageIndex;
              const progress = getStageProgress(stg.id);

              return (
                <button
                  key={stg.id}
                  id={`tab-stage-${stg.stageType}`}
                  onClick={() => handleSelectStage(i)}
                  disabled={!unlocked}
                  className={`
                    relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all
                    ${
                      isActive
                        ? 'bg-white text-orange-600 shadow-md'
                        : unlocked
                        ? 'text-gray-600 hover:text-gray-900'
                        : 'text-gray-400 opacity-60 cursor-not-allowed'
                    }
                  `}
                >
                  {!unlocked && <Lock size={12} className="text-gray-400" />}
                  {stg.stageType === 'learn' && <span>📖 Learn</span>}
                  {stg.stageType === 'practice' && <CheckCircle2 size={14} />}
                  {stg.stageType === 'test' && <Award size={14} />}
                  <span className="capitalize">{stg.stageType}</span>

                  {progress && progress.stars > 0 && (
                    <div className="flex items-center text-amber-500">
                      <Star size={11} className="fill-amber-400" />
                      <span className="text-[10px] ml-0.5">{progress.stars}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stage Instruction & Criteria Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-orange-50/80 rounded-2xl border border-orange-200">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
            <span className="text-sm font-medium text-orange-950">
              {currentStage.instructionTamil}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-bold text-orange-800">
            <span>குறைந்தபட்ச வேகம்: {currentStage.minWpm} WPM</span>
            <span>•</span>
            <span>துல்லியம்: {currentStage.minAccuracy}%</span>
          </div>
        </div>

        {/* Typo Alert Banner when stopOnError prevents advance */}
        {!isPrefixValid && (
          <div className="flex items-center justify-between p-3 bg-rose-50 border-2 border-rose-300 rounded-2xl text-rose-800 animate-pulse">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
              <AlertTriangle size={18} className="text-rose-600 shrink-0" />
              <span>பிழை! தொடர Backspace விசையை அழுத்தி பிழையை நீக்கவும்.</span>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-white border border-rose-200 rounded-lg text-rose-700">
              ⌫ Backspace
            </span>
          </div>
        )}

        {/* Live Typing Display Box */}
        <div
          ref={inputContainerRef}
          tabIndex={0}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          className={`
            relative min-h-[160px] p-8 rounded-2xl border-2 outline-none cursor-text transition-all
            ${
              !isPrefixValid
                ? 'bg-rose-50/40 border-rose-400 ring-4 ring-rose-100'
                : isFocused
                ? 'bg-white border-orange-500 ring-4 ring-orange-100 shadow-md'
                : 'bg-slate-50/80 border-slate-200'
            }
          `}
        >
          {/* Target Text Render with Precision Cluster Highlighting */}
          <div className="text-3xl sm:text-4xl leading-relaxed tracking-wide font-tamil select-none">
            {targetGraphemes.map((cluster, idx) => {
              const isTyped = idx < typedGraphemes.length;
              const isLastTyped = idx === typedGraphemes.length - 1;
              const isCurrentCursor = idx === typedGraphemes.length;

              // Check if currently typed cluster matches or is in-progress
              let styleClass = 'text-gray-400';

              if (isTyped) {
                if (typedGraphemes[idx] === cluster) {
                  // Fully matched
                  styleClass = 'text-emerald-700 font-semibold bg-emerald-50 rounded';
                } else if (isLastTyped && cluster.startsWith(typedGraphemes[idx])) {
                  // In-progress composition (e.g. user typed 'க' towards target 'கி' or 'க்க')
                  styleClass = 'text-amber-800 font-bold bg-amber-100 border-b-2 border-amber-500 rounded animate-pulse';
                } else {
                  // Real typo
                  styleClass = 'text-rose-600 bg-rose-100 font-bold underline decoration-rose-500 rounded';
                }
              } else if (isCurrentCursor) {
                // Next active cursor
                styleClass = 'text-gray-900 border-b-4 border-orange-500 bg-orange-100/60 rounded';
              }

              return (
                <span key={idx} className={`transition-colors duration-150 px-0.5 ${styleClass}`}>
                  {cluster === ' ' ? '\u00A0' : cluster}
                </span>
              );
            })}
          </div>

          {/* Typing Focus Prompt & Helper */}
          <div className="mt-6 flex flex-wrap items-center justify-between text-xs text-gray-400 gap-2">
            <span className={isFocused ? 'text-emerald-600 font-semibold' : 'text-orange-600 font-semibold'}>
              {isFocused ? '● விசைப்பலகை தயாராக உள்ளது (Keyboard ready - start typing)' : '👆 தட்டச்சு செய்ய இங்கு கிளிக் செய்யவும் (Click here to focus)'}
            </span>
            <span>Esc / Reset செய்து மீண்டும் தொடங்கலாம்</span>
          </div>
        </div>

        {/* Intelligent Next Key and Finger Guidance Bar */}
        {nextGuidance ? (
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-100/90 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                அடுத்த விசை (Next key):
              </span>
              <div className="flex items-center gap-2 px-3 py-1 bg-white border-2 border-orange-500 rounded-xl shadow-sm">
                <span className="font-mono text-xs font-bold text-gray-400 uppercase">
                  {nextGuidance.charKey}
                </span>
                <span className="font-tamil font-bold text-lg text-orange-600">
                  {nextGuidance.displayGlyph}
                </span>
                {nextGuidance.requiresShift && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded">
                    Shift
                  </span>
                )}
              </div>
              {nextGuidance.isInProgressCluster && (
                <span className="text-xs font-semibold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-full">
                  கூட்டு எழுத்து (Step 2)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
              <span>பயன்படுத்த வேண்டிய விரல்:</span>
              <span className="px-2.5 py-1 bg-white border border-gray-200 rounded-lg text-gray-900 font-bold shadow-sm">
                {FINGER_COLOR_MAP[nextGuidance.finger]?.name ?? nextGuidance.finger}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-800 text-xs font-bold text-center">
            அனைத்து எழுத்துக்களும் தட்டச்சு செய்யப்பட்டன! (All characters completed!)
          </div>
        )}

        {/* Real-time Performance HUD */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-6">
            <div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">வேகம் (WPM)</span>
              <span className="text-2xl font-black text-orange-600">{stats.wpm}</span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">துல்லியம்</span>
              <span className="text-2xl font-black text-gray-800">{stats.accuracy}%</span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">முன்னேற்றம்</span>
              <span className="text-2xl font-black text-gray-800">{progressPercentage}%</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-reset-player"
              onClick={reset}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 hover:border-gray-300 shadow-sm transition"
            >
              <RotateCcw size={14} />
              மீளமை (Reset)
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
