import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getKidLessonById, getNextKidLesson, type KidLesson } from '../features/kids/kidsCurriculum';
import { KidsHomePage } from '../features/kids/components/KidsHomePage';
import { KidsLessonPlayer } from '../features/kids/components/KidsLessonPlayer';
import { useTranslation, useDocumentMetadata } from '@shared/i18n';

/**
 * KidsPage — /kids route
 *
 * Dedicated kindergarten learning mode for TypeBharat:
 * - Playful, child-friendly learning interface for ages 4-6.
 * - Teaches Tamil letters and Tamil99 computer keyboard keys.
 * - Look -> Find -> Type -> Celebrate -> Next progression.
 */
export default function KidsPage() {
  const { t } = useTranslation();
  useDocumentMetadata(t('meta.kidsTitle'), t('meta.kidsDesc'));

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeLesson, setActiveLesson] = useState<KidLesson | null>(null);

  // Sync state with URL search param '?activity=...'
  useEffect(() => {
    const activityId = searchParams.get('activity');
    if (activityId) {
      const found = getKidLessonById(activityId);
      if (found) {
        setActiveLesson(found);
        return;
      }
    }
    setActiveLesson(null);
  }, [searchParams]);

  const handleSelectLesson = (lessonId: string) => {
    const found = getKidLessonById(lessonId);
    if (found) {
      setActiveLesson(found);
      setSearchParams({ activity: lessonId });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleExitLesson = () => {
    setActiveLesson(null);
    setSearchParams({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLessonComplete = () => {
    // Optionally move to next activity or return to map
  };

  const nextLesson = activeLesson ? getNextKidLesson(activeLesson.id) : undefined;

  return (
    <div className="py-2">
      {activeLesson ? (
        <KidsLessonPlayer
          key={activeLesson.id}
          lesson={activeLesson}
          onExit={handleExitLesson}
          onLessonComplete={handleLessonComplete}
          onNextLesson={nextLesson ? () => handleSelectLesson(nextLesson.id) : undefined}
        />
      ) : (
        <KidsHomePage onSelectLesson={handleSelectLesson} />
      )}
    </div>
  );
}
