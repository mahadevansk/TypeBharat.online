export type KidStageType = 'meet' | 'find' | 'type' | 'repeat' | 'game';

export interface KidLetterInfo {
  char: string;             // e.g. 'அ'
  name: string;             // e.g. 'அகரம்'
  wordTa: string;           // e.g. 'அணில்'
  wordEn: string;           // e.g. 'Squirrel'
  pronunciation: string;    // e.g. 'A as in Amma'
  code: string;             // e.g. 'KeyA'
  charKey: string;          // e.g. 'a'
  finger: string;           // e.g. 'left-pinky'
  hand: 'left' | 'right';
  requiresShift?: boolean;
  color: string;            // playful accent color
  emoji: string;            // child-friendly emoji
}

export interface KidLessonStep {
  id: string;
  stageType: KidStageType;
  letter: KidLetterInfo;
  sequence?: KidLetterInfo[]; // for repeat / game sequences
  customPromptTa?: string;
  customPromptEn?: string;
}

export interface KidLesson {
  id: string;
  stageNumber: number;      // 1 to 5
  stageType: KidStageType;
  activityKey: string;      // key inside kids.activities
  icon: string;
  colorTheme: 'blue' | 'mint' | 'yellow' | 'lavender' | 'orange';
  targetLetters: string[];  // e.g. ['அ', 'ஆ']
  steps: KidLessonStep[];
}

export interface KidProgressRecord {
  completedLessons: string[];
  lessonStars: Record<string, number>; // lessonId -> 1..3
  introducedLetters: string[];
  lastCompletedAt?: string;
}

