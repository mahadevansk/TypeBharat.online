import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { KidLesson } from '../types';
import { LetterCard } from './LetterCard';
import { KidsKeyboard } from './KidsKeyboard';
import { CelebrationBadge } from './CelebrationBadge';
import { playSuccessChime, playEncourageSound, isKidsSoundEnabled, setKidsSoundEnabled } from './KidsSound';
import { completeKidLesson } from '../kidsProgress';
import { Tamil99Engine } from '../../typing-engine/tamil99/Tamil99Engine';
import { keyboardSoundService } from '@shared/audio';
import { useTranslation } from '@shared/i18n';
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';

const MEET_AUTO_ADVANCE_MS = 2500;

interface KidsLessonPlayerProps {
  lesson: KidLesson;
  onExit: () => void;
  onLessonComplete?: () => void;
  onNextLesson?: () => void;
}

export const KidsLessonPlayer: React.FC<KidsLessonPlayerProps> = ({
  lesson,
  onExit,
  onLessonComplete,
  onNextLesson,
}) => {
  const { t } = useTranslation();
  const [stepIndex, setStepIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isStepSuccess, setIsStepSuccess] = useState(false);
  const [isStepError, setIsStepError] = useState(false);
  const [typedChar, setTypedChar] = useState('');
  const [soundOn, setSoundOn] = useState(() => isKidsSoundEnabled());

  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Tamil99Engine>(new Tamil99Engine());
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentStep = lesson.steps[stepIndex] ?? lesson.steps[0];
  const targetLetter = currentStep.letter;
  const totalSteps = lesson.steps.length;

  // Keep typing focus on mount & step change
  useEffect(() => {
    containerRef.current?.focus();
  }, [stepIndex, lesson.id]);

  // Clean timer on unmount
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setKidsSoundEnabled(next);
  };

  const advanceStep = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }

    setIsStepSuccess(false);
    setIsStepError(false);
    setTypedChar('');
    engineRef.current.reset();

    if (stepIndex < totalSteps - 1) {
      setStepIndex((prev) => prev + 1);
    } else {
      // Completed all steps!
      completeKidLesson(lesson.id, 3, lesson.targetLetters);
      setIsCompleted(true);
      onLessonComplete?.();
    }
  }, [stepIndex, totalSteps, lesson.id, lesson.targetLetters, onLessonComplete]);

  // Auto-advance the "meet" stage so kids don't have to press Next repeatedly
  useEffect(() => {
    if (currentStep.stageType !== 'meet' || isCompleted) return;
    const timer = setTimeout(() => {
      advanceStep();
    }, MEET_AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [currentStep.stageType, isCompleted, advanceStep]);

  // Key matching logic for physical or virtual keyboard
  const handleKeyInput = useCallback(
    (code: string, shift: boolean = false) => {
      if (isStepSuccess || isCompleted) return;

      // In "meet" stage, pressing Enter or Space advances
      if (currentStep.stageType === 'meet') {
        if (code === 'Enter' || code === 'Space') {
          advanceStep();
        }
        return;
      }

      // In "find" stage, check if the child pressed the exact target key code
      if (currentStep.stageType === 'find') {
        const matchesCode = code === targetLetter.code;
        const matchesShift = targetLetter.requiresShift ? shift : true;

        if (matchesCode && matchesShift) {
          setIsStepSuccess(true);
          setIsStepError(false);
          playSuccessChime();
          advanceTimerRef.current = setTimeout(() => {
            advanceStep();
          }, 1200);
        } else {
          setIsStepError(true);
          playEncourageSound();
        }
        return;
      }

      // In "type", "repeat", or "game" stage:
      // Feed through Tamil99Engine to produce real Tamil character!
      const result = engineRef.current.handleKeyDown(code, shift);
      const generatedText = result.text.trim();
      const lastChar = generatedText.slice(-1);
      setTypedChar(lastChar);

      if (lastChar === targetLetter.char) {
        setIsStepSuccess(true);
        setIsStepError(false);
        playSuccessChime();
        advanceTimerRef.current = setTimeout(() => {
          advanceStep();
        }, 1200);
      } else {
        setIsStepError(true);
        playEncourageSound();
        // Reset engine for clean next try
        engineRef.current.reset();
      }
    },
    [isStepSuccess, isCompleted, currentStep.stageType, targetLetter, advanceStep]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Ignore meta keys (Alt, Control, Meta)
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Tab') return;

    if (e.key === 'Escape') {
      onExit();
      return;
    }

    e.preventDefault();
    if (soundOn) {
      keyboardSoundService.playKeyForEvent(e);
    }
    handleKeyInput(e.code, e.shiftKey);
  };

  const handleRestart = () => {
    setIsCompleted(false);
    setIsStepSuccess(false);
    setIsStepError(false);
    setTypedChar('');
    setStepIndex(0);
    engineRef.current.reset();
  };

  // Progress percentage
  const progressPercent = Math.round(((stepIndex + 1) / totalSteps) * 100);

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="outline-none min-h-[75vh] flex flex-col justify-between space-y-6 focus:ring-2 focus:ring-amber-400 rounded-3xl p-2 sm:p-4 select-none"
    >
      {/* ── Top Bar ── */}
      <div className="flex items-center justify-between gap-3 px-2">
        {/* Exit Button */}
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold border border-slate-200 dark:border-slate-700 shadow-sm transition-all active:scale-95"
        >
          <ArrowLeft size={18} />
          <span>{t('kids.backToHome')}</span>
        </button>

        {/* Step Progress Indicator */}
        <div className="flex-1 max-w-xs mx-auto text-center">
          <div className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">
            {t('kids.stepOf', { current: stepIndex + 1, total: totalSteps })}
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-3 rounded-full overflow-hidden shadow-inner">
            <div
              className="bg-amber-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Sound Toggle */}
        <button
          type="button"
          onClick={handleToggleSound}
          className="p-2.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-sm transition-all"
          aria-label={soundOn ? t('kids.soundOn') : t('kids.soundOff')}
        >
          {soundOn ? <Volume2 size={20} className="text-amber-500" /> : <VolumeX size={20} />}
        </button>
      </div>

      {/* ── Main Activity Zone: Letter Card ── */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <LetterCard
          letter={targetLetter}
          stageType={currentStep.stageType}
          typedChar={typedChar}
          isSuccess={isStepSuccess}
          isError={isStepError}
        />
      </div>

      {/* ── Child Keyboard Guidance Zone ── */}
      {currentStep.stageType !== 'meet' && (
        <div className="pt-2">
          <KidsKeyboard
            targetCode={targetLetter.code}
            targetChar={targetLetter.char}
            requiresShift={targetLetter.requiresShift}
            onKeyPress={(code, shift) => handleKeyInput(code, shift)}
          />
        </div>
      )}

      {/* ── Auto-advance Indicator for Meet Stage ── */}
      {currentStep.stageType === 'meet' && !isCompleted && (
        <div className="w-full max-w-xs mx-auto pt-2 text-center space-y-2">
          <p className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
            {t('kids.autoNextStep')}
          </p>
          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              key={`${lesson.id}-${stepIndex}`}
              className="h-full bg-amber-400 rounded-full"
              style={{ animation: `kids-progress-fill ${MEET_AUTO_ADVANCE_MS}ms linear forwards` }}
            />
          </div>
        </div>
      )}

      {/* ── Celebration Modal when Activity Complete ── */}
      {isCompleted && (
        <CelebrationBadge
          stars={3}
          onContinue={onExit}
          onRetry={handleRestart}
          onNextLesson={onNextLesson}
        />
      )}
    </div>
  );
};
