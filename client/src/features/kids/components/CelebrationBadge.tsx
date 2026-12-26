import React, { useEffect, useRef } from 'react';
import { playStarChime } from './KidsSound';
import { useTranslation } from '@shared/i18n';
import { RotateCcw, ArrowRight } from 'lucide-react';

const NEXT_LESSON_DELAY_MS = 2500;

interface CelebrationBadgeProps {
  stars?: number;
  onContinue: () => void;
  onRetry: () => void;
  onNextLesson?: () => void;
}

export const CelebrationBadge: React.FC<CelebrationBadgeProps> = ({
  stars = 3,
  onContinue,
  onRetry,
  onNextLesson,
}) => {
  const { t } = useTranslation();
  const hasNextLesson = Boolean(onNextLesson);
  const onNextLessonRef = useRef(onNextLesson);
  onNextLessonRef.current = onNextLesson;

  useEffect(() => {
    playStarChime();
  }, []);

  useEffect(() => {
    if (!hasNextLesson) return;
    const timer = setTimeout(() => {
      onNextLessonRef.current?.();
    }, NEXT_LESSON_DELAY_MS);
    return () => clearTimeout(timer);
  }, [hasNextLesson]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Activity Completed Celebration"
    >
      <div
        className="w-full max-w-md rounded-3xl p-6 sm:p-8 text-center shadow-2xl border-4 border-amber-300 dark:border-amber-600 animate-scale-in relative overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        {/* Decorative Celebration Header */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-40 h-40 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-5">
          {/* Confetti & Trophy Emoji */}
          <div className="text-6xl sm:text-7xl select-none animate-bounce" role="img" aria-label="Celebration">
            🎉
          </div>

          {/* Stars display */}
          <div className="flex items-center justify-center gap-2 text-4xl sm:text-5xl select-none">
            {Array.from({ length: 3 }).map((_, i) => (
              <span
                key={i}
                className={`transition-transform duration-300 ${
                  i < stars ? 'text-amber-400 scale-110 drop-shadow-md' : 'text-slate-300 dark:text-slate-700 opacity-40'
                }`}
                aria-hidden="true"
              >
                ⭐
              </span>
            ))}
          </div>

          {/* Title and Praise */}
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {t('kids.lessonFinishedTitle')}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xs mx-auto">
              {t('kids.lessonFinishedSubtitle')}
            </p>
          </div>

          {/* Auto-advance indicator when next lesson exists */}
          {hasNextLesson && (
            <div className="space-y-1.5 pt-1">
              <p className="text-xs sm:text-sm font-semibold text-amber-700 dark:text-amber-300">
                {t('kids.autoNextLesson')}
              </p>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full"
                  style={{ animation: `kids-progress-fill ${NEXT_LESSON_DELAY_MS}ms linear forwards` }}
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={onContinue}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-500 active:scale-95 text-amber-950 font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              <span>{t('kids.backToActivities')}</span>
              <ArrowRight size={20} />
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 active:scale-95 text-slate-700 dark:text-slate-200 font-semibold text-sm sm:text-base flex items-center justify-center gap-1.5 transition-all"
            >
              <RotateCcw size={16} />
              <span>{t('kids.playAgain')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
