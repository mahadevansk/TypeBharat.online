import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TAMIL99_CURRICULUM, type CurriculumLesson } from '../features/curriculum/curriculumData';
import { CourseMap } from '../features/lessons/components/CourseMap';
import { LessonPlayer } from '../features/lessons/components/LessonPlayer';
import { useTranslation, useDocumentMetadata } from '@shared/i18n';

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
  const { t } = useTranslation();
  useDocumentMetadata(t('meta.tutorialTitle'), t('meta.tutorialDesc'));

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
    <div className="py-4">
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
