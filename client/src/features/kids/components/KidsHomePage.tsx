import React, { useState } from 'react';
import { KIDS_CURRICULUM } from '../kidsCurriculum';
import {
  loadKidsProgress,
  isKidLessonCompleted,
  getKidLessonStars,
} from '../kidsProgress';
import { ParentGuideModal } from './ParentGuideModal';
import { useTranslation, useDocumentMetadata } from '@shared/i18n';
import { Sparkles, BookOpen, ArrowRight, Play, CheckCircle2 } from 'lucide-react';

interface KidsHomePageProps {
  onSelectLesson: (lessonId: string) => void;
}

export const KidsHomePage: React.FC<KidsHomePageProps> = ({ onSelectLesson }) => {
  const { t, language } = useTranslation();
  useDocumentMetadata(t('meta.kidsTitle'), t('meta.kidsDesc'));

  const [showParentGuide, setShowParentGuide] = useState(false);
  const [progress, setProgress] = useState(() => loadKidsProgress());

  const isTamil = language === 'ta';
  const completedCount = progress.completedLessons.length;
  const totalCount = KIDS_CURRICULUM.length;

  const refreshProgress = () => {
    setProgress(loadKidsProgress());
  };

  return (
    <div className="w-full space-y-8 sm:space-y-10 py-2 sm:py-4 select-none">
      {/* ── Cheerful Hero Header ── */}
      <div className="relative rounded-3xl p-6 sm:p-10 text-center overflow-hidden border-2 border-amber-200 dark:border-amber-800/80 shadow-md bg-gradient-to-b from-amber-50 to-orange-50/40 dark:from-amber-950/20 dark:to-slate-900">
        {/* Floating Playful Decors */}
        <span className="absolute top-4 left-6 text-3xl sm:text-4xl select-none animate-bounce duration-1000" aria-hidden="true">
          🎈
        </span>
        <span className="absolute top-6 right-8 text-3xl sm:text-4xl select-none animate-pulse" aria-hidden="true">
          ⭐
        </span>
        <span className="absolute bottom-4 left-10 text-3xl select-none hidden sm:inline" aria-hidden="true">
          🐿️
        </span>
        <span className="absolute bottom-4 right-12 text-3xl select-none hidden sm:inline" aria-hidden="true">
          🌳
        </span>

        <div className="relative z-10 max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-200/70 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200 text-xs sm:text-sm font-extrabold tracking-wide">
            <Sparkles size={16} />
            <span>{t('kids.tagline')}</span>
          </div>

          <h1
            className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 ${
              isTamil ? 'font-tamil' : ''
            }`}
          >
            {t('kids.title')}
          </h1>

          <p
            className={`text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto ${
              isTamil ? 'font-tamil' : ''
            }`}
          >
            {t('kids.subtitle')}
          </p>

          {/* Quick Stats & Parent Guide Link */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 shadow-sm">
              <span className="text-amber-500">⭐</span>
              <span>{completedCount} / {totalCount} {t('kids.completedLessons')}</span>
            </div>

            {progress.introducedLetters.length > 0 && (
              <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 shadow-sm">
                <span>🔤</span>
                <span className="font-tamil">{progress.introducedLetters.length} {t('kids.lettersLearned')}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowParentGuide(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 transition-colors shadow-sm"
            >
              <BookOpen size={16} className="text-amber-500" />
              <span>{t('kids.parentGuide')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Activities Grid ── */}
      <div className="space-y-4">
        <h2 className={`text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 px-1 ${isTamil ? 'font-tamil' : ''}`}>
          {t('kids.allLessons')}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {KIDS_CURRICULUM.map((lesson, idx) => {
            const isCompleted = isKidLessonCompleted(lesson.id);
            const stars = getKidLessonStars(lesson.id);
            // @ts-expect-error dynamic lookup
            const title = t(`kids.activities.${lesson.activityKey}.title`);
            // @ts-expect-error dynamic lookup
            const subtitle = t(`kids.activities.${lesson.activityKey}.subtitle`);

            // Theme background styling
            const themeClasses = {
              blue: 'border-sky-200 hover:border-sky-400 dark:border-sky-900/60 dark:hover:border-sky-700 bg-sky-50/40 dark:bg-sky-950/20',
              mint: 'border-emerald-200 hover:border-emerald-400 dark:border-emerald-900/60 dark:hover:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/20',
              yellow: 'border-amber-200 hover:border-amber-400 dark:border-amber-900/60 dark:hover:border-amber-700 bg-amber-50/40 dark:bg-amber-950/20',
              lavender: 'border-purple-200 hover:border-purple-400 dark:border-purple-900/60 dark:hover:border-purple-700 bg-purple-50/40 dark:bg-purple-950/20',
              orange: 'border-orange-200 hover:border-orange-400 dark:border-orange-900/60 dark:hover:border-orange-700 bg-orange-50/40 dark:bg-orange-950/20',
            }[lesson.colorTheme];

            return (
              <div
                key={lesson.id}
                className={`rounded-3xl p-5 sm:p-6 border-2 transition-all duration-200 hover:shadow-lg flex flex-col justify-between space-y-4 relative overflow-hidden ${themeClasses}`}
              >
                {/* Top Row: Icon, Stage Tag, Completed badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl select-none" role="img" aria-hidden="true">
                      {lesson.icon}
                    </span>
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 shadow-xs mb-1">
                        Activity {idx + 1}
                      </span>
                      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 font-tamil leading-snug">
                        {title}
                      </h3>
                    </div>
                  </div>

                  {isCompleted && (
                    <div className="flex items-center gap-1 text-amber-500 text-sm select-none">
                      {'⭐'.repeat(stars)}
                    </div>
                  )}
                </div>

                {/* Subtitle / Description */}
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-tamil">
                  {subtitle}
                </p>

                {/* Letter Badges */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {lesson.targetLetters.map((char) => (
                    <span
                      key={char}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-lg font-bold font-tamil text-slate-800 dark:text-slate-100 shadow-xs"
                    >
                      {char}
                    </span>
                  ))}
                </div>

                {/* Action Button */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectLesson(lesson.id)}
                    className="w-full py-3 px-4 rounded-2xl bg-amber-400 hover:bg-amber-500 active:scale-98 text-amber-950 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition-all"
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircle2 size={18} className="text-amber-900" />
                        <span>{t('kids.playAgain')}</span>
                      </>
                    ) : (
                      <>
                        <Play size={18} fill="currentColor" />
                        <span>{t('kids.startActivity')}</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Parent / Teacher Guide Modal ── */}
      {showParentGuide && (
        <ParentGuideModal
          onClose={() => setShowParentGuide(false)}
          onSelectLesson={(id) => onSelectLesson(id)}
          onProgressReset={refreshProgress}
        />
      )}
    </div>
  );
};
