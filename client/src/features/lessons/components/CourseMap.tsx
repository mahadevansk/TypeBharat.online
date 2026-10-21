import React from 'react';
import { CheckCircle, Lock, Star, ChevronRight, Award } from 'lucide-react';
import {
  TAMIL99_CURRICULUM,
  type CurriculumUnit,
  type CurriculumLesson,
} from '../../curriculum/curriculumData';
import {
  getLessonProgress,
  getUnitProgress,
} from '../../curriculum/curriculumProgress';

interface CourseMapProps {
  onSelectLesson: (lesson: CurriculumLesson) => void;
}

export const CourseMap: React.FC<CourseMapProps> = ({ onSelectLesson }) => {
  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Course Banner */}
      <div className="bg-gradient-to-r from-orange-600 to-amber-600 rounded-3xl p-8 text-white shadow-xl">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
            <Award size={14} /> தமிழ்99 அதிகாரப்பூர்வ பாடத்திட்டம்
          </div>
          <h1 className="text-3xl sm:text-4xl font-black mb-3">
            தமிழ்99 தட்டச்சு பாடநெறி (Tamil99 Course)
          </h1>
          <p className="text-orange-100 text-sm sm:text-base leading-relaxed">
            முகப்பு வரிசை முதல் முழுமையான வாக்கியங்கள் வரை, நிலையான விரல் நிலை மற்றும்
            முறையான உத்திகளுடன் தமிழ் தட்டச்சு கற்றுக்கொள்ளுங்கள்.
          </p>
        </div>
      </div>

      {/* Units List */}
      <div className="space-y-8">
        {TAMIL99_CURRICULUM.map((unit: CurriculumUnit) => {
          const unitProgress = getUnitProgress(unit.id);

          return (
            <div
              key={unit.id}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"
            >
              {/* Unit Header */}
              <div className="p-6 bg-slate-50/60 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-orange-600 uppercase tracking-wider block">
                    {unit.titleEnglish}
                  </span>
                  <h2 className="text-xl font-black text-gray-900 mt-0.5">{unit.titleTamil}</h2>
                  <p className="text-xs text-gray-500 mt-1">{unit.descriptionTamil}</p>
                </div>

                {/* Unit Progress Bar */}
                <div className="flex items-center gap-4 sm:min-w-[200px]">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs font-semibold text-gray-500 mb-1.5">
                      <span>முன்னேற்றம்</span>
                      <span>{unitProgress.completedLessons}/{unitProgress.totalLessons}</span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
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

                  return (
                    <div
                      key={lesson.id}
                      className={`
                        relative flex flex-col justify-between p-5 rounded-2xl border-2 transition-all
                        ${
                          !isUnlocked
                            ? 'bg-gray-50/70 border-gray-200/80 opacity-70'
                            : isCompleted
                            ? 'bg-emerald-50/40 border-emerald-200 hover:shadow-md'
                            : 'bg-white border-slate-200 hover:border-orange-300 hover:shadow-md'
                        }
                      `}
                    >
                      <div>
                        {/* Top Meta: Order & Lock / Star count */}
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-bold text-gray-400">
                            பாடம் {lesson.order}
                          </span>

                          <div className="flex items-center gap-2">
                            {isCompleted ? (
                              <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                                <CheckCircle size={12} /> நிறைவுற்றது
                              </span>
                            ) : !isUnlocked ? (
                              <span className="flex items-center gap-1 text-xs font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                                <Lock size={12} /> பூட்டப்பட்டுள்ளது
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full">
                                திறக்கப்பட்டது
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
                        <h3 className="text-base font-bold text-gray-900">{lesson.titleTamil}</h3>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {lesson.descriptionTamil}
                        </p>

                        {/* Target Keys Tags */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-3">
                          {lesson.targetKeyLabels.map((lbl, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded-md font-tamil text-xs font-bold text-slate-800"
                            >
                              {lbl}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-[11px] text-gray-400">
                          {lesson.stages.length} நிலைகள் (Learn, Practice, Test)
                        </span>

                        <button
                          id={`btn-start-${lesson.id}`}
                          onClick={() => onSelectLesson(lesson)}
                          disabled={!isUnlocked}
                          className={`
                            flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition
                            ${
                              !isUnlocked
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                : isCompleted
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                                : 'bg-orange-600 hover:bg-orange-700 text-white shadow-md shadow-orange-500/20'
                            }
                          `}
                        >
                          {isCompleted ? 'மீண்டும் செய்' : 'தொடங்கு'}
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
    </div>
  );
};
