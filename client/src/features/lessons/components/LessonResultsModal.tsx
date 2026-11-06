import React from 'react';
import { Star, RotateCcw, ArrowRight, BookOpen, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { CurriculumStage } from '../../curriculum/curriculumData';
import { useTranslation } from '@shared/i18n';

interface LessonResultsModalProps {
  stage: CurriculumStage;
  wpm: number;
  accuracy: number;
  correctKeystrokes: number;
  totalKeystrokes: number;
  durationSeconds: number;
  stars: number;
  passed: boolean;
  onRetry: () => void;
  onContinue: () => void;
  onBackToCourse: () => void;
}

export const LessonResultsModal: React.FC<LessonResultsModalProps> = ({
  stage,
  wpm,
  accuracy,
  correctKeystrokes,
  totalKeystrokes,
  durationSeconds,
  stars,
  passed,
  onRetry,
  onContinue,
  onBackToCourse,
}) => {
  const { t, language } = useTranslation();
  const isTamil = language === 'ta';

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  const errorKeystrokes = Math.max(0, totalKeystrokes - correctKeystrokes);
  const grossWpm = durationSeconds > 0 ? Math.round((totalKeystrokes / 5) / (durationSeconds / 60)) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden text-center p-8">
        {/* Header Icon / Badge */}
        <div className="flex justify-center mb-4">
          {passed ? (
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-inner">
              <CheckCircle2 size={36} />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-inner">
              <AlertCircle size={36} />
            </div>
          )}
        </div>

        {/* Title & Stage info */}
        <h2 className={`text-2xl font-bold text-gray-900 dark:text-slate-100 mb-1 ${isTamil ? 'font-tamil' : ''}`}>
          {passed ? t('resultsModal.titlePassed') : t('resultsModal.titleFailed')}
        </h2>
        <p className={`text-sm font-medium text-gray-500 dark:text-slate-400 mb-6 ${isTamil ? 'font-tamil' : ''}`}>
          {passed
            ? t('resultsModal.subtitlePassed', { stageTitle: stage.title })
            : t('resultsModal.subtitleFailed', { stageTitle: stage.title })}
        </p>

        {/* Star Rating Display */}
        <div className="flex justify-center items-center gap-3 mb-6">
          {[1, 2, 3].map((starNum) => (
            <Star
              key={starNum}
              size={40}
              className={`transition-all duration-300 ${
                starNum <= stars
                  ? 'fill-amber-400 text-amber-500 scale-110 drop-shadow'
                  : 'fill-gray-200 dark:fill-slate-800 text-gray-300 dark:text-slate-700'
              }`}
            />
          ))}
        </div>

        {/* Criteria Feedback Message */}
        <div
          className={`p-3 rounded-xl mb-6 text-xs sm:text-sm font-medium ${
            isTamil ? 'font-tamil' : ''
          } ${
            passed
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
          }`}
        >
          {passed
            ? t('resultsModal.criteriaPassed', { minWpm: stage.minWpm, minAccuracy: stage.minAccuracy })
            : t('resultsModal.criteriaFailed', { minWpm: stage.minWpm, minAccuracy: stage.minAccuracy })}
        </div>

        {/* Performance Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-3">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              {t('resultsModal.netSpeed')}
            </span>
            <span className="text-2xl font-extrabold text-orange-600">{wpm}</span>
            <span className="text-[10px] text-gray-400 block">WPM</span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-3">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              {t('resultsModal.accuracy')}
            </span>
            <span className={`text-2xl font-extrabold ${accuracy >= stage.minAccuracy ? 'text-emerald-600' : 'text-rose-600'}`}>
              {accuracy}%
            </span>
            <span className="text-[10px] text-gray-400 block">%</span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-3">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              {t('resultsModal.keystrokes')}
            </span>
            <span className="text-2xl font-extrabold text-gray-800 dark:text-slate-100">{correctKeystrokes}</span>
            <span className="text-[10px] text-gray-400 block">
              {t('resultsModal.keystrokesCount', { total: totalKeystrokes, errors: errorKeystrokes })}
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-3">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              {t('resultsModal.duration')}
            </span>
            <span className="text-2xl font-extrabold text-gray-800 dark:text-slate-100">{formatTime(durationSeconds)}</span>
            <span className="text-[10px] text-gray-400 block">sec</span>
          </div>
        </div>

        {/* WPM Calculation Standard explanation */}
        <div className="text-[11px] text-gray-400 dark:text-slate-500 mb-6 border-t border-gray-100 dark:border-slate-800 pt-3">
          <span>{t('resultsModal.istmCalculation', { grossWpm })}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            id="btn-modal-retry"
            onClick={onRetry}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-gray-300 dark:border-slate-700 font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition"
          >
            <RotateCcw size={18} />
            <span className={isTamil ? 'font-tamil' : ''}>{t('resultsModal.retryBtn')}</span>
          </button>

          {passed ? (
            <button
              id="btn-modal-continue"
              onClick={onContinue}
              className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 font-semibold text-white shadow-lg shadow-orange-500/25 transition"
            >
              <span className={isTamil ? 'font-tamil' : ''}>{t('resultsModal.continueBtn')}</span>
              <ArrowRight size={18} />
            </button>
          ) : (
            <button
              id="btn-modal-back-course"
              onClick={onBackToCourse}
              className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gray-800 hover:bg-gray-900 font-semibold text-white transition"
            >
              <BookOpen size={18} />
              <span className={isTamil ? 'font-tamil' : ''}>{t('resultsModal.courseMapBtn')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
