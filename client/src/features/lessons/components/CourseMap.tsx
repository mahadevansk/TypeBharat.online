import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Lock, Star, ChevronRight, Award } from 'lucide-react';
import { SkipConfirmModal } from './SkipConfirmModal';
import {
  TAMIL99_CURRICULUM,
  type CurriculumUnit,
  type CurriculumLesson,
  getLessonTitle,
  getLessonDescription,
  getUnitTitle,
  getUnitDescription,
} from '../../curriculum/curriculumData';
import {
  getLessonProgress,
  getUnitProgress,
  getMasterySummary,
} from '../../curriculum/curriculumProgress';
import { useTranslation } from '@shared/i18n';

interface CourseMapProps {
  onSelectLesson: (lesson: CurriculumLesson) => void;
}

export const CourseMap: React.FC<CourseMapProps> = ({ onSelectLesson }) => {
  const { t, language } = useTranslation();
  const isTamil = language === 'ta';
  const mastery = getMasterySummary();
  const [pendingLesson, setPendingLesson] = useState<CurriculumLesson | null>(null);

  return (
    <div className="w-full space-y-8 sm:space-y-10 select-none">
      {/* Course Banner */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 rounded-3xl p-8 text-white shadow-xl shadow-orange-500/10">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider mb-3">
            <Award size={14} /> {t('tutorial.badge')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-black mb-3 tracking-tight font-script">
            {t('tutorial.title')}
          </h1>
          <p className="text-orange-50 text-sm sm:text-base leading-relaxed opacity-95 font-script">
            {t('tutorial.description')}
          </p>
        </div>
      </div>

      {/* Mastery Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">{t('tutorial.masteryLessons')}</span>
          <span className="text-xl font-black text-slate-900 dark:text-slate-100 tabular-nums">{mastery.lessonsCompleted}/{mastery.totalLessons}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">{t('tutorial.masteryExercises')}</span>
          <span className="text-xl font-black text-slate-900 dark:text-slate-100 tabular-nums">{mastery.exercisesCompleted}/{mastery.totalExercises}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">{t('tutorial.masteryKeys')}</span>
          <span className="text-xl font-black text-orange-600 dark:text-orange-400 tabular-nums">{mastery.keysMastered.length}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">{t('tutorial.masteryAvgAccuracy')}</span>
          <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">{mastery.averageAccuracy}%</span>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 col-span-2 sm:col-span-1">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">{t('tutorial.masteryAvgWpm')}</span>
          <span className="text-xl font-black text-slate-900 dark:text-slate-100 tabular-nums">{mastery.averageWpm} WPM</span>
        </div>
      </div>

      {/* Kids Learning Mode Prompt */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-200 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-3xl select-none" role="img" aria-hidden="true">🎈</span>
          <div>
            <div className="font-bold text-sm sm:text-base">
              {t('tutorial.kidsPromptText')}
            </div>
            <div className="text-xs opacity-80">
              {t('kids.tagline')}
            </div>
          </div>
        </div>
        <Link
          to="/kids"
          id="course-kids-prompt"
          className="shrink-0 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm transition-all"
        >
          <span>{t('tutorial.kidsPromptBtn')}</span>
          <ChevronRight size={16} />
        </Link>
      </div>

      {/* Units List */}
      <div className="space-y-8">
        {TAMIL99_CURRICULUM.map((unit: CurriculumUnit) => {
          const unitProgress = getUnitProgress(unit.id);
          const unitMainTitle = getUnitTitle(unit, language);
          const unitSubTitle = isTamil ? unit.titleEnglish : unit.titleTamil;

          return (
            <div
              key={unit.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
            >
              {/* Unit Header */}
              <div className="p-6 bg-slate-50/60 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider block font-script">
                    {unitSubTitle}
                  </span>
                  <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 mt-0.5 font-script">
                    {unitMainTitle}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-script">{getUnitDescription(unit, language)}</p>
                </div>

                {/* Unit Progress Bar */}
                <div className="flex items-center gap-4 sm:min-w-[200px]">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      <span>{t('tutorial.progress')}</span>
                      <span>{unitProgress.completedLessons}/{unitProgress.totalLessons}</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-300"
                        style={{ width: `${unitProgress.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Lessons Grid in this Unit */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {unit.lessons.map((lesson: CurriculumLesson) => {
                  const lp = getLessonProgress(lesson.id);
                  const isCompleted = lp.completedStages === lp.totalStages && lp.totalStages > 0;
                  const isUnlocked = lp.isUnlocked;
                  const lessonTitle = getLessonTitle(lesson, language);

                  return (
                    <div
                      key={lesson.id}
                      className={`
                        relative flex flex-col justify-between p-5 rounded-2xl border-2 transition-all
                        ${
                          !isUnlocked
                            ? 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800/60 opacity-60'
                            : isCompleted
                            ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60 hover:shadow-md'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-orange-300 dark:hover:border-orange-500 hover:shadow-md'
                        }
                      `}
                    >
                      <div>
                        {/* Top Meta: Order & Lock / Star count */}
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                            {t('tutorial.lessonOrder', { order: lesson.order })}
                          </span>

                          <div className="flex items-center gap-2">
                            {isCompleted ? (
                              <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full">
                                <CheckCircle size={12} /> {t('tutorial.statusCompleted')}
                              </span>
                            ) : !isUnlocked ? (
                              <span className="flex items-center gap-1 text-xs font-bold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                                <Lock size={12} /> {t('tutorial.statusLocked')}
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-xs font-bold text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-950/60 px-2 py-0.5 rounded-full">
                                {t('tutorial.statusUnlocked')}
                              </span>
                            )}

                            {lp.earnedStars > 0 && (
                              <div className="flex items-center text-amber-500">
                                <Star size={13} className="fill-amber-400" />
                                <span className="text-xs font-bold ml-1">{lp.earnedStars}/{lp.maxStars}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Title & Description */}
                        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 font-script">
                          {lessonTitle}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 font-script">
                          {getLessonDescription(lesson, language)}
                        </p>

                        {/* Target Keys Tags */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-3">
                          {lesson.targetKeyLabels.map((lbl, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md font-tamil text-xs font-bold text-slate-800 dark:text-slate-200"
                            >
                              {lbl}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                          {t('tutorial.stagesCount', { count: lesson.stages.length })}
                        </span>

                        <button
                          id={`btn-start-${lesson.id}`}
                          onClick={() => (isUnlocked ? onSelectLesson(lesson) : setPendingLesson(lesson))}
                          className={`
                            flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition
                            ${
                              !isUnlocked
                                ? 'bg-slate-200 dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-amber-950/60 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
                                : isCompleted
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                                : 'bg-orange-600 hover:bg-orange-700 text-white shadow-md shadow-orange-500/20'
                            }
                          `}
                        >
                          {!isUnlocked && <Lock size={12} />}
                          <span className={isTamil ? 'font-tamil' : ''}>
                            {isCompleted
                              ? t('tutorial.practiceAgain')
                              : !isUnlocked
                              ? t('tutorial.startLocked')
                              : t('tutorial.start')}
                          </span>
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {pendingLesson && (
        <SkipConfirmModal
          title={t('tutorial.skipConfirmTitle')}
          message={t('tutorial.skipConfirmBody', { title: getLessonTitle(pendingLesson, language) })}
          confirmLabel={t('tutorial.skipConfirmOpenLesson')}
          onCancel={() => setPendingLesson(null)}
          onConfirm={() => {
            const target = pendingLesson;
            setPendingLesson(null);
            onSelectLesson(target);
          }}
        />
      )}
    </div>
  );
};
