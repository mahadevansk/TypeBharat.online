import React, { useState } from 'react';
import { X, CheckCircle2, RotateCcw, BookOpen } from 'lucide-react';
import { KIDS_CURRICULUM } from '../kidsCurriculum';
import {
  loadKidsProgress,
  resetKidsProgress,
  isKidLessonCompleted,
  getKidLessonStars,
} from '../kidsProgress';
import { useTranslation } from '@shared/i18n';

interface ParentGuideModalProps {
  onClose: () => void;
  onSelectLesson?: (lessonId: string) => void;
  onProgressReset?: () => void;
}

export const ParentGuideModal: React.FC<ParentGuideModalProps> = ({
  onClose,
  onSelectLesson,
  onProgressReset,
}) => {
  const { t } = useTranslation();
  const [progress, setProgress] = useState(() => loadKidsProgress());
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const completedCount = progress.completedLessons.length;
  const totalCount = KIDS_CURRICULUM.length;

  const handleReset = () => {
    const updated = resetKidsProgress();
    setProgress(updated);
    setShowConfirmReset(false);
    onProgressReset?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Parent and Teacher Guide"
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 dark:border-slate-800 animate-scale-in space-y-6"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-4 border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <BookOpen className="text-amber-500" size={24} />
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {t('kids.parentGuideTitle')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('kids.parentGuideDesc')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={t('common.close')}
          >
            <X size={20} />
          </button>
        </div>

        {/* Progress Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
            <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
              {t('kids.completedLessons')}
            </div>
            <div className="text-2xl font-black text-amber-950 dark:text-amber-100 mt-1">
              {completedCount} / {totalCount}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">
            <div className="text-xs font-semibold text-sky-800 dark:text-sky-300">
              {t('kids.lettersLearned')}
            </div>
            <div className="text-2xl font-black text-sky-950 dark:text-sky-100 mt-1">
              {progress.introducedLetters.length > 0 ? (
                <span className="font-tamil">{progress.introducedLetters.join(' ')}</span>
              ) : (
                <span className="text-sm font-normal text-slate-400">0</span>
              )}
            </div>
          </div>
        </div>

        {/* Lesson List */}
        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-3">
            {t('kids.allLessons')}
          </h3>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {KIDS_CURRICULUM.map((lesson, idx) => {
              const isCompleted = isKidLessonCompleted(lesson.id);
              const stars = getKidLessonStars(lesson.id);
              // @ts-expect-error dynamic lookup
              const title = t(`kids.activities.${lesson.activityKey}.title`);

              return (
                <div
                  key={lesson.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{lesson.icon}</span>
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {idx + 1}. {title}
                      </div>
                      <div className="text-xs text-slate-500 font-tamil">
                        {lesson.targetLetters.join(' · ')}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isCompleted ? (
                      <div className="flex items-center gap-1 text-emerald-600 font-semibold text-xs">
                        <CheckCircle2 size={16} />
                        <span>{'⭐'.repeat(stars)}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium">
                        {t('kids.startActivity')}
                      </span>
                    )}

                    {onSelectLesson && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectLesson(lesson.id);
                          onClose();
                        }}
                        className="px-2.5 py-1 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                      >
                        {isCompleted ? t('kids.retryLesson') : t('kids.startActivity')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reset Progress Control */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          {showConfirmReset ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-rose-600 font-medium">
                {t('kids.resetConfirm')}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all"
              >
                Yes, Reset
              </button>
              <button
                type="button"
                onClick={() => setShowConfirmReset(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-rose-600 transition-colors font-medium"
            >
              <RotateCcw size={14} />
              <span>{t('kids.resetProgress')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-sm shadow-sm transition-all"
          >
            {t('kids.closeGuide')}
          </button>
        </div>
      </div>
    </div>
  );
};
