import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TAMIL99_CURRICULUM, type CurriculumLesson } from '../features/curriculum/curriculumData';
import { CourseMap } from '../features/lessons/components/CourseMap';
import { LessonPlayer } from '../features/lessons/components/LessonPlayer';
import { useTranslation, useDocumentMetadata } from '@shared/i18n';
import { useLanguage } from '@features/keyboard/context/LanguageContext';

/**
 * TutorialPage — /tutorial route.
 *
 * Full Tamil99 typing school experience inspired by Typing.com:
 * - Comprehensive 7-Unit Course Map with progression & unlock gating.
 * - 3-stage Lesson Player (Learn -> Practice -> Test).
 * - Live physical keyboard & HandVisualizer feedback.
 * - Explicit completion criteria & results modal with stars and WPM scoring.
 */
export default function TutorialPage() {
  const { t, language } = useTranslation();
  useDocumentMetadata(t('meta.tutorialTitle'), t('meta.tutorialDesc'));
  const isTamilUi = language === 'ta';

  const { activeLanguage, setLanguage } = useLanguage();
  const isTamil = activeLanguage.code === 'ta';

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeLesson, setActiveLesson] = useState<CurriculumLesson | null>(null);

  // Sync state with URL search param
  useEffect(() => {
    const lessonId = searchParams.get('lesson');
    if (lessonId) {
      for (const unit of TAMIL99_CURRICULUM) {
        const found = unit.lessons.find((l) => l.id === lessonId);
        if (found) {
          setActiveLesson(found);
          return;
        }
      }
    } else {
      setActiveLesson(null);
    }
  }, [searchParams]);

  const handleSelectLesson = (lesson: CurriculumLesson) => {
    setActiveLesson(lesson);
    setSearchParams({ lesson: lesson.id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToCourse = () => {
    setActiveLesson(null);
    setSearchParams({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLessonComplete = () => {
    if (!activeLesson) return;
    // Find next lesson
    const allLessons: CurriculumLesson[] = [];
    for (const unit of TAMIL99_CURRICULUM) {
      for (const les of unit.lessons) {
        allLessons.push(les);
      }
    }
    const currIdx = allLessons.findIndex((l) => l.id === activeLesson.id);
    if (currIdx >= 0 && currIdx < allLessons.length - 1) {
      const nextLesson = allLessons[currIdx + 1];
      setActiveLesson(nextLesson);
      setSearchParams({ lesson: nextLesson.id });
    } else {
      handleBackToCourse();
    }
  };

  return (
    <div className="py-4 space-y-4">
      {!isTamil && (
        <div
          role="alert"
          className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-sm"
        >
          <div className="space-y-0.5">
            <span className="font-bold">
              {activeLanguage.name} ({activeLanguage.nativeName})
            </span>
            <p className="text-xs text-amber-800 dark:text-amber-300">
              {isTamilUi
                ? 'முழுமையான 7-பிரிவு தட்டச்சுப் பாடங்கள் தற்போது தமிழ் (தமிழ்99) மொழிக்கு மட்டுமே கிடைக்கிறது. மற்ற மொழிகளின் பாடங்கள் விரைவில் சேர்க்கப்படும்.'
                : 'Structured 7-unit typing lessons are currently available for Tamil (Tamil 99). Lessons for other languages are in development.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLanguage('ta')}
            className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium text-xs transition-colors shrink-0 shadow-sm"
          >
            {isTamilUi ? 'தமிழுக்கு மாறுக (தமிழ்99)' : 'Switch to Tamil (Tamil 99)'}
          </button>
        </div>
      )}

      {activeLesson ? (
        <LessonPlayer
          lesson={activeLesson}
          onBackToCourse={handleBackToCourse}
          onLessonComplete={handleLessonComplete}
        />
      ) : (
        <CourseMap onSelectLesson={handleSelectLesson} />
      )}
    </div>
  );
}
