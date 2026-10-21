import React from 'react';
import { Star, RotateCcw, ArrowRight, BookOpen, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { CurriculumStage } from '../../curriculum/curriculumData';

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
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  const errorKeystrokes = Math.max(0, totalKeystrokes - correctKeystrokes);
  const grossWpm = durationSeconds > 0 ? Math.round((totalKeystrokes / 5) / (durationSeconds / 60)) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden text-center p-8">
        {/* Header Icon / Badge */}
        <div className="flex justify-center mb-4">
          {passed ? (
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-inner">
              <CheckCircle2 size={36} />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shadow-inner">
              <AlertCircle size={36} />
            </div>
          )}
        </div>

        {/* Title & Stage info */}
        <h2 className="text-2xl font-bold text-gray-900 mb-1">
          {passed ? 'வாழ்த்துகள்! தேர்ச்சி பெற்றுவிட்டீர்கள்!' : 'மீண்டும் பயிற்சி செய்யுங்கள்!'}
        </h2>
        <p className="text-sm font-medium text-gray-500 mb-6">
          {stage.title} • {passed ? 'வெற்றிகரமாக முடிக்கப்பட்டது' : 'தேவையான தகுதியை அடையவில்லை'}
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
                  : 'fill-gray-200 text-gray-300'
              }`}
            />
          ))}
        </div>

        {/* Criteria Feedback Message */}
        <div
          className={`p-3 rounded-xl mb-6 text-xs sm:text-sm font-medium ${
            passed
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-amber-50 text-amber-800 border border-amber-200'
          }`}
        >
          {passed ? (
            <span>
              அருமை! நீங்கள் குறைந்தபட்ச இலக்கான {stage.minWpm} WPM மற்றும் {stage.minAccuracy}% துல்லியத்தை எட்டிவிட்டீர்கள்.
            </span>
          ) : (
            <span>
              தேர்ச்சி பெற குறைந்தபட்சம் <strong>{stage.minWpm} WPM</strong> வேகம் மற்றும்{' '}
              <strong>{stage.minAccuracy}%</strong> துல்லியம் தேவை.
            </span>
          )}
        </div>

        {/* Performance Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">வேகம் (Net)</span>
            <span className="text-2xl font-extrabold text-orange-600">{wpm}</span>
            <span className="text-[10px] text-gray-400 block">WPM</span>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">துல்லியம்</span>
            <span className={`text-2xl font-extrabold ${accuracy >= stage.minAccuracy ? 'text-emerald-600' : 'text-rose-600'}`}>
              {accuracy}%
            </span>
            <span className="text-[10px] text-gray-400 block">Accuracy</span>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">விசை அழுத்தங்கள்</span>
            <span className="text-2xl font-extrabold text-gray-800">{correctKeystrokes}</span>
            <span className="text-[10px] text-gray-400 block">/{totalKeystrokes} ({errorKeystrokes} தவறு)</span>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">நேரம்</span>
            <span className="text-2xl font-extrabold text-gray-800">{formatTime(durationSeconds)}</span>
            <span className="text-[10px] text-gray-400 block">Duration</span>
          </div>
        </div>

        {/* WPM Calculation Standard explanation */}
        <div className="text-[11px] text-gray-400 mb-6 border-t border-gray-100 pt-3">
          <span>ISTM முறை: 5 விசை அழுத்தங்கள் = 1 சொல். Gross WPM: {grossWpm}.</span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            id="btn-modal-retry"
            onClick={onRetry}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-gray-300 font-semibold text-gray-700 hover:bg-gray-50 transition"
          >
            <RotateCcw size={18} />
            மீண்டும் செய் (Retry)
          </button>

          {passed ? (
            <button
              id="btn-modal-continue"
              onClick={onContinue}
              className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 font-semibold text-white shadow-lg shadow-orange-500/25 transition"
            >
              தொடர்க (Continue)
              <ArrowRight size={18} />
            </button>
          ) : (
            <button
              id="btn-modal-back-course"
              onClick={onBackToCourse}
              className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gray-800 hover:bg-gray-900 font-semibold text-white transition"
            >
              <BookOpen size={18} />
              பாடப் பட்டியல் (Course Map)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
