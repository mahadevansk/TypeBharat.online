/**
 * curriculumData.ts
 *
 * Structured, finger-based, 6-section Tamil99 progressive curriculum
 * inspired by Typing.com's pedagogical methodology.
 *
 * Sections:
 *  1. Home Row (F/J/Space, A/;, S/L, D/K, G/H/', Review)
 *  2. Reaching Keys (Upper row, Lower row, Shift/Grantha & Punctuation)
 *  3. Tamil Character Formation (Vowels, Consonants, Uyirmei, Short/Long, Pulli, Doubling, Pairs)
 *  4. Word Building (Short words -> Common vocabulary -> Longer & Grantha words)
 *  5. Sentence Practice (Two-word phrases -> Short -> Everyday -> Longer + Punctuation)
 *  6. Fluency & Assessment (Timed drill, Speed, Accuracy, Mixed-key, Beginner Assessment)
 *
 * Every lesson uses the 5-round exercise methodology:
 *  1. recognition   (Key recognition)
 *  2. repetition    (Repeated key practice)
 *  3. combinations  (Key combinations)
 *  4. words         (Word practice)
 *  5. challenge     (Speed challenge)
 */

import type { FingerId, PhysicalKeyCode } from '../typing-engine/tamil99/tamil99Constants';
import type { KeyDifficulty, RoundType, StageType } from './curriculumEngine';

export type { RoundType, StageType };

export interface CurriculumStage {
  id: string;
  stageType: StageType;
  title: string;
  instructionTamil: string;
  instructionEnglish?: string;
  targetCodes: PhysicalKeyCode[];
  targetText: string;
  minAccuracy: number; // percentage (e.g. 90)
  minWpm: number;      // keystroke WPM (e.g. 10)
  repetitionCount?: number;
  timeLimitSeconds?: number;
}

export interface CurriculumLesson {
  id: string;
  unitId: string;
  order: number;
  titleTamil: string;
  titleEnglish: string;
  descriptionTamil: string;
  descriptionEnglish?: string;
  targetKeyLabels: string[];
  previouslyIntroducedKeys: PhysicalKeyCode[];
  newlyIntroducedKeys: PhysicalKeyCode[];
  supportingKeys: PhysicalKeyCode[];
  fingerGroups: FingerId[];
  difficulty: KeyDifficulty;
  stages: CurriculumStage[];
}

export interface CurriculumUnit {
  id: string;
  order: number;
  titleTamil: string;
  titleEnglish: string;
  descriptionTamil: string;
  descriptionEnglish?: string;
  lessons: CurriculumLesson[];
}

/** Helper to get localized lesson title based on active UI language */
export function getLessonTitle(lesson: CurriculumLesson, lang: string): string {
  return lang === 'ta' ? lesson.titleTamil : lesson.titleEnglish || lesson.titleTamil;
}

/** Helper to get localized lesson description based on active UI language */
export function getLessonDescription(lesson: CurriculumLesson, lang: string): string {
  if (lang === 'ta') return lesson.descriptionTamil;
  return lesson.descriptionEnglish || lesson.descriptionTamil;
}

/** Helper to get localized unit title based on active UI language */
export function getUnitTitle(unit: CurriculumUnit, lang: string): string {
  return lang === 'ta' ? unit.titleTamil : unit.titleEnglish || unit.titleTamil;
}

/** Helper to get localized unit description based on active UI language */
export function getUnitDescription(unit: CurriculumUnit, lang: string): string {
  if (lang === 'ta') return unit.descriptionTamil;
  return unit.descriptionEnglish || unit.descriptionTamil;
}

/** Returns the union of all allowed physical keys for a lesson. */
export function getLessonAllowedKeys(lesson: CurriculumLesson): PhysicalKeyCode[] {
  return Array.from(
    new Set([
      ...lesson.previouslyIntroducedKeys,
      ...lesson.newlyIntroducedKeys,
      ...lesson.supportingKeys,
    ])
  );
}

interface FiveRoundInput {
  lessonId: string;
  codes: PhysicalKeyCode[];
  baseWpm: number;
  rounds: {
    recognition: { text: string; ta: string; en?: string };
    repetition: { text: string; ta: string; en?: string };
    combinations: { text: string; ta: string; en?: string };
    words: { text: string; ta: string; en?: string };
    challenge: { text: string; ta: string; en?: string; timeLimitSeconds?: number };
  };
}

function buildFiveRounds(input: FiveRoundInput): CurriculumStage[] {
  const { lessonId, codes, baseWpm, rounds } = input;
  return [
    {
      id: `${lessonId}-r1`,
      stageType: 'recognition',
      title: 'Key Recognition',
      instructionTamil: rounds.recognition.ta,
      instructionEnglish: rounds.recognition.en,
      targetCodes: codes,
      targetText: rounds.recognition.text,
      minAccuracy: 85,
      minWpm: Math.max(6, baseWpm - 2),
      repetitionCount: 1,
    },
    {
      id: `${lessonId}-r2`,
      stageType: 'repetition',
      title: 'Repeated Practice',
      instructionTamil: rounds.repetition.ta,
      instructionEnglish: rounds.repetition.en,
      targetCodes: codes,
      targetText: rounds.repetition.text,
      minAccuracy: 88,
      minWpm: baseWpm,
      repetitionCount: 2,
    },
    {
      id: `${lessonId}-r3`,
      stageType: 'combinations',
      title: 'Key Combinations',
      instructionTamil: rounds.combinations.ta,
      instructionEnglish: rounds.combinations.en,
      targetCodes: codes,
      targetText: rounds.combinations.text,
      minAccuracy: 90,
      minWpm: baseWpm + 2,
      repetitionCount: 2,
    },
    {
      id: `${lessonId}-r4`,
      stageType: 'words',
      title: 'Word Practice',
      instructionTamil: rounds.words.ta,
      instructionEnglish: rounds.words.en,
      targetCodes: codes,
      targetText: rounds.words.text,
      minAccuracy: 90,
      minWpm: baseWpm + 3,
      repetitionCount: 1,
    },
    {
      id: `${lessonId}-r5`,
      stageType: 'challenge',
      title: 'Speed Challenge',
      instructionTamil: rounds.challenge.ta,
      instructionEnglish: rounds.challenge.en,
      targetCodes: codes,
      targetText: rounds.challenge.text,
      minAccuracy: 92,
      minWpm: baseWpm + 5,
      repetitionCount: 1,
      timeLimitSeconds: rounds.challenge.timeLimitSeconds,
    },
  ];
}

export interface ScreenDefinition {
  title?: string;
  stageType?: StageType;
  ta: string;
  en?: string;
  text: string;
  minAccuracy?: number;
  minWpm?: number;
}

export interface LessonScreensInput {
  lessonId: string;
  codes: PhysicalKeyCode[];
  baseWpm: number;
  screens: ScreenDefinition[];
}

export function buildLessonScreens(input: LessonScreensInput): CurriculumStage[] {
  const { lessonId, codes, baseWpm, screens } = input;
  return screens.map((s, idx) => ({
    id: `${lessonId}-s${idx + 1}`,
    stageType: s.stageType ?? (idx === screens.length - 1 ? 'challenge' : idx < 4 ? 'recognition' : 'words'),
    title: s.title ?? `Screen ${idx + 1}`,
    instructionTamil: s.ta,
    instructionEnglish: s.en,
    targetCodes: codes,
    targetText: s.text,
    minAccuracy: s.minAccuracy ?? (idx < 4 ? 85 : 88),
    minWpm: s.minWpm ?? Math.max(6, baseWpm + Math.floor(idx / 3)),
    repetitionCount: 1,
  }));
}

const HOME_ROW_ALL: PhysicalKeyCode[] = [
  'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG',
  'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Space', 'KeyQ',
];

const UPPER_ROW_ALL: PhysicalKeyCode[] = [
  'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT',
  'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight',
];

const LOWER_ROW_ALL: PhysicalKeyCode[] = [
  'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB',
  'KeyN', 'KeyM', 'Comma', 'Period', 'Slash',
];

const ALL_BASE_KEYS: PhysicalKeyCode[] = [
  ...HOME_ROW_ALL,
  ...UPPER_ROW_ALL,
  ...LOWER_ROW_ALL,
  'Digit1', 'Digit9', 'Digit0', 'Minus',
];

export const TAMIL99_CURRICULUM: CurriculumUnit[] = [
  // ════════════════════════════════════════════════════════════════
  // SECTION 1: HOME ROW
  // ════════════════════════════════════════════════════════════════
  {
    id: 'unit-1',
    order: 1,
    titleTamil: 'பிரிவு 1: முகப்பு வரிசை (Home Row)',
    titleEnglish: 'Section 1: Home Row',
    descriptionTamil: 'இரு கை விரல்களையும் முகப்பு வரிசையில் வைத்து F, J, Space முதல் அனைத்து முகப்பு விசைகளையும் பயிலுங்கள்.',
    descriptionEnglish: 'Master touch-typing posture starting with index fingers (F, J) and Space, then expanding outward across the home row.',
    lessons: [
      {
        id: 'u1-l1',
        unitId: 'unit-1',
        order: 1,
        titleTamil: 'தொடக்கப் பயிற்சி: அ (A), ம (K), ் (F), ஆ (Q) & அம்மா',
        titleEnglish: 'Foundation: அ (A), ம (K), ் (F), ஆ (Q) & அம்மா',
        descriptionTamil: 'இடது சுண்டுவிரலால் அ (A), வலது நடுவிரலால் ம (K), புள்ளி ் (F), மேல் வரிசை ஆ (Q) அழுத்திப் பழகி, முதல் தமிழ்ச் சொல்லான "அம்மா" உருவாக்குங்கள்.',
        descriptionEnglish: 'Anchor fingers on A (அ), K (ம), F (்), Q (ஆ) and Space, culminating in forming your first Tamil word: அம்மா.',
        targetKeyLabels: ['A (அ)', 'K (ம)', 'F (்)', 'Q (ஆ)', 'Space'],
        previouslyIntroducedKeys: [],
        newlyIntroducedKeys: ['KeyA', 'KeyK', 'KeyF', 'KeyQ', 'Space'],
        supportingKeys: [],
        fingerGroups: ['left-pinky', 'right-middle', 'left-index', 'thumb'],
        difficulty: 1,
        stages: buildLessonScreens({
          lessonId: 'u1-l1',
          codes: ['KeyA', 'KeyK', 'KeyF', 'KeyQ', 'Space'],
          baseWpm: 8,
          screens: [
            {
              title: 'Screen 1: Key A (அ)',
              stageType: 'recognition',
              ta: 'இடது சுண்டுவிரலால் அ (A) அழுத்திப் பழகுங்கள்.',
              text: 'அஅஅ அஅஅ அஅஅ அஅஅ',
            },
            {
              title: 'Screen 2: Key K & F (ம்ம)',
              stageType: 'recognition',
              ta: 'வலது நடுவிரலால் ம (K) மற்றும் புள்ளி ் (F) சேர்த்து ம்ம தட்டச்சு செய்யுங்கள்.',
              text: 'ம்ம ம்ம ம்ம ம்ம',
            },
            {
              title: 'Screen 3: Key Q (ஆ)',
              stageType: 'recognition',
              ta: 'இடது சுண்டுவிரலை மேல் வரிசைக்கு உயர்த்தி ஆ (Q) அழுத்துங்கள்.',
              text: 'ஆஆ ஆஆ ஆஆ ஆஆ',
            },
            {
              title: 'Screen 4: Key Rhythm',
              stageType: 'repetition',
              ta: 'அ மற்றும் ஆ, ம விசைகளைத் தாளத்துடன் தட்டச்சு செய்யுங்கள்.',
              text: 'அஅ ஆஆ அஅ ஆஆ',
            },
            {
              title: 'Screen 5: First Word: ஆமா',
              stageType: 'words',
              ta: 'ஆ மற்றும் மா சேர்த்து "ஆமா" சொல் உருவாக்குங்கள்.',
              text: 'ஆமா ஆமா ஆமா ஆமா',
            },
            {
              title: 'Screen 6: Double Word: மாமா',
              stageType: 'words',
              ta: 'மா மற்றும் மா சேர்த்து "மாமா" சொல் உருவாக்குங்கள்.',
              text: 'மாமா மாமா ஆமா ஆமா',
            },
            {
              title: 'Screen 7: Core Word: அம்மா',
              stageType: 'words',
              ta: 'உங்கள் முதல் தமிழ்ச் சொல்லான "அம்மா" தட்டச்சு செய்யுங்கள்.',
              text: 'அம்மா அம்மா அம்மா அம்மா',
            },
            {
              title: 'Screen 8: Combined Words',
              stageType: 'words',
              ta: 'அம்மா, ஆமா, மாமா சொற்களை இணைத்துத் தட்டச்சு செய்யுங்கள்.',
              text: 'அம்மா ஆமா மாமா அம்மா',
            },
            {
              title: 'Screen 9: Flow Practice',
              stageType: 'words',
              ta: 'அனைத்து சொற்களையும் சீரான விரல் அசைவுகளுடன் தட்டச்சு செய்யுங்கள்.',
              text: 'ஆமா அம்மா மாமா அம்மா அம்மா',
            },
            {
              title: 'Screen 10: Speed Challenge',
              stageType: 'challenge',
              ta: 'வேகத் தேர்வு: அம்மா, ஆமா, மாமா சொற்களை விரைவாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'அம்மா ஆமா மாமா அம்மா ஆமா அம்மா',
            },
          ],
        }),
      },
      {
        id: 'u1-l2',
        unitId: 'unit-1',
        order: 2,
        titleTamil: 'சுட்டு & சுண்டு விரல்கள்: J (ப), ; (ந) & அப்பா',
        titleEnglish: 'Index & Pinky: J (ப), ; (ந) & அப்பா',
        descriptionTamil: 'ப (J), ந (;) விசைகளை அழுத்திப் பழகி, "அப்பா", "அம்மா" சொற்களை உருவாக்குங்கள்.',
        descriptionEnglish: 'Introduce index key J (ப) plus Semicolon (ந), building up to அப்பா and combining with அம்மா.',
        targetKeyLabels: ['J (ப)', '; (ந)', 'A (அ)', 'K (ம)', 'F (்)', 'Q (ஆ)'],
        previouslyIntroducedKeys: ['KeyA', 'KeyK', 'KeyF', 'KeyQ', 'Space'],
        newlyIntroducedKeys: ['KeyJ', 'Semicolon'],
        supportingKeys: [],
        fingerGroups: ['right-index', 'right-pinky', 'left-index', 'left-pinky', 'right-middle', 'thumb'],
        difficulty: 1,
        stages: buildLessonScreens({
          lessonId: 'u1-l2',
          codes: ['KeyJ', 'Semicolon', 'KeyF', 'KeyA', 'KeyK', 'KeyQ', 'Space'],
          baseWpm: 9,
          screens: [
            {
              title: 'Screen 1: Key J (ப)',
              stageType: 'recognition',
              ta: 'வலது சுட்டுவிரலால் ப (J) அழுத்திப் பழகுங்கள்.',
              text: 'பப்ப பப்ப பப்ப பப்ப',
            },
            {
              title: 'Screen 2: Key ; (ந)',
              stageType: 'recognition',
              ta: 'வலது சுண்டுவிரலால் ந (;) அழுத்திப் பழகுங்கள்.',
              text: 'நந் நந் நந் நந்',
            },
            {
              title: 'Screen 3: Key Rhythm',
              stageType: 'repetition',
              ta: 'ப மற்றும் ந் எழுத்துக்களைத் தொடர்ந்து பயிற்சி செய்யுங்கள்.',
              text: 'பப்ப நப்ப பப்ப நப்ப',
            },
            {
              title: 'Screen 4: Core Word: அப்பா',
              stageType: 'words',
              ta: 'உங்கள் அடுத்த தமிழ்ச் சொல்லான "அப்பா" தட்டச்சு செய்யுங்கள்.',
              text: 'அப்பா அப்பா அப்பா அப்பா',
            },
            {
              title: 'Screen 5: Pair Words',
              stageType: 'words',
              ta: 'அம்மா மற்றும் அப்பா சொற்களை மாற்றி மாற்றித் தட்டச்சு செய்யுங்கள்.',
              text: 'அம்மா அப்பா அம்மா அப்பா',
            },
            {
              title: 'Screen 6: Simple Words',
              stageType: 'words',
              ta: 'அப்ப, நப்ப, பப்ப ஆகிய அசைகளைத் தட்டச்சு செய்யுங்கள்.',
              text: 'அப்ப நப்ப பப்ப அப்பா',
            },
            {
              title: 'Screen 7: Loving Words',
              stageType: 'words',
              ta: 'அம்மா, அப்பா சொற்களைத் தாளத்துடன் தட்டச்சு செய்யுங்கள்.',
              text: 'அம்மா அப்பா அம்மா அப்பா',
            },
            {
              title: 'Screen 8: Multi-Word Rhythm',
              stageType: 'words',
              ta: 'அம்மா, அப்பா, மாமா, ஆமா சொற்களை இணைத்துத் தட்டச்சு செய்யுங்கள்.',
              text: 'அம்மா அப்பா மாமா ஆமா அப்பா',
            },
            {
              title: 'Screen 9: Flow Practice',
              stageType: 'words',
              ta: 'அனைத்து சொற்களையும் சீரான வேகத்தில் தட்டச்சு செய்யுங்கள்.',
              text: 'அப்பா அம்மா மாமா ஆமா அம்மா அப்பா',
            },
            {
              title: 'Screen 10: Speed Challenge',
              stageType: 'challenge',
              ta: 'வேகத் தேர்வு: அம்மா, அப்பா, மாமா சொற்களை விரைவாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'அம்மா அப்பா மாமா ஆமா அம்மா அப்பா',
            },
          ],
        }),
      },
      {
        id: 'u1-l3',
        unitId: 'unit-1',
        order: 3,
        titleTamil: 'மோதிரவிரல்கள்: S (இ) & L (த) - தம்பி, பாப்பா',
        titleEnglish: 'Ring Fingers: S (இ) & L (த) - தம்பி, பாப்பா',
        descriptionTamil: 'இடது மோதிரவிரலால் இ (S), வலது மோதிரவிரலால் த (L) மற்றும் உயிர்மெய் இணைப்பைப் பயின்று தம்பி, பாப்பா சொற்களை உருவாக்குங்கள்.',
        descriptionEnglish: 'Train both ring fingers on S (இ) and L (த), forming affectionate Tamil words தம்பி and பாப்பா.',
        targetKeyLabels: ['S (இ)', 'L (த)', 'A (அ)', 'K (ம)', 'F (்)', 'Q (ஆ)', 'J (ப)', '; (ந)'],
        previouslyIntroducedKeys: ['KeyA', 'KeyK', 'KeyQ', 'Space', 'KeyF', 'KeyJ', 'Semicolon'],
        newlyIntroducedKeys: ['KeyS', 'KeyL'],
        supportingKeys: [],
        fingerGroups: ['left-ring', 'right-ring', 'left-index', 'right-index', 'left-pinky', 'right-pinky', 'thumb'],
        difficulty: 1,
        stages: buildLessonScreens({
          lessonId: 'u1-l3',
          codes: ['KeyS', 'KeyL', 'KeyF', 'KeyJ', 'KeyA', 'KeyK', 'KeyQ', 'Semicolon', 'Space'],
          baseWpm: 10,
          screens: [
            {
              title: 'Screen 1: Key S (இ)',
              stageType: 'recognition',
              ta: 'இடது மோதிரவிரலால் இ (S) அழுத்திப் பழகுங்கள்.',
              text: 'இஇஇ இஇஇ இஇஇ இஇஇ',
            },
            {
              title: 'Screen 2: Key L (த)',
              stageType: 'recognition',
              ta: 'வலது மோதிரவிரலால் த (L) அழுத்திப் பழகுங்கள்.',
              text: 'ததத ததத ததத ததத',
            },
            {
              title: 'Screen 3: Syllable தி (L+S)',
              stageType: 'recognition',
              ta: 'த உடன் இ சேர்த்து தி (L+S) மற்றும் த் (L+F) தட்டச்சு செய்யுங்கள்.',
              text: 'திதி தத்தி திதி தத்தி',
            },
            {
              title: 'Screen 4: Syllable Rhythm',
              stageType: 'repetition',
              ta: 'அ, இ, த, ந, ப எழுத்துக்களின் தாளத்தைப் பழகுங்கள்.',
              text: 'இதி பதி நதி மதி இதி பதி',
            },
            {
              title: 'Screen 5: Core Word: தம்பி',
              stageType: 'words',
              ta: 'அன்பான தமிழ்ச் சொல்லான "தம்பி" தட்டச்சு செய்யுங்கள்.',
              text: 'தம்பி தம்பி தம்பி தம்பி',
            },
            {
              title: 'Screen 6: Core Word: பாப்பா',
              stageType: 'words',
              ta: 'அடுத்த அன்பான தமிழ்ச் சொல்லான "பாப்பா" தட்டச்சு செய்யுங்கள்.',
              text: 'பாப்பா பாப்பா பாப்பா பாப்பா',
            },
            {
              title: 'Screen 7: Family Words',
              stageType: 'words',
              ta: 'அம்மா, அப்பா, தம்பி, பாப்பா குடும்பச் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'அம்மா அப்பா தம்பி பாப்பா',
            },
            {
              title: 'Screen 8: Meaningful Words',
              stageType: 'words',
              ta: 'பந்தி, அந்தி, தந்தி, நிதி சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'பந்தி அந்தி தந்தி நிதி',
            },
            {
              title: 'Screen 9: Flow Practice',
              stageType: 'words',
              ta: 'அனைத்து சொற்களையும் சீரான விரல் அசைவுகளுடன் தட்டச்சு செய்யுங்கள்.',
              text: 'தம்பி பாப்பா அம்மா அப்பா பந்தி அந்தி தம்பி',
            },
            {
              title: 'Screen 10: Speed Challenge',
              stageType: 'challenge',
              ta: 'வேகத் தேர்வு: தம்பி, பாப்பா, அம்மா, அப்பா சொற்களை விரைவாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'அம்மா அப்பா தம்பி பாப்பா பந்தி நிதி தந்தி தம்பி',
            },
          ],
        }),
      },
      {
        id: 'u1-l4',
        unitId: 'unit-1',
        order: 4,
        titleTamil: 'நடுவிரல்கள்: D (உ) & K (ம) - முத்து, அமுது',
        titleEnglish: 'Middle Fingers: D (உ) & K (ம) - முத்து, அமுது',
        descriptionTamil: 'இடது நடுவிரலால் உ (D), வலது நடுவிரலால் ம (K) பயின்று உகர உயிர்மெய்கள் மற்றும் முத்து, அமுது சொற்களை உருவாக்குங்கள்.',
        descriptionEnglish: 'Train both middle fingers on D (உ) and K (ம), creating sweet words முத்து, அமுது, பத்து.',
        targetKeyLabels: ['D (உ)', 'K (ம)', 'F (்)', 'A (அ)', 'J (ப)', 'L (த)', 'S (இ)', 'Q (ஆ)'],
        previouslyIntroducedKeys: ['KeyA', 'KeyK', 'KeyQ', 'Space', 'KeyF', 'KeyJ', 'Semicolon', 'KeyS', 'KeyL'],
        newlyIntroducedKeys: ['KeyD'],
        supportingKeys: [],
        fingerGroups: ['left-middle', 'right-middle', 'left-ring', 'right-ring', 'left-index', 'right-index', 'thumb'],
        difficulty: 1,
        stages: buildLessonScreens({
          lessonId: 'u1-l4',
          codes: ['KeyD', 'KeyK', 'KeyF', 'KeyJ', 'KeyA', 'KeyQ', 'Semicolon', 'KeyS', 'KeyL', 'Space'],
          baseWpm: 11,
          screens: [
            {
              title: 'Screen 1: Key D (உ)',
              stageType: 'recognition',
              ta: 'இடது நடுவிரலால் உ (D) அழுத்திப் பழகுங்கள்.',
              text: 'உஉஉ உஉஉ உஉஉ உஉஉ',
            },
            {
              title: 'Screen 2: Syllable து (L+D)',
              stageType: 'recognition',
              ta: 'த உடன் உ சேர்த்து து (L+D) தட்டச்சு செய்யுங்கள்.',
              text: 'துது துது துது துது',
            },
            {
              title: 'Screen 3: Syllables மு, பு',
              stageType: 'recognition',
              ta: 'மு (K+D) மற்றும் பு (J+D) தட்டச்சு செய்யுங்கள்.',
              text: 'முமு புபு முமு புபு',
            },
            {
              title: 'Screen 4: Sound Rhythm',
              stageType: 'repetition',
              ta: 'முத்து, பத்து அசைகளைத் தொடர்ந்து தட்டச்சு செய்யுங்கள்.',
              text: 'முத்து பத்து முத்து பத்து',
            },
            {
              title: 'Screen 5: Core Word: அமுது',
              stageType: 'words',
              ta: 'இனிமையான தமிழ்ச் சொல்லான "அமுது" தட்டச்சு செய்யுங்கள்.',
              text: 'அமுது அமுது அமுது அமுது',
            },
            {
              title: 'Screen 6: Core Word: முத்து',
              stageType: 'words',
              ta: 'அழகிய சொல்லான "முத்து" தட்டச்சு செய்யுங்கள்.',
              text: 'முத்து முத்து முத்து முத்து',
            },
            {
              title: 'Screen 7: Number Word: பத்து',
              stageType: 'words',
              ta: 'எண் சொல்லான "பத்து" தட்டச்சு செய்யுங்கள்.',
              text: 'பத்து பத்து முத்து பத்து',
            },
            {
              title: 'Screen 8: Words Flow',
              stageType: 'words',
              ta: 'முத்து, அமுது, பத்து, உப்பு சொற்களை இணைத்துத் தட்டச்சு செய்யுங்கள்.',
              text: 'முத்து அமுது பத்து உப்பு',
            },
            {
              title: 'Screen 9: Family & Meaning',
              stageType: 'words',
              ta: 'அம்மா, அப்பா, தம்பி, முத்து, அமுது ஆகிய சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'அம்மா அப்பா தம்பி முத்து அமுது பத்து',
            },
            {
              title: 'Screen 10: Speed Challenge',
              stageType: 'challenge',
              ta: 'வேகத் தேர்வு: முத்து, அமுது, பத்து சொற்களை விரைவாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'முத்து அமுது பத்து உப்பு புத்தி முத்து அமுது',
            },
          ],
        }),
      },
      {
        id: 'u1-l5',
        unitId: 'unit-1',
        order: 5,
        titleTamil: 'உள் விரல் நகர்வு: G (எ), H (க), \' (ய) & காந்தி',
        titleEnglish: 'Inner Reach: G (எ), H (க), \' (ய) & Gandhi',
        descriptionTamil: 'சுட்டுவிரல்களை உள்பக்கமாக நகர்த்தி எ (G), க (H), ய (\') பயின்று விடுதலைத் தலைவர் "காந்தி" பெயரைத் தட்டச்சு செய்யுங்கள்.',
        descriptionEnglish: 'Practise inner index-finger reaches for G (எ) and H (க), plus Quote (ய), creating "காந்தி" (Mahatma Gandhi).',
        targetKeyLabels: ['G (எ)', 'H (க)', '\' (ய)', 'காந்தி'],
        previouslyIntroducedKeys: ['KeyA', 'KeyK', 'KeyF', 'KeyQ', 'KeyJ', 'Semicolon', 'KeyS', 'KeyL', 'KeyD', 'Space'],
        newlyIntroducedKeys: ['KeyG', 'KeyH', 'Quote'],
        supportingKeys: [],
        fingerGroups: ['left-index', 'right-index', 'right-pinky', 'thumb'],
        difficulty: 1,
        stages: buildLessonScreens({
          lessonId: 'u1-l5',
          codes: HOME_ROW_ALL,
          baseWpm: 12,
          screens: [
            {
              title: 'Screen 1: Key H (க)',
              stageType: 'recognition',
              ta: 'வலது சுட்டுவிரலை இடதுபுறம் நகர்த்தி க (H) அழுத்துங்கள்.',
              text: 'ககக ககக ககக ககக',
            },
            {
              title: 'Screen 2: Key G (எ)',
              stageType: 'recognition',
              ta: 'இடது சுட்டுவிரலை வலதுபுறம் நகர்த்தி எ (G) அழுத்துங்கள்.',
              text: 'எஎஎ எஎஎ எஎஎ எஎஎ',
            },
            {
              title: 'Screen 3: Key Quote (ய)',
              stageType: 'recognition',
              ta: 'வலது சுண்டுவிரலால் ய (\') அழுத்துங்கள்.',
              text: 'யயய யயய யயய யயய',
            },
            {
              title: 'Screen 4: Syllable கா (H+Q)',
              stageType: 'repetition',
              ta: 'க உடன் ஆ சேர்த்து கா தட்டச்சு செய்யுங்கள்.',
              text: 'காகா காகா காகா காகா',
            },
            {
              title: 'Screen 5: Freedom Fighter: காந்தி',
              stageType: 'words',
              ta: 'விடுதலைப் போராட்ட தலைவர் மகாத்மா "காந்தி" பெயரைத் தட்டச்சு செய்யுங்கள்.',
              text: 'காந்தி காந்தி காந்தி காந்தி',
            },
            {
              title: 'Screen 6: Everyday Words: காகம், பக்கம்',
              stageType: 'words',
              ta: 'காகம் மற்றும் பக்கம் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'காகம் பக்கம் காகம் பக்கம்',
            },
            {
              title: 'Screen 7: Word Practice: கத்தி, பயம்',
              stageType: 'words',
              ta: 'கத்தி மற்றும் பயம் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'கத்தி பயம் கத்தி பயம்',
            },
            {
              title: 'Screen 8: Freedom Fighter & Family',
              stageType: 'words',
              ta: 'காந்தி, அம்மா, அப்பா, தம்பி சொற்களை இணைத்துத் தட்டச்சு செய்யுங்கள்.',
              text: 'காந்தி அம்மா அப்பா தம்பி காந்தி',
            },
            {
              title: 'Screen 9: Sentence Flow',
              stageType: 'words',
              ta: 'எமது, நமது, பக்கம், காந்தி சொற்களைச் சீரான தாளத்தில் தட்டச்சு செய்யுங்கள்.',
              text: 'எமது காந்தி நமது பக்கம் காகம் காந்தி',
            },
            {
              title: 'Screen 10: Speed Challenge',
              stageType: 'challenge',
              ta: 'வேகத் தேர்வு: காந்தி, காகம், பக்கம், கத்தி சொற்களை விரைவாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'காந்தி காகம் பக்கம் கத்தி எமது நமது காந்தி',
            },
          ],
        }),
      },
      {
        id: 'u1-l6',
        unitId: 'unit-1',
        order: 6,
        titleTamil: 'முகப்பு வரிசை முழு மீள்பார்வை',
        titleEnglish: 'Home Row Full Review',
        descriptionTamil: 'அனைத்து முகப்பு வரிசை விசைகளையும் (A–\', Space) இணைத்துத் தடுமாற்றமின்றித் தட்டச்சு செய்யுங்கள்.',
        descriptionEnglish: 'Consolidate all 12 home-row keys with multi-line Tamil words and rhythm drills.',
        targetKeyLabels: ['அ இ உ எ ் க ப ம த ந ய'],
        previouslyIntroducedKeys: HOME_ROW_ALL,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space'],
        fingerGroups: ['left-pinky', 'left-ring', 'left-middle', 'left-index', 'thumb', 'right-index', 'right-middle', 'right-ring', 'right-pinky'],
        difficulty: 1,
        stages: buildFiveRounds({
          lessonId: 'u1-l6',
          codes: HOME_ROW_ALL,
          baseWpm: 14,
          rounds: {
            recognition: {
              ta: 'இடது மற்றும் வலது கை முகப்பு வரிசை எழுத்துக்களை வரிசையாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'அ இ உ எ க ப ம த ந ய அ இ உ எ க ப ம த ந ய அ இ உ எ',
            },
            repetition: {
              ta: 'உயிர்மெய் மற்றும் மெய்யெழுத்துக்களைத் தாளத்துடன் தட்டச்சு செய்யுங்கள்.',
              text: 'கி பி மி தி நி யி கு பு மு து நு யு கெ பெ மெ தெ நெ யெ',
            },
            combinations: {
              ta: 'இரு கை விரல்களும் மாறி மாறி இயங்கும் இணைப்புகளைப் பயிலுங்கள்.',
              text: 'கப் பம் தம் நம் யம் கதி மதி பதி நதி யதி பத்து மத்து கத்து',
            },
            words: {
              ta: 'முகப்பு வரிசைச் சொற்களைப் பல வரிகளில் தொடர்ந்து தட்டச்சு செய்யுங்கள்.',
              text: 'அமுது புத்தி முத்து பத்து நகம் பயம் நயம் கயம் பக்கம் கப்பம் அம்பு நம்பு எமது நமது தமது கத்தி மத்தி',
            },
            challenge: {
              ta: 'முகப்பு வரிசை இறுதித் தேர்வு: 19+ WPM வேகத்தில் பிழையின்றி முடிக்கவும்.',
              text: 'நகம் பயம் நயம் அமுது புத்தி முத்து பத்து அம்பு நம்பு கத்தி பக்கம் கப்பம் எமது நமது தமது நிதி திதி',
            },
          },
        }),
      },
    ],
  },

  // ════════════════════════════════════════════════════════════════
  // SECTION 2: REACHING KEYS (UPPER ROW, LOWER ROW, SHIFT)
  // ════════════════════════════════════════════════════════════════
  {
    id: 'unit-2',
    order: 2,
    titleTamil: 'பிரிவு 2: மேல் மற்றும் கீழ் வரிசை விசைகள்',
    titleEnglish: 'Section 2: Reaching Keys',
    descriptionTamil: 'முகப்பு வரிசையிலிருந்து விரல்களை மேல் வரிசை, கீழ் வரிசை மற்றும் Shift விசைகளுக்கு முறையாக நகர்த்திப் பழகுங்கள்.',
    descriptionEnglish: 'Extend finger reach progressively to the upper row, lower row, punctuation, and Shift Grantha keys.',
    lessons: [
      {
        id: 'u2-l1',
        unitId: 'unit-2',
        order: 1,
        titleTamil: 'மேல் வரிசை 1: Q (ஆ) & P (ண)',
        titleEnglish: 'Upper Row 1: Q (ஆ) & P (ண)',
        descriptionTamil: 'இரு சுண்டுவிரல்களையும் மேல் வரிசைக்கு நகர்த்தி ஆ (Q) மற்றும் ண (P) தட்டச்சு செய்யுங்கள்.',
        descriptionEnglish: 'Reach up with both pinky fingers to Q (ஆ) and P (ண).',
        targetKeyLabels: ['Q (ஆ)', 'P (ண)'],
        previouslyIntroducedKeys: HOME_ROW_ALL,
        newlyIntroducedKeys: ['KeyQ', 'KeyP'],
        supportingKeys: [],
        fingerGroups: ['left-pinky', 'right-pinky'],
        difficulty: 3,
        stages: buildFiveRounds({
          lessonId: 'u2-l1',
          codes: [...HOME_ROW_ALL, 'KeyQ', 'KeyP'],
          baseWpm: 12,
          rounds: {
            recognition: {
              ta: 'சுண்டுவிரல்களால் ஆ (Q) மற்றும் ண (P) விசைகளைத் தட்டச்சு செய்யுங்கள்.',
              text: 'ஆ ஆ ஆ ண ண ண ஆ ண ஆ ண ஆ ஆ ண ண ஆ ண ஆ ண ஆ ஆ ண ண ஆ ண',
            },
            repetition: {
              ta: 'நெடில் ஆ (Q) துணைக்கால் ா மற்றும் ண் (P+F) பயிற்சி செய்யுங்கள்.',
              text: 'கா பா மா தா நா யா கா பா மா தா ண் ண் ணா ணி ணு ணா ணி ணு',
            },
            combinations: {
              ta: 'ஆ, ண உடன் முகப்பு வரிசை எழுத்துக்களை இணைத்துப் பயிலுங்கள்.',
              text: 'ஆம் ஆதி ஆய கண் மண் பண் தண் எண் அணு கண மண குண',
            },
            words: {
              ta: 'ஆ மற்றும் ண உள்ள தமிழ் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'அம்மா அப்பா தாத்தா மாமா பாப்பா காய் தாய் நாய் பணம் மணம் குணம் பாதம் பாகம் தாகம் நாதம்',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: Q (ஆ) மற்றும் P (ண) சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'அம்மா அப்பா தாத்தா மாமா பணம் மணம் குணம் கண் மண் பண் பாகம் தாகம் நாதம் காய் தாய் நாய்',
            },
          },
        }),
      },
      {
        id: 'u2-l2',
        unitId: 'unit-2',
        order: 2,
        titleTamil: 'மேல் வரிசை 2: W (ஈ) & O (ட)',
        titleEnglish: 'Upper Row 2: W (ஈ) & O (ட)',
        descriptionTamil: 'இரு மோதிரவிரல்களையும் மேல் வரிசைக்கு நகர்த்தி ஈ (W) மற்றும் ட (O) தட்டச்சு செய்யுங்கள்.',
        descriptionEnglish: 'Reach up with both ring fingers to W (ஈ) and O (ட).',
        targetKeyLabels: ['W (ஈ)', 'O (ட)'],
        previouslyIntroducedKeys: [...HOME_ROW_ALL, 'KeyQ', 'KeyP'],
        newlyIntroducedKeys: ['KeyW', 'KeyO'],
        supportingKeys: [],
        fingerGroups: ['left-ring', 'right-ring'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u2-l2',
          codes: [...HOME_ROW_ALL, 'KeyQ', 'KeyP', 'KeyW', 'KeyO'],
          baseWpm: 13,
          rounds: {
            recognition: {
              ta: 'மோதிரவிரல்களால் ஈ (W) மற்றும் ட (O) விசைகளைத் தட்டச்சு செய்யுங்கள்.',
              text: 'ஈ ஈ ஈ ட ட ட ஈ ட ஈ ட ஈ ஈ ட ட ஈ ட ஈ ட ஈ ஈ ட ட ஈ ட',
            },
            repetition: {
              ta: 'தீ, நீ, மீ, கீ மற்றும் டா, டி, டு, ட் அசைகளைப் பயிலுங்கள்.',
              text: 'தீ நீ மீ பீ கீ தீ நீ மீ டா டி டு ட் டா டி டு ட்',
            },
            combinations: {
              ta: 'ண்+ட = ண்ட (P+O) தானியங்கிப் புள்ளி இணைப்பையும் பயிலுங்கள்.',
              text: 'ஈய தீய நீதி மீதி படம் மடம் தடம் கடம் அண்ட பண்ட கண்ட தண்ட',
            },
            words: {
              ta: 'ஈ மற்றும் ட உள்ள தமிழ் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'ஆடு மாடு காடு நாடு பாடு பட்டு கட்டு மட்டு தட்டு எட்டு பாடம் படம் மடம் பண்டம் அண்டம் கீதம் தீபம்',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: W (ஈ), O (ட) மற்றும் முந்தைய விசைகளைத் தட்டச்சு செய்யுங்கள்.',
              text: 'ஆடு மாடு காடு நாடு பட்டு கட்டு எட்டு பாடம் பண்டம் அண்டம் நீதி மீதி கீதம் தீபம் ஈயம்',
            },
          },
        }),
      },
      {
        id: 'u2-l3',
        unitId: 'unit-2',
        order: 3,
        titleTamil: 'மேல் வரிசை 3: E (ஊ) & I (ன)',
        titleEnglish: 'Upper Row 3: E (ஊ) & I (ன)',
        descriptionTamil: 'இரு நடுவிரல்களையும் மேல் வரிசைக்கு நகர்த்தி ஊ (E) மற்றும் ன (I) தட்டச்சு செய்யுங்கள்.',
        descriptionEnglish: 'Reach up with both middle fingers to E (ஊ) and I (ன).',
        targetKeyLabels: ['E (ஊ)', 'I (ன)'],
        previouslyIntroducedKeys: [...HOME_ROW_ALL, 'KeyQ', 'KeyP', 'KeyW', 'KeyO'],
        newlyIntroducedKeys: ['KeyE', 'KeyI'],
        supportingKeys: [],
        fingerGroups: ['left-middle', 'right-middle'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u2-l3',
          codes: [...HOME_ROW_ALL, 'KeyQ', 'KeyP', 'KeyW', 'KeyO', 'KeyE', 'KeyI'],
          baseWpm: 14,
          rounds: {
            recognition: {
              ta: 'நடுவிரல்களால் ஊ (E) மற்றும் ன (I) விசைகளைத் தட்டச்சு செய்யுங்கள்.',
              text: 'ஊ ஊ ஊ ன ன ன ஊ ன ஊ ன ஊ ஊ ன ன ஊ ன ஊ ன ஊ ஊ ன ன ஊ ன',
            },
            repetition: {
              ta: 'பூ, கூ, மூ, தூ, நூ மற்றும் னா, னி, னு, ன் அசைகளைப் பயிலுங்கள்.',
              text: 'பூ கூ மூ தூ நூ பூ கூ மூ னா னி னு ன் னா னி னு ன்',
            },
            combinations: {
              ta: 'ஊ, ன இணைப்புகளைத் தட்டச்சு செய்யுங்கள்.',
              text: 'ஊன் ஊது பூமி கூடு மூடு தூது பனி மனி கனி தனி இனி முனி',
            },
            words: {
              ta: 'ஊ மற்றும் ன உள்ள சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'மனம் தனம் கனம் அன்பு இன்பு நான் தான் மான் என் உன் தன் அன்னம் கன்னம் மன்னன் பூமி கூடு தூண்',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: E (ஊ), I (ன) சொற்களை வேகமாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'மனம் அன்பு இன்பு நான் தான் மான் அன்னம் மன்னன் பூமி கூடு மூடு தூது பனி கனி தனி இனி',
            },
          },
        }),
      },
      {
        id: 'u2-l4',
        unitId: 'unit-2',
        order: 4,
        titleTamil: 'மேல் வரிசை 4: R (ஐ), T (ஏ), U (ற), Y (ள)',
        titleEnglish: 'Upper Row 4: R (ஐ), T (ஏ), U (ற), Y (ள)',
        descriptionTamil: 'இரு சுட்டுவிரல்களின் மேல் வரிசை நகர்வுகளான ஐ (R), ஏ (T), ற (U), ள (Y) விசைகளைப் பயிலுங்கள்.',
        descriptionEnglish: 'Practise index-finger upper reaches: R (ஐ), T (ஏ), U (ற), and Y (ள).',
        targetKeyLabels: ['R (ஐ)', 'T (ஏ)', 'U (ற)', 'Y (ள)'],
        previouslyIntroducedKeys: [...HOME_ROW_ALL, 'KeyQ', 'KeyP', 'KeyW', 'KeyO', 'KeyE', 'KeyI'],
        newlyIntroducedKeys: ['KeyR', 'KeyT', 'KeyU', 'KeyY'],
        supportingKeys: [],
        fingerGroups: ['left-index', 'right-index'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u2-l4',
          codes: [...HOME_ROW_ALL, 'KeyQ', 'KeyP', 'KeyW', 'KeyO', 'KeyE', 'KeyI', 'KeyR', 'KeyT', 'KeyU', 'KeyY'],
          baseWpm: 14,
          rounds: {
            recognition: {
              ta: 'சுட்டுவிரல்களால் ஐ (R), ஏ (T), ற (U), ள (Y) தட்டச்சு செய்யுங்கள்.',
              text: 'ஐ ஏ ற ள ஐ ஏ ற ள ஐ ஐ ஏ ஏ ற ற ள ள ஐ ஏ ற ள',
            },
            repetition: {
              ta: 'கை, பை, மை, தே, மே, றா, ளா அசைகளைப் பயிலுங்கள்.',
              text: 'கை பை மை தை தே மே பே கே றா றி று ளா ளி ளு',
            },
            combinations: {
              ta: 'ன்+ற = ன்ற (I+U) தானியங்கிப் புள்ளி மற்றும் ள, ஐ, ஏ இணைப்புகளைப் பயிலுங்கள்.',
              text: 'அன்று இன்று என்று நன்று கன்று ஏன் ஏணி ஏடு அறம் மறம் திறம்',
            },
            words: {
              ta: 'ஐ, ஏ, ற, ள உள்ள தமிழ் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'அறம் திறம் நிறம் இன்று நன்று கன்று பன்றி தாள் நாள் ஆள் கேள் தேள் பள்ளி கள்ளி பூனை யானை',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: R, T, U, Y சொற்களைப் பிழையின்றித் தட்டச்சு செய்யுங்கள்.',
              text: 'அறம் திறம் இன்று நன்று கன்று தாள் நாள் ஆள் கேள் தேள் பள்ளி பூனை யானை ஏணி ஏடு கை பை',
            },
          },
        }),
      },
      {
        id: 'u2-l5',
        unitId: 'unit-2',
        order: 5,
        titleTamil: 'மேல் வரிசை 5: [ (ச), ] (ஞ) & மேல் வரிசை மீள்பார்வை',
        titleEnglish: 'Upper Row 5: [ (ச), ] (ஞ) & Upper Review',
        descriptionTamil: 'வலது சுண்டுவிரல் மேல் வரிசை விசைகளான ச ([), ஞ (]) மற்றும் முழு மேல் வரிசையைப் பயிலுங்கள்.',
        descriptionEnglish: 'Complete the upper row with right-pinky reaches [ (ச) and ] (ஞ), followed by a full upper-row review.',
        targetKeyLabels: ['[ (ச)', '] (ஞ)'],
        previouslyIntroducedKeys: [...HOME_ROW_ALL, 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP'],
        newlyIntroducedKeys: ['BracketLeft', 'BracketRight'],
        supportingKeys: [],
        fingerGroups: ['right-pinky'],
        difficulty: 3,
        stages: buildFiveRounds({
          lessonId: 'u2-l5',
          codes: [...HOME_ROW_ALL, ...UPPER_ROW_ALL],
          baseWpm: 15,
          rounds: {
            recognition: {
              ta: 'வலது சுண்டுவிரலால் ச ([) மற்றும் ஞ (]) விசைகளைத் தட்டச்சு செய்யுங்கள்.',
              text: 'ச ச ச ஞ ஞ ஞ ச ஞ ச ஞ ச ச ஞ ஞ ச ஞ ச ஞ ச ச ஞ ஞ ச ஞ',
            },
            repetition: {
              ta: 'சா சி சு செ சே சை மற்றும் ஞா ஞி ஞ்ச் அசைகளைப் பயிலுங்கள்.',
              text: 'சா சி சு செ சே சை ஞா ஞி ஞு ச் ஞ் சா சி சு சை',
            },
            combinations: {
              ta: 'ஞ்+ச = ஞ்ச (]+ [) தானியங்கிப் புள்ளி இணைப்பைப் பயிலுங்கள்.',
              text: 'மஞ்சம் பஞ்சம் தஞ்சம் நெஞ்சம் கஞ்சி பஞ்சு இசை பசை ஆசை காசு',
            },
            words: {
              ta: 'மேல் வரிசை அனைத்து எழுத்துக்களையும் கொண்டு சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'சட்டம் சந்தை அச்சம் பச்சை ஆசை பூசை இசை மஞ்சம் பஞ்சம் நெஞ்சு கஞ்சி மஞ்சள் அம்மா அப்பா தம்பி',
            },
            challenge: {
              ta: 'மேல் வரிசை முழுத் தேர்வு: பிழையின்றி வேகமாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'சட்டம் அச்சம் பச்சை ஆசை இசை மஞ்சம் பஞ்சம் நெஞ்சு கஞ்சி ஆடு மாடு அன்பு இன்று நாள் தேள் பூனை',
            },
          },
        }),
      },
      {
        id: 'u2-l6',
        unitId: 'unit-2',
        order: 6,
        titleTamil: 'கீழ் வரிசை 1: V (வ), B (ங), N (ல), M (ர)',
        titleEnglish: 'Lower Row 1: V (வ), B (ங), N (ல), M (ர)',
        descriptionTamil: 'இரு சுட்டுவிரல்களையும் கீழ் வரிசைக்கு நகர்த்தி வ (V), ங (B), ல (N), ர (M) தட்டச்சு செய்யுங்கள்.',
        descriptionEnglish: 'Practise lower-row index-finger reaches for V (வ), B (ங), N (ல), and M (ர).',
        targetKeyLabels: ['V (வ)', 'B (ங)', 'N (ல)', 'M (ர)'],
        previouslyIntroducedKeys: [...HOME_ROW_ALL, ...UPPER_ROW_ALL],
        newlyIntroducedKeys: ['KeyV', 'KeyB', 'KeyN', 'KeyM'],
        supportingKeys: [],
        fingerGroups: ['left-index', 'right-index'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u2-l6',
          codes: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, 'KeyV', 'KeyB', 'KeyN', 'KeyM'],
          baseWpm: 15,
          rounds: {
            recognition: {
              ta: 'சுட்டுவிரல்களால் வ (V), ங (B), ல (N), ர (M) தட்டச்சு செய்யுங்கள்.',
              text: 'வ ங ல ர வ ங ல ர வ வ ங ங ல ல ர ர வ ங ல ர',
            },
            repetition: {
              ta: 'வா வி வு ங்+க=ங்க லா லி ரா ரி அசைகளைப் பயிலுங்கள்.',
              text: 'வா வி வு ங்க ங்கி லா லி லு ரா ரி ரு வா லா ரா ங்க',
            },
            combinations: {
              ta: 'ங்+க = ங்க (B+H) மற்றும் வ, ல, ர இணைப்புகளைப் பயிலுங்கள்.',
              text: 'அங்கம் தங்கம் சங்கம் சிங்கம் வரம் மரம் தரம் நலம் பலம் வலம்',
            },
            words: {
              ta: 'வ, ங, ல, ர உள்ள சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'வணக்கம் மரம் கரம் தரம் நலம் பலம் வலம் கலை மலை தலை நிலா வால் பால் கால் சிங்கம் தங்கம்',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: V, B, N, M சொற்களை வேகமாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'வணக்கம் மரம் நலம் பலம் கலை மலை தலை நிலா பால் கால் சிங்கம் தங்கம் சங்கம் வரவு நிலம்',
            },
          },
        }),
      },
      {
        id: 'u2-l7',
        unitId: 'unit-2',
        order: 7,
        titleTamil: 'கீழ் வரிசை 2: Z (ஔ), X (ஓ), C (ஒ), / (ழ)',
        titleEnglish: 'Lower Row 2: Z (ஔ), X (ஓ), C (ஒ), / (ழ)',
        descriptionTamil: 'இடது கை கீழ் வரிசை உயிர்கள் ஒ (C), ஓ (X), ஔ (Z) மற்றும் வலது சுண்டுவிரல் ழ (/) ஆகியவற்றைப் பயிலுங்கள்.',
        descriptionEnglish: 'Complete the lower row with C (ஒ), X (ஓ), Z (ஔ), and right pinky / (ழ).',
        targetKeyLabels: ['C (ஒ)', 'X (ஓ)', 'Z (ஔ)', '/ (ழ)'],
        previouslyIntroducedKeys: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, 'KeyV', 'KeyB', 'KeyN', 'KeyM'],
        newlyIntroducedKeys: ['KeyC', 'KeyX', 'KeyZ', 'Slash'],
        supportingKeys: [],
        fingerGroups: ['left-middle', 'left-ring', 'left-pinky', 'right-pinky'],
        difficulty: 3,
        stages: buildFiveRounds({
          lessonId: 'u2-l7',
          codes: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'KeyC', 'KeyX', 'KeyZ', 'Slash'],
          baseWpm: 15,
          rounds: {
            recognition: {
              ta: 'ஒ (C), ஓ (X), ஔ (Z), ழ (/) விசைகளைத் தட்டச்சு செய்யுங்கள்.',
              text: 'ஒ ஓ ஔ ழ ஒ ஓ ஔ ழ ஒ ஒ ஓ ஓ ஔ ஔ ழ ழ ஒ ஓ ஔ ழ',
            },
            repetition: {
              ta: 'கொ கோ கௌ பொ போ பௌ ழா ழி ழு ழ் அசைகளைப் பயிலுங்கள்.',
              text: 'கொ கோ கௌ பொ போ பௌ ழா ழி ழு ழ் மொழி வழி குழல்',
            },
            combinations: {
              ta: 'ஒ, ஓ, ஔ, ழ உள்ள இரு-மூன்று எழுத்து இணைப்புகளைப் பயிலுங்கள்.',
              text: 'ஒரு ஓடு ஒளி ஓம் ஓலை கொடு தொடு பொன் சொல் கொள் மௌனம்',
            },
            words: {
              ta: 'தமிழ், பழம், மழை, அழகு போன்ற கீழ் வரிசைச் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'தமிழ் பழம் குழல் வழி மொழி அழகு பழகு விழி மழை உழவு ஓடம் ஓலை சொல் பொன் மௌனம் ஒன்று',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: முழு கீழ் வரிசைச் சொற்களையும் பிழையின்றித் தட்டச்சு செய்யுங்கள்.',
              text: 'தமிழ் பழம் மொழி அழகு மழை உழவு ஓடம் ஓலை சொல் பொன் ஒன்று மௌனம் கொடு தொடு வாழ்க',
            },
          },
        }),
      },
      {
        id: 'u2-l8',
        unitId: 'unit-2',
        order: 8,
        titleTamil: 'நிறுத்தற்குறி & Shift கிரந்த எழுத்துக்கள்',
        titleEnglish: 'Punctuation & Shift Grantha Keys',
        descriptionTamil: 'கமா (,), முற்றுப்புள்ளி (.) மற்றும் Shift + Q/W/E/R/T/Y/F (ஸ ஷ ஜ ஹ க்ஷ ஸ்ரீ ஃ) ஆகியவற்றைப் பயிலுங்கள்.',
        descriptionEnglish: 'Learn Comma (,), Period (.), and opposite-hand Shift combinations for Grantha letters and Aytham (ஃ).',
        targetKeyLabels: [',', '.', 'ஸ', 'ஷ', 'ஜ', 'ஹ', 'க்ஷ', 'ஸ்ரீ', 'ஃ'],
        previouslyIntroducedKeys: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'KeyC', 'KeyX', 'KeyZ', 'Slash'],
        newlyIntroducedKeys: ['Comma', 'Period'],
        supportingKeys: ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyF'],
        fingerGroups: ['right-middle', 'right-ring', 'left-pinky', 'right-pinky'],
        difficulty: 4,
        stages: buildFiveRounds({
          lessonId: 'u2-l8',
          codes: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, ...LOWER_ROW_ALL],
          baseWpm: 15,
          rounds: {
            recognition: {
              ta: 'Shift விசையைப் பிடித்து ஸ, ஷ, ஜ, ஹ, க்ஷ, ஸ்ரீ, ஃ தட்டச்சு செய்யுங்கள்.',
              text: 'ஸ ஷ ஜ ஹ க்ஷ ஸ்ரீ ஃ ஸ ஷ ஜ ஹ க்ஷ ஸ்ரீ ஃ',
            },
            repetition: {
              ta: 'கமா (,) மற்றும் முற்றுப்புள்ளி (.) உடன் கிரந்த எழுத்துக்களைப் பயிலுங்கள்.',
              text: 'ஸ ஷ ஜ ஹ, க்ஷ ஸ்ரீ ஃ. ஸ ஜ ஹ, க்ஷ ஸ்ரீ ஃ.',
            },
            combinations: {
              ta: 'அஃது, எஃகு, ஜலம், ஹரி, விஷம் இணைப்புகளைப் பயிலுங்கள்.',
              text: 'அஃது, எஃகு, ஜலம், ஹரி, விஷம், ஜயம், ஸ்ரீ.',
            },
            words: {
              ta: 'கிரந்த எழுத்துக்கள் மற்றும் நிறுத்தற்குறிகளுடன் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'விஷம், ஜலம், ஜயம், ஹரி, ஜனவரி, விசேஷம், ஸ்ரீநகர், அஃது, எஃகு.',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: நிறுத்தற்குறி மற்றும் Shift எழுத்துக்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'ஹரி, ஜயம், ஜலம், விஷம், ஜனவரி, விசேஷம், ஸ்ரீநகர், அஃது, எஃகு, தமிழ் வாழ்க.',
            },
          },
        }),
      },
    ],
  },

  // ════════════════════════════════════════════════════════════════
  // SECTION 3: TAMIL CHARACTER FORMATION
  // ════════════════════════════════════════════════════════════════
  {
    id: 'unit-3',
    order: 3,
    titleTamil: 'பிரிவு 3: தமிழ் எழுத்து உருவாக்கம்',
    titleEnglish: 'Section 3: Tamil Character Formation',
    descriptionTamil: 'உயிர், மெய், உயிர்மெய், குறில்-நெடில், புள்ளி, இரட்டிப்பு மற்றும் மெல்லின-வல்லின இணைப்புகளை முழுமையாகப் பயிலுங்கள்.',
    descriptionEnglish: 'Master Tamil script formation: all 12 vowels, 18 consonants, Uyirmei matras, pulli, doubling, and nasal-stop pairs.',
    lessons: [
      {
        id: 'u3-l1',
        unitId: 'unit-3',
        order: 1,
        titleTamil: 'உயிரெழுத்துக்கள் (12 Vowels)',
        titleEnglish: 'All 12 Tamil Vowels',
        descriptionTamil: 'குறில் மற்றும் நெடில் உயிரெழுத்துக்கள் அ முதல் ஔ வரை அனைத்தையும் பயிலுங்கள்.',
        descriptionEnglish: 'Practise all 12 independent Tamil vowels (அ–ஔ) across home, upper, and lower rows.',
        targetKeyLabels: ['அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ'],
        previouslyIntroducedKeys: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, ...LOWER_ROW_ALL],
        newlyIntroducedKeys: [],
        supportingKeys: ['Space'],
        fingerGroups: ['left-pinky', 'left-ring', 'left-middle', 'left-index', 'thumb'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u3-l1',
          codes: ['KeyA', 'KeyQ', 'KeyS', 'KeyW', 'KeyD', 'KeyE', 'KeyG', 'KeyT', 'KeyR', 'KeyC', 'KeyX', 'KeyZ', 'Space'],
          baseWpm: 16,
          rounds: {
            recognition: {
              ta: '12 உயிரெழுத்துக்களையும் வரிசையாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ',
            },
            repetition: {
              ta: 'குறில் - நெடில் இணைகளாக உயிரெழுத்துக்களைப் பயிலுங்கள்.',
              text: 'அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ',
            },
            combinations: {
              ta: 'உயிரெழுத்துக்களில் தொடங்கும் எளிய சொற்களைப் பயிலுங்கள்.',
              text: 'அம்மா ஆடு இலை ஈ எலி ஏணி ஐந்து ஒன்று ஓடம் ஔவை',
            },
            words: {
              ta: 'உயிரெழுத்துச் சொற்களைத் தொடர்ந்து தட்டச்சு செய்யுங்கள்.',
              text: 'அன்பு ஆசை இனிமை ஈகை உலகம் ஊர் எளிமை ஏற்றம் ஐயம் ஒளி ஓசை ஔடதம்',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: 12 உயிர் எழுத்துக்கள் மற்றும் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ அம்மா ஆடு இலை உலகம் ஊர் எலி ஏணி ஒன்று ஓடம் ஔவை',
            },
          },
        }),
      },
      {
        id: 'u3-l2',
        unitId: 'unit-3',
        order: 2,
        titleTamil: 'மெய்யெழுத்துக்கள் (18 Consonants)',
        titleEnglish: 'All 18 Tamil Consonants',
        descriptionTamil: 'வல்லினம் (க ச ட த ப ற), மெல்லினம் (ங ஞ ண ந ம ன), இடையினம் (ய ர ல வ ழ ள) ஆகியவற்றைப் பயிலுங்கள்.',
        descriptionEnglish: 'Practise all 18 consonants grouped by Vallinam, Mellinam, and Idaiyinam with Pulli (F).',
        targetKeyLabels: ['க ச ட த ப ற', 'ங ஞ ண ந ம ன', 'ய ர ல வ ழ ள'],
        previouslyIntroducedKeys: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, ...LOWER_ROW_ALL],
        newlyIntroducedKeys: [],
        supportingKeys: ['KeyF', 'Space'],
        fingerGroups: ['right-index', 'right-middle', 'right-ring', 'right-pinky', 'left-index', 'thumb'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u3-l2',
          codes: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, ...LOWER_ROW_ALL],
          baseWpm: 16,
          rounds: {
            recognition: {
              ta: 'வல்லின, மெல்லின, இடையின மெய்களை வரிசையாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'க ச ட த ப ற ங ஞ ண ந ம ன ய ர ல வ ழ ள',
            },
            repetition: {
              ta: 'அனைத்து 18 மெய்களுக்கும் F விசையால் புள்ளி இட்டுப் பயிலுங்கள்.',
              text: 'க் ச் ட் த் ப் ற் ங் ஞ் ண் ந் ம் ன் ய் ர் ல் வ் ழ் ள்',
            },
            combinations: {
              ta: 'வல்லினம், மெல்லினம், இடையினம் எனப் பிரித்துத் தட்டச்சு செய்யுங்கள்.',
              text: 'கசடதபற ஙஞணநமன யரலவழள க் ச் ட் த் ப் ற் ங் ஞ் ண் ந் ம் ன்',
            },
            words: {
              ta: 'மெய்யெழுத்துக்கள் நிறைந்த சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'கல் பல் நல் வில் செல் மண் கண் பண் பொன் அன்பர் தம்பி தமிழ் வாழ்க',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: 18 மெய்களையும் சொற்களையும் பிழையின்றித் தட்டச்சு செய்யுங்கள்.',
              text: 'க் ங் ச் ஞ் ட் ண் த் ந் ப் ம் ய் ர் ல் வ் ழ் ள் ற் ன் கல் மண் பொன் தமிழ் வாழ்க',
            },
          },
        }),
      },
      {
        id: 'u3-l3',
        unitId: 'unit-3',
        order: 3,
        titleTamil: 'உயிர்மெய் இணைப்பு (Consonant-Vowel)',
        titleEnglish: 'Consonant-Vowel (Uyirmei)',
        descriptionTamil: 'மெய் + உயிர் (க+ஆ=கா, த+இ=தி, ம+ஊ=மூ) என இரு விசைகளில் உயிர்மெய் உருவாக்குவதைப் பயிலுங்கள்.',
        descriptionEnglish: 'Master two-keystroke Uyirmei composition: consonant followed by vowel key.',
        targetKeyLabels: ['க கா கி கீ கு கூ கெ கே கை கொ கோ கௌ'],
        previouslyIntroducedKeys: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, ...LOWER_ROW_ALL],
        newlyIntroducedKeys: [],
        supportingKeys: ['Space'],
        fingerGroups: ['left-pinky', 'left-ring', 'left-middle', 'left-index', 'right-index', 'right-middle', 'right-ring', 'thumb'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u3-l3',
          codes: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, ...LOWER_ROW_ALL],
          baseWpm: 16,
          rounds: {
            recognition: {
              ta: 'க வரிசை உயிர்மெய் எழுத்துக்களை வரிசையாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'க கா கி கீ கு கூ கெ கே கை கொ கோ கௌ',
            },
            repetition: {
              ta: 'த மற்றும் ப வரிசை உயிர்மெய் எழுத்துக்களைப் பயிலுங்கள்.',
              text: 'த தா தி தீ து தூ தெ தே தை தொ தோ தௌ ப பா பி பீ பு பூ',
            },
            combinations: {
              ta: 'ம மற்றும் வ வரிசை உயிர்மெய் எழுத்துக்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'ம மா மி மீ மு மூ மெ மே மை மொ மோ மௌ வ வா வி வீ வு வூ',
            },
            words: {
              ta: 'உயிர்மெய் எழுத்துக்கள் கொண்ட சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'காலை மாலை வேலை சோலை பூனை யானை கீரை கோழி தோழி மௌனம் தென்றல் மேகம்',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: உயிர்மெய் வரிசைகளையும் சொற்களையும் தட்டச்சு செய்யுங்கள்.',
              text: 'க கா கி கீ கு கூ கெ கே கை கொ கோ கௌ காலை மாலை சோலை பூனை கோழி மௌனம் மேகம்',
            },
          },
        }),
      },
      {
        id: 'u3-l4',
        unitId: 'unit-3',
        order: 4,
        titleTamil: 'குறில் & நெடில் வேறுபாடு (Short & Long)',
        titleEnglish: 'Short & Long Vowels',
        descriptionTamil: 'குறில் மற்றும் நெடில் எழுத்துக்களின் துல்லியமான விசை வேறுபாட்டைச் சொற்கள் மூலம் பயிலுங்கள்.',
        descriptionEnglish: 'Build accuracy distinguishing short (குறில்) and long (நெடில்) vowel pairs in Tamil words.',
        targetKeyLabels: ['அ/ஆ', 'இ/ஈ', 'உ/ஊ', 'எ/ஏ', 'ஒ/ஓ'],
        previouslyIntroducedKeys: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, ...LOWER_ROW_ALL],
        newlyIntroducedKeys: [],
        supportingKeys: ['Space'],
        fingerGroups: ['left-pinky', 'left-ring', 'left-middle', 'left-index', 'thumb'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u3-l4',
          codes: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, ...LOWER_ROW_ALL],
          baseWpm: 16,
          rounds: {
            recognition: {
              ta: 'குறில் - நெடில் இணைகளைத் தட்டச்சு செய்யுங்கள்.',
              text: 'க கா கி கீ கு கூ கெ கே கொ கோ ப பா பி பீ பு பூ பெ பே பொ போ',
            },
            repetition: {
              ta: 'பல்-பால், கல்-கால், விதி-வீதி இணைகளைப் பயிலுங்கள்.',
              text: 'பல் பால் கல் கால் விதி வீதி மன் மான் குடம் கூடம்',
            },
            combinations: {
              ta: 'எடு-ஏடு, கொடு-கோடு, தொடு-தோடு, மலை-மாலை இணைகளைத் தட்டச்சு செய்யுங்கள்.',
              text: 'எடு ஏடு கொடு கோடு தொடு தோடு மலை மாலை படு பாடு நடு நாடு',
            },
            words: {
              ta: 'குறில் நெடில் பொருள் வேறுபடும் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'பல் பால் கல் கால் வில் வீடு குளம் கூடு எலி ஏணி கொடி கோழி மனம் மானம்',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: குறில்-நெடில் இணைகளை வேகமாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'பல் பால் கல் கால் விதி வீதி குடம் கூடம் எடு ஏடு கொடு கோடு மலை மாலை மனம் மானம்',
            },
          },
        }),
      },
      {
        id: 'u3-l5',
        unitId: 'unit-3',
        order: 5,
        titleTamil: 'புள்ளி & மெய் இரட்டிப்பு (Pulli & Doubling)',
        titleEnglish: 'Pulli & Consonant Doubling',
        descriptionTamil: 'சொல்லின் இறுதியில் F (்) இடவும், இரட்டை மெய்களை (க்க, ப்ப, த்த) F இன்றித் தானியங்கிப் புள்ளியுடன் தட்டச்சு செய்யவும் பயிலுங்கள்.',
        descriptionEnglish: 'Practise explicit Pulli (F) at word endings and Tamil99 Rule 4 automatic doubling (e.g. க+க = க்க).',
        targetKeyLabels: ['F (்)', 'க்க', 'ப்ப', 'த்த', 'ச்ச', 'ட்ட', 'ற்ற'],
        previouslyIntroducedKeys: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, ...LOWER_ROW_ALL],
        newlyIntroducedKeys: [],
        supportingKeys: ['KeyF', 'Space'],
        fingerGroups: ['left-index', 'right-index', 'right-middle', 'right-ring', 'right-pinky'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u3-l5',
          codes: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, ...LOWER_ROW_ALL],
          baseWpm: 17,
          rounds: {
            recognition: {
              ta: 'ஒரே மெய் விசையை இருமுறை அழுத்தி இரட்டை மெய் உருவாக்குங்கள்.',
              text: 'க்க ப்ப த்த ச்ச ட்ட ற்ற ம்ம ன்ன ல்ல ள்ள',
            },
            repetition: {
              ta: 'அக்கா, அப்பா, அம்மா, அண்ணன் என இரட்டை மெய்களைப் பயிலுங்கள்.',
              text: 'அக்கா அப்பா அம்மா அத்தை அண்ணன் தம்பி கப்பல் பட்டம்',
            },
            combinations: {
              ta: 'சொல் இறுதி மெய்களுக்கு F விசையால் புள்ளி இட்டுப் பயிலுங்கள்.',
              text: 'பல் கல் மண் பொன் தமிழ் கண் பள்ளி வெள்ளி புள்ளி கத்தி',
            },
            words: {
              ta: 'புள்ளி மற்றும் இரட்டை மெய் உள்ள சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'வணக்கம் நன்றி பக்கம் சட்டம் பட்டம் வெற்றி முத்து புத்தி கப்பல் அண்ணன் தங்கை',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: இரட்டை மெய் மற்றும் புள்ளிச் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'அம்மா அப்பா அக்கா அண்ணன் வணக்கம் வெற்றி பக்கம் சட்டம் முத்து கப்பல் தமிழ் நன்றி',
            },
          },
        }),
      },
      {
        id: 'u3-l6',
        unitId: 'unit-3',
        order: 6,
        titleTamil: 'மெல்லின-வல்லின இணைகள் (Rule 5 Pairs)',
        titleEnglish: 'Mellinam-Vallinam Pairs',
        descriptionTamil: 'தமிழ்99 விதி 5: ங்க, ஞ்ச, ண்ட, ந்த, ம்ப, ன்ற இணைகளை F அழுத்தாமல் நேரடியாகத் தட்டச்சு செய்யப் பயிலுங்கள்.',
        descriptionEnglish: 'Master Tamil99 Rule 5 automatic pulli pairs: ங்க, ஞ்ச, ண்ட, ந்த, ம்ப, ன்ற.',
        targetKeyLabels: ['ங்க', 'ஞ்ச', 'ண்ட', 'ந்த', 'ம்ப', 'ன்ற'],
        previouslyIntroducedKeys: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, ...LOWER_ROW_ALL],
        newlyIntroducedKeys: [],
        supportingKeys: ['Space'],
        fingerGroups: ['left-index', 'right-index', 'right-middle', 'right-ring', 'right-pinky'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u3-l6',
          codes: [...HOME_ROW_ALL, ...UPPER_ROW_ALL, ...LOWER_ROW_ALL],
          baseWpm: 17,
          rounds: {
            recognition: {
              ta: '6 மெல்லின-வல்லின இணைகளையும் நேரடியாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'ங்க ஞ்ச ண்ட ந்த ம்ப ன்ற ங்க ஞ்ச ண்ட ந்த ம்ப ன்ற',
            },
            repetition: {
              ta: 'அங்கம் மஞ்சம் பண்டம் பந்தம் அம்பு கன்று எனப் பயிலுங்கள்.',
              text: 'அங்கம் மஞ்சம் பண்டம் பந்தம் அம்பு கன்று அங்கம் மஞ்சம்',
            },
            combinations: {
              ta: 'இணை எழுத்துக்களுடன் உயிர் சேர்த்து (ங்கி, ந்தி, ம்பா, ன்று) பயிலுங்கள்.',
              text: 'தங்கை பஞ்சு வண்டி பந்தி தம்பி இன்று நன்று சிங்கம் தங்கம்',
            },
            words: {
              ta: 'மெல்லின-வல்லின இணைச் சொற்களைத் தொடர்ந்து தட்டச்சு செய்யுங்கள்.',
              text: 'அங்கம் சிங்கம் தங்கம் மஞ்சம் நெஞ்சம் வண்டி பண்டம் பந்தம் தந்தை தம்பி கும்பம் கன்று இன்று நன்றி',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: 6 இணைகளையும் வேகமாகவும் துல்லியமாகவும் தட்டச்சு செய்யுங்கள்.',
              text: 'தங்கம் சிங்கம் தங்கை நெஞ்சம் பஞ்சு வண்டி பண்டம் தந்தை தம்பி அம்பு இன்று நன்று கன்று',
            },
          },
        }),
      },
    ],
  },

  // ════════════════════════════════════════════════════════════════
  // SECTION 4: WORD BUILDING
  // ════════════════════════════════════════════════════════════════
  {
    id: 'unit-4',
    order: 4,
    titleTamil: 'பிரிவு 4: சொல் உருவாக்கம் (Word Building)',
    titleEnglish: 'Section 4: Word Building',
    descriptionTamil: 'எளிய இரு-எழுத்துச் சொற்கள் முதல் அன்றாடத் தமிழ் சொற்கள் மற்றும் கூட்டுச் சொற்கள் வரை தட்டச்சு செய்யப் பயிலுங்கள்.',
    descriptionEnglish: 'Build speed and fluency with meaningful Tamil words from short 2-letter words to common everyday and compound vocabulary.',
    lessons: [
      {
        id: 'u4-l1',
        unitId: 'unit-4',
        order: 1,
        titleTamil: 'சிறு சொற்கள் (Short Words)',
        titleEnglish: 'Short Tamil Words',
        descriptionTamil: 'இரு மற்றும் மூன்று எழுத்துக்களில் அமையும் எளிய தமிழ் சொற்களைப் பயிலுங்கள்.',
        descriptionEnglish: 'Practise crisp 2- and 3-character Tamil words for rhythm and accuracy.',
        targetKeyLabels: ['கல்', 'மண்', 'பூ', 'தீ', 'நீர்', 'வாய்', 'கை'],
        previouslyIntroducedKeys: ALL_BASE_KEYS,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space'],
        fingerGroups: ['left-index', 'right-index', 'left-middle', 'right-middle', 'thumb'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u4-l1',
          codes: ALL_BASE_KEYS,
          baseWpm: 18,
          rounds: {
            recognition: {
              ta: 'ஓரெழுத்து மற்றும் ஈரெழுத்துச் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'தீ பூ ஈ வா போ கை மை தை பை கல் பல் மண் கண் பொன்',
            },
            repetition: {
              ta: 'மூவெழுத்துச் சொற்களைத் தாளத்துடன் தட்டச்சு செய்யுங்கள்.',
              text: 'மரம் நலம் பலம் நிலா மலை கலை வால் பால் கால் நீர் ஊர் தேர்',
            },
            combinations: {
              ta: 'இயற்கை மற்றும் உடல் உறுப்புச் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'கண் காது மூக்கு வாய் கை கால் தலை மழை வெயில் காற்று வானம் நிலம்',
            },
            words: {
              ta: 'சிறு சொற்களின் தொகுப்பைப் பிழையின்றித் தட்டச்சு செய்யுங்கள்.',
              text: 'அன்பு பண்பு கல்வி செல்வம் வீரம் ஈகை உண்மை நன்மை இன்பம் அறம் மறம் திறம் ஒளி வழி',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: சிறு தமிழ் சொற்களை வேகமாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'கல் மண் பொன் நீர் பூ மரம் மலை நிலா வானம் காற்று அன்பு பண்பு கல்வி உண்மை நன்மை ஒளி',
            },
          },
        }),
      },
      {
        id: 'u4-l2',
        unitId: 'unit-4',
        order: 2,
        titleTamil: 'அன்றாடப் பொதுச் சொற்கள் (Common Words)',
        titleEnglish: 'Common Everyday Vocabulary',
        descriptionTamil: 'தினசரி வாழ்வில் அதிகம் பயன்படுத்தப்படும் தமிழ் சொற்களை வேகமாகத் தட்டச்சு செய்யப் பயிலுங்கள்.',
        descriptionEnglish: 'Build muscle memory on high-frequency everyday Tamil nouns, verbs, and adjectives.',
        targetKeyLabels: ['வணக்கம்', 'நன்றி', 'காலை', 'பள்ளி', 'வீடு'],
        previouslyIntroducedKeys: ALL_BASE_KEYS,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space'],
        fingerGroups: ['left-index', 'right-index', 'left-ring', 'right-ring', 'thumb'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u4-l2',
          codes: ALL_BASE_KEYS,
          baseWpm: 19,
          rounds: {
            recognition: {
              ta: 'வாழ்த்து மற்றும் மரியாதைச் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'வணக்கம் நன்றி நலம் வாழ்க வருக மகிழ்ச்சி அன்பு துணை',
            },
            repetition: {
              ta: 'நேரம் மற்றும் இடப் பெயர்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'காலை மதியம் மாலை இரவு இன்று நேற்று நாளை வீடு பள்ளி ஊர் நகரம்',
            },
            combinations: {
              ta: 'உறவுகள் மற்றும் உணவுச் சொற்களைப் பயிலுங்கள்.',
              text: 'அம்மா அப்பா அக்கா அண்ணன் தம்பி தங்கை தாத்தா பாட்டி சோறு பால் பழம் நீர்',
            },
            words: {
              ta: 'பொதுவான தமிழ் வினைச்சொற்களையும் பெயர்ச்சொற்களையும் தட்டச்சு செய்யுங்கள்.',
              text: 'படிக்க எழுத பேச கேட்க நடக்க ஓட பாட ஆட சிரிக்க நினைக்க உதவ கற்க வெல்ல',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: அன்றாடச் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'வணக்கம் நன்றி காலை மாலை இன்று நாளை வீடு பள்ளி அம்மா அப்பா தம்பி பழம் படிக்க எழுத மகிழ்ச்சி',
            },
          },
        }),
      },
      {
        id: 'u4-l3',
        unitId: 'unit-4',
        order: 3,
        titleTamil: 'நீண்ட மற்றும் கூட்டுச் சொற்கள் (Longer Words)',
        titleEnglish: 'Compound & Longer Words',
        descriptionTamil: 'பல அசைகள் கொண்ட நீண்ட தமிழ் சொற்களையும் கூட்டுச் சொற்களையும் தட்டச்சு செய்யப் பயிலுங்கள்.',
        descriptionEnglish: 'Practise multi-syllable and compound Tamil words requiring smooth finger transitions.',
        targetKeyLabels: ['தமிழ்நாடு', 'பல்கலைக்கழகம்', 'திருவள்ளுவர்'],
        previouslyIntroducedKeys: ALL_BASE_KEYS,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space'],
        fingerGroups: ['left-pinky', 'left-index', 'right-index', 'right-pinky', 'thumb'],
        difficulty: 3,
        stages: buildFiveRounds({
          lessonId: 'u4-l3',
          codes: ALL_BASE_KEYS,
          baseWpm: 20,
          rounds: {
            recognition: {
              ta: 'நான்கு முதல் ஆறு எழுத்துச் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'செந்தமிழ் திருக்குறள் தமிழ்நாடு பொங்கல் தீபாவளி கணிப்பொறி',
            },
            repetition: {
              ta: 'கல்வி மற்றும் தொழில்நுட்பச் சொற்களைப் பயிலுங்கள்.',
              text: 'விசைப்பலகை தட்டச்சு மின்னஞ்சல் இணையதளம் பல்கலைக்கழகம் நூலகம்',
            },
            combinations: {
              ta: 'இலக்கியம் மற்றும் பண்பாட்டுச் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'திருவள்ளுவர் பாரதியார் இலக்கியம் பண்பாடு நாகரிகம் தன்னம்பிக்கை',
            },
            words: {
              ta: 'நீண்ட கூட்டுச் சொற்களைத் தடுமாற்றமின்றித் தட்டச்சு செய்யுங்கள்.',
              text: 'தாய்மொழி செம்மொழி அறிவியல் இயற்கை சுற்றுச்சூழல் ஒற்றுமை பெருமை உயர்வு',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: நீண்ட தமிழ் சொற்களை வேகமாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'தமிழ்நாடு திருக்குறள் விசைப்பலகை தட்டச்சு இணையதளம் திருவள்ளுவர் தன்னம்பிக்கை தாய்மொழி அறிவியல்',
            },
          },
        }),
      },
      {
        id: 'u4-l4',
        unitId: 'unit-4',
        order: 4,
        titleTamil: 'சொல் வளம் & கிரந்தச் சொற்கள்',
        titleEnglish: 'Vocabulary & Grantha Words',
        descriptionTamil: 'தமிழ் மற்றும் கிரந்த எழுத்துக்கள் கலந்த நவீனப் பயன்பாட்டுச் சொற்களைப் பயிலுங்கள்.',
        descriptionEnglish: 'Combine Tamil99 base keys with Shift Grantha characters in modern vocabulary.',
        targetKeyLabels: ['விஞ்ஞானம்', 'சரித்திரம்', 'புத்தகம்'],
        previouslyIntroducedKeys: ALL_BASE_KEYS,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space'],
        fingerGroups: ['left-pinky', 'right-pinky', 'left-index', 'right-index'],
        difficulty: 4,
        stages: buildFiveRounds({
          lessonId: 'u4-l4',
          codes: ALL_BASE_KEYS,
          baseWpm: 20,
          rounds: {
            recognition: {
              ta: 'Shift கிரந்த எழுத்துக்கள் கொண்ட சொற்களை அடையாளம் கண்டு தட்டச்சு செய்யுங்கள்.',
              text: 'ஜனவரி ஜலம் ஹரி ஸ்ரீநகர் விசேஷம் நமஸ்காரம்',
            },
            repetition: {
              ta: 'புத்தகம், சரித்திரம், விஞ்ஞானம் போன்ற சொற்களைப் பயிலுங்கள்.',
              text: 'புத்தகம் சரித்திரம் விஞ்ஞானம் சிந்தனை திட்டம் முயற்சி',
            },
            combinations: {
              ta: 'நவீனத் தமிழ் மற்றும் அறிவியல் சொற்களைப் பயிலுங்கள்.',
              text: 'பயிற்சி தேர்வு வெற்றி வேகம் துல்லியம் சாதனை',
            },
            words: {
              ta: 'பல்துறை தமிழ் சொற்களைத் தொடர்ந்து தட்டச்சு செய்யுங்கள்.',
              text: 'விஞ்ஞானம் கணிதம் வரலாறு பூகோளம் இலக்கணம் கவிதை கட்டுரை நாடகம் இசை ஓவியம்',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: சொல் வளத் தொகுப்பை வேகமாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'புத்தகம் விஞ்ஞானம் சரித்திரம் விசேஷம் பயிற்சி வெற்றி துல்லியம் கணிதம் வரலாறு இலக்கணம்',
            },
          },
        }),
      },
    ],
  },

  // ════════════════════════════════════════════════════════════════
  // SECTION 5: SENTENCE PRACTICE
  // ════════════════════════════════════════════════════════════════
  {
    id: 'unit-5',
    order: 5,
    titleTamil: 'பிரிவு 5: வாக்கியப் பயிற்சி (Sentence Practice)',
    titleEnglish: 'Section 5: Sentence Practice',
    descriptionTamil: 'இருசொல் தொடர்கள் முதல் முழுமையான அன்றாட மற்றும் நீண்ட வாக்கியங்களை நிறுத்தற்குறிகளுடன் தட்டச்சு செய்யுங்கள்.',
    descriptionEnglish: 'Progress from two-word phrases to short, everyday, and punctuated multi-clause Tamil sentences.',
    lessons: [
      {
        id: 'u5-l1',
        unitId: 'unit-5',
        order: 1,
        titleTamil: 'இருசொல் தொடர்கள் (Two-Word Phrases)',
        titleEnglish: 'Two-Word Combinations',
        descriptionTamil: 'இரண்டு சொற்களை இடைவெளியுடன் இணைத்துத் தாளத்துடன் தட்டச்சு செய்யப் பயிலுங்கள்.',
        descriptionEnglish: 'Develop smooth Space-bar rhythm between paired Tamil words.',
        targetKeyLabels: ['இனிய காலை', 'நல்ல மனம்', 'தமிழ் வாழ்க'],
        previouslyIntroducedKeys: ALL_BASE_KEYS,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space'],
        fingerGroups: ['thumb', 'left-index', 'right-index'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u5-l1',
          codes: ALL_BASE_KEYS,
          baseWpm: 20,
          rounds: {
            recognition: {
              ta: 'இருசொல் வாழ்த்துத் தொடர்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'இனிய காலை இனிய மாலை நல்ல நாள் தமிழ் வாழ்க',
            },
            repetition: {
              ta: 'பண்புத் தொடர்களைத் தொடர்ந்து தட்டச்சு செய்யுங்கள்.',
              text: 'நல்ல மனம் தூய அன்பு இனிய சொல் உயர்ந்த எண்ணம்',
            },
            combinations: {
              ta: 'இயற்கை மற்றும் கல்வித் தொடர்களைப் பயிலுங்கள்.',
              text: 'பசுமை வனம் தென்றல் காற்று குளிர்ந்த நீர் புதிய கல்வி',
            },
            words: {
              ta: 'பல இருசொல் தொடர்களைப் பிழையின்றித் தட்டச்சு செய்யுங்கள்.',
              text: 'தாய் மொழி தமிழ் நாடு திருக் குறள் இனிய பாடல் நல்ல நண்பன் தினசரி பயிற்சி',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: இருசொல் தொடர்களை வேகமாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'இனிய காலை நல்ல மனம் தூய அன்பு தமிழ் வாழ்க புதிய கல்வி தினசரி பயிற்சி',
            },
          },
        }),
      },
      {
        id: 'u5-l2',
        unitId: 'unit-5',
        order: 2,
        titleTamil: 'குறு வாக்கியங்கள் (Short Sentences)',
        titleEnglish: 'Short Sentences',
        descriptionTamil: 'எளிய மூன்று முதல் நான்கு சொற்கள் கொண்ட குறு வாக்கியங்களைத் தட்டச்சு செய்யுங்கள்.',
        descriptionEnglish: 'Type concise 3- to 4-word Tamil sentences with periods.',
        targetKeyLabels: ['தமிழ் என் தாய்மொழி.', 'தினம் பாடம் படி.'],
        previouslyIntroducedKeys: ALL_BASE_KEYS,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space', 'Period'],
        fingerGroups: ['thumb', 'right-ring', 'left-index', 'right-index'],
        difficulty: 2,
        stages: buildFiveRounds({
          lessonId: 'u5-l2',
          codes: ALL_BASE_KEYS,
          baseWpm: 21,
          rounds: {
            recognition: {
              ta: 'எளிய குறு வாக்கியங்களை முற்றுப்புள்ளியுடன் (.) தட்டச்சு செய்யுங்கள்.',
              text: 'நான் தமிழ் கற்கிறேன். தமிழ் இனிய மொழி.',
            },
            repetition: {
              ta: 'நல்ல பழக்கங்களைக் கூறும் குறு வாக்கியங்களைப் பயிலுங்கள்.',
              text: 'தினம் பாடம் படி. உண்மை எப்போதும் வெல்லும்.',
            },
            combinations: {
              ta: 'இயற்கை சார்ந்த குறு வாக்கியங்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'காலை வெயில் இதமானது. மழை நன்றாகப் பெய்தது. பூக்கள் மலர்ந்தன.',
            },
            words: {
              ta: 'குறு வாக்கியத் தொகுப்பைத் தொடர்ந்து தட்டச்சு செய்யுங்கள்.',
              text: 'தமிழ் என் தாய்மொழி. கல்வி கரையில. முயற்சி திருவினையாக்கும். அன்பே சிவம்.',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: குறு வாக்கியங்களைப் பிழையின்றித் தட்டச்சு செய்யுங்கள்.',
              text: 'நான் தமிழ் கற்கிறேன். தமிழ் இனிய மொழி. தினம் பாடம் படி. முயற்சி திருவினையாக்கும்.',
            },
          },
        }),
      },
      {
        id: 'u5-l3',
        unitId: 'unit-5',
        order: 3,
        titleTamil: 'அன்றாட வாக்கியங்கள் (Everyday Sentences)',
        titleEnglish: 'Everyday Sentences',
        descriptionTamil: 'அன்றாட உரையாடல் மற்றும் பழமொழி வாக்கியங்களைச் சரளமாகத் தட்டச்சு செய்யுங்கள்.',
        descriptionEnglish: 'Build rhythm on natural everyday Tamil sentences and classic proverbs.',
        targetKeyLabels: ['அறிவே ஆற்றல்.', 'ஒற்றுமையே வலிமை.'],
        previouslyIntroducedKeys: ALL_BASE_KEYS,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space', 'Period', 'Comma'],
        fingerGroups: ['thumb', 'right-middle', 'right-ring'],
        difficulty: 3,
        stages: buildFiveRounds({
          lessonId: 'u5-l3',
          codes: ALL_BASE_KEYS,
          baseWpm: 22,
          rounds: {
            recognition: {
              ta: 'அன்றாட வாழ்த்து மற்றும் நலன் விசாரிப்பு வாக்கியங்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'வணக்கம், நீங்கள் நலமாக இருக்கிறீர்களா? நான் நலமாக இருக்கிறேன்.',
            },
            repetition: {
              ta: 'பழமொழி மற்றும் நீதி வாக்கியங்களைப் பயிலுங்கள்.',
              text: 'அறிவே ஆற்றல். ஒற்றுமையே வலிமை. காலமே பொன் போன்றது.',
            },
            combinations: {
              ta: 'பள்ளி மற்றும் பயிற்சி தொடர்பான வாக்கியங்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'தினமும் பத்து நிமிடம் தமிழ் தட்டச்சுப் பயிற்சி செய்யுங்கள்.',
            },
            words: {
              ta: 'பல அன்றாட வாக்கியங்களைத் தொடர்ந்து தட்டச்சு செய்யுங்கள்.',
              text: 'இன்று வானம் தெளிவாக உள்ளது. பறவைகள் வானில் பறக்கின்றன. நண்பர்களுடன் சேர்ந்து படிப்போம்.',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: அன்றாட வாக்கியங்களை வேகமாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'வணக்கம், நீங்கள் நலமாக இருக்கிறீர்களா? அறிவே ஆற்றல். தினமும் தமிழ் தட்டச்சுப் பயிற்சி செய்யுங்கள்.',
            },
          },
        }),
      },
      {
        id: 'u5-l4',
        unitId: 'unit-5',
        order: 4,
        titleTamil: 'நீண்ட வாக்கியங்கள் & நிறுத்தற்குறிகள்',
        titleEnglish: 'Longer Sentences & Punctuation',
        descriptionTamil: 'கமா (,), கேள்விக்குறி (?), முற்றுப்புள்ளி (.) ஆகியவற்றுடன் நீண்ட வாக்கியங்களைத் தட்டச்சு செய்யுங்கள்.',
        descriptionEnglish: 'Master multi-clause sentences with commas, question marks, exclamation marks, and periods.',
        targetKeyLabels: [',', '.', '?', '!'],
        previouslyIntroducedKeys: ALL_BASE_KEYS,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space', 'Period', 'Comma', 'Slash', 'Digit1'],
        fingerGroups: ['right-middle', 'right-ring', 'right-pinky', 'left-pinky', 'thumb'],
        difficulty: 3,
        stages: buildFiveRounds({
          lessonId: 'u5-l4',
          codes: ALL_BASE_KEYS,
          baseWpm: 22,
          rounds: {
            recognition: {
              ta: 'நிறுத்தற்குறிகள் (.,?!) உள்ள வாக்கியங்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'வணக்கம்! இன்று என்ன நாள்? இன்று திங்கள், நாளை செவ்வாய்.',
            },
            repetition: {
              ta: 'இரு பகுதிகள் கொண்ட வாக்கியங்களைக் கமாவுடன் பயிலுங்கள்.',
              text: 'முயற்சி செய்தால், வெற்றி நிச்சயம். தமிழ் கற்றால், சிந்தனை வளரும்.',
            },
            combinations: {
              ta: 'தமிழ்99 சிறப்பை விளக்கும் வாக்கியங்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'தமிழ்99 விசைப்பலகையில் விரல்களைச் சரியாக வைத்தால், விரைவாகத் தட்டச்சு செய்யலாம்!',
            },
            words: {
              ta: 'நீண்ட பத்தி வாக்கியங்களைப் பிழையின்றித் தட்டச்சு செய்யுங்கள்.',
              text: 'கணினியில் நம் தாய்மொழியான தமிழை நேரடியாகவும் பிழையின்றியும் தட்டச்சு செய்வது மிகவும் எளிமையான கலை.',
            },
            challenge: {
              ta: 'வேகத் தேர்வு: நீண்ட வாக்கியங்களை நிறுத்தற்குறிகளுடன் தட்டச்சு செய்யுங்கள்.',
              text: 'வணக்கம்! முயற்சி செய்தால், வெற்றி நிச்சயம். தமிழ்99 விசைப்பலகையில் விரல்களைச் சரியாக வைத்தால், விரைவாகத் தட்டச்சு செய்யலாம்!',
            },
          },
        }),
      },
    ],
  },

  // ════════════════════════════════════════════════════════════════
  // SECTION 6: FLUENCY & ASSESSMENT
  // ════════════════════════════════════════════════════════════════
  {
    id: 'unit-6',
    order: 6,
    titleTamil: 'பிரிவு 6: சரளத் தன்மை & மதிப்பீடு (Fluency)',
    titleEnglish: 'Section 6: Fluency & Assessment',
    descriptionTamil: 'நேரக் கட்டுப்பாடு, வேக மேம்பாடு, துல்லியப் பயிற்சி மற்றும் தொடக்க நிலை இறுதித் தேர்வு மூலம் உங்கள் திறனை உறுதிப்படுத்துங்கள்.',
    descriptionEnglish: 'Consolidate speed, accuracy, mixed-key fluency, and complete the Beginner Tamil99 Assessment.',
    lessons: [
      {
        id: 'u6-l1',
        unitId: 'unit-6',
        order: 1,
        titleTamil: 'நேரப் பயிற்சி (Timed Exercise)',
        titleEnglish: 'Timed Fluency Drill',
        descriptionTamil: '60 வினாடிகளுக்குள் முழுப் பத்தியையும் சீரான வேகத்தில் தட்டச்சு செய்து முடிக்கவும்.',
        descriptionEnglish: 'Complete a multi-line Tamil passage within the 60-second timer.',
        targetKeyLabels: ['⏱ 60s'],
        previouslyIntroducedKeys: ALL_BASE_KEYS,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space', 'Period', 'Comma'],
        fingerGroups: ['left-pinky', 'left-ring', 'left-middle', 'left-index', 'thumb', 'right-index', 'right-middle', 'right-ring', 'right-pinky'],
        difficulty: 3,
        stages: buildFiveRounds({
          lessonId: 'u6-l1',
          codes: ALL_BASE_KEYS,
          baseWpm: 22,
          rounds: {
            recognition: {
              ta: 'முதல் 30 வினாடிகளுக்கான அடிப்படைச் சரளப் பயிற்சி.',
              text: 'அகர முதல எழுத்தெல்லாம் ஆதி பகவன் முதற்றே உலகு.',
            },
            repetition: {
              ta: 'நடைமுறைச் சொற்றொடர்களைத் தொடர்ந்து தட்டச்சு செய்யுங்கள்.',
              text: 'கற்க கசடறக் கற்பவை கற்றபின் நிற்க அதற்குத் தக.',
            },
            combinations: {
              ta: 'வேகமும் துல்லியமும் இணையும் தொடர் பயிற்சி.',
              text: 'இனிய உளவாக இன்னாத கூறல் கனியிருப்பக் காய்கவர்ந் தற்று.',
            },
            words: {
              ta: 'முழுப் பத்தியைத் தாளத்துடன் தட்டச்சு செய்யுங்கள்.',
              text: 'தொட்டனைத் தூறும் மணற்கேணி மாந்தர்க்குக் கற்றனைத் தூறும் அறிவு. எப்பொருள் யார்யார்வாய்க் கேட்பினும் அப்பொருள் மெய்ப்பொருள் காண்ப தறிவு.',
            },
            challenge: {
              ta: '60 வினாடி நேரப் பயிற்சி: 27+ WPM வேகத்தில் முடிக்கவும்.',
              text: 'அகர முதல எழுத்தெல்லாம் ஆதி பகவன் முதற்றே உலகு. கற்க கசடறக் கற்பவை கற்றபின் நிற்க அதற்குத் தக. ஒழுக்கம் விழுப்பம் தரலான் ஒழுக்கம் உயிரினும் ஓம்பப் படும்.',
              timeLimitSeconds: 60,
            },
          },
        }),
      },
      {
        id: 'u6-l2',
        unitId: 'unit-6',
        order: 2,
        titleTamil: 'வேக மேம்பாடு (Speed Improvement)',
        titleEnglish: 'Speed Improvement',
        descriptionTamil: 'அதிகம் பயன்படும் தமிழ் சொற்களை விரைவாகத் தட்டச்சு செய்து உங்கள் WPM வேகத்தை உயர்த்துங்கள்.',
        descriptionEnglish: 'Push your typing speed using high-frequency rhythmic Tamil passages.',
        targetKeyLabels: ['25+ WPM'],
        previouslyIntroducedKeys: ALL_BASE_KEYS,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space', 'Period'],
        fingerGroups: ['left-index', 'right-index', 'left-middle', 'right-middle', 'thumb'],
        difficulty: 3,
        stages: buildFiveRounds({
          lessonId: 'u6-l2',
          codes: ALL_BASE_KEYS,
          baseWpm: 24,
          rounds: {
            recognition: {
              ta: 'விரைவுச் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'தமிழ் மனம் அன்பு பண்பு கல்வி செல்வம் வெற்றி முயற்சி',
            },
            repetition: {
              ta: 'முகப்பு மற்றும் மேல் வரிசை விரைவு வாக்கியங்கள்.',
              text: 'நாம் தினமும் தமிழ் படிக்கிறோம். தமிழ் மிகவும் இனிமையான மொழி.',
            },
            combinations: {
              ta: 'தொடர் விசை நகர்வுப் பயிற்சி.',
              text: 'காலை எழுந்தவுடன் படிப்பு பின்பு கனிவு கொடுக்கும் நல்ல பாட்டு.',
            },
            words: {
              ta: 'சீரான வேகத்துடன் முழுப் பத்தியைத் தட்டச்சு செய்யுங்கள்.',
              text: 'யாதும் ஊரே யாவரும் கேளிர் தீதும் நன்றும் பிறர் தர வாரா. நோதலும் தணிதலும் அவற்றோர் அன்ன.',
            },
            challenge: {
              ta: 'வேகச் சவால்: 29+ WPM இலக்கை அடையுங்கள்.',
              text: 'யாதும் ஊரே யாவரும் கேளிர் தீதும் நன்றும் பிறர் தர வாரா. நன்மை கடைப்பிடி. அன்புடைமை ஆன்ற குடிப்பிறத்தல் இவ்விரண்டும் பண்புடைமை என்னும் வழக்கு.',
            },
          },
        }),
      },
      {
        id: 'u6-l3',
        unitId: 'unit-6',
        order: 3,
        titleTamil: 'துல்லிய மேம்பாடு (Accuracy Improvement)',
        titleEnglish: 'Accuracy Improvement',
        descriptionTamil: 'ழ, ள, ல, ண, ன, ந, ர, ற போன்ற நுட்பமான மெய்யெழுத்துக்களைப் பிழையின்றித் தட்டச்சு செய்யப் பயிலுங்கள்.',
        descriptionEnglish: 'Sharpen accuracy on commonly confused Tamil consonants (ழ/ள/ல, ண/ன/ந, ர/ற).',
        targetKeyLabels: ['ழ/ள/ல', 'ண/ன/ந', 'ர/ற'],
        previouslyIntroducedKeys: ALL_BASE_KEYS,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space', 'Period', 'Comma'],
        fingerGroups: ['right-pinky', 'right-index', 'right-middle', 'right-ring'],
        difficulty: 3,
        stages: buildFiveRounds({
          lessonId: 'u6-l3',
          codes: ALL_BASE_KEYS,
          baseWpm: 22,
          rounds: {
            recognition: {
              ta: 'ல, ள, ழ வேறுபாட்டுச் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'கலை களை கழை வலி வளி வழி பால் பாள் பாழ்',
            },
            repetition: {
              ta: 'ண, ன, ந மற்றும் ர, ற வேறுபாட்டுச் சொற்களைப் பயிலுங்கள்.',
              text: 'மணம் மனம் மரம் மறம் கரி கறி பனி பணி',
            },
            combinations: {
              ta: 'மயங்கொலிச் சொற்களைத் தொடர்களில் தட்டச்சு செய்யுங்கள்.',
              text: 'வழியில் மழை பொழிந்தது. பள்ளியில் தமிழ் மொழி கற்றோம்.',
            },
            words: {
              ta: 'பிழையின்றிப் பத்தியைத் தட்டச்சு செய்யுங்கள்.',
              text: 'தமிழ் மொழியில் லகர, ளகர, ழகர வேறுபாடும், ரகர, றகர வேறுபாடும், ணகர, னகர, நகர வேறுபாடும் மிக முக்கியம்.',
            },
            challenge: {
              ta: 'துல்லியத் தேர்வு: குறைந்தது 92% துல்லியத்துடன் முடிக்கவும்.',
              text: 'வழியில் மழை பொழிந்தது. பள்ளியில் தமிழ் மொழி கற்றோம். மணம் மனம் மரம் மறம் கலை களை கழை.',
            },
          },
        }),
      },
      {
        id: 'u6-l4',
        unitId: 'unit-6',
        order: 4,
        titleTamil: 'கலப்பு விசைத் தேர்ச்சி (Mixed-Key Mastery)',
        titleEnglish: 'Mixed-Key Exercises',
        descriptionTamil: 'உயிர், மெய், உயிர்மெய், கிரந்தம், நிறுத்தற்குறி என அனைத்து விசைகளையும் கலந்து தட்டச்சு செய்யுங்கள்.',
        descriptionEnglish: 'Practise mixed-key passages combining all rows, Grantha Shift keys, and punctuation.',
        targetKeyLabels: ['அ–ஔ', 'க–ன', 'ஸ–ஃ', '.,?!'],
        previouslyIntroducedKeys: ALL_BASE_KEYS,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space', 'Period', 'Comma', 'Slash', 'Digit1'],
        fingerGroups: ['left-pinky', 'left-ring', 'left-middle', 'left-index', 'thumb', 'right-index', 'right-middle', 'right-ring', 'right-pinky'],
        difficulty: 4,
        stages: buildFiveRounds({
          lessonId: 'u6-l4',
          codes: ALL_BASE_KEYS,
          baseWpm: 23,
          rounds: {
            recognition: {
              ta: 'எல்லா வரிசைகளும் கலந்த சொற்றொடரைத் தட்டச்சு செய்யுங்கள்.',
              text: 'தமிழ்நாடு, இந்தியா, விஞ்ஞானம், ஜனவரி, ஹரி, நன்றி!',
            },
            repetition: {
              ta: 'கேள்வி மற்றும் உணர்ச்சி வாக்கியங்களைத் தட்டச்சு செய்யுங்கள்.',
              text: 'உங்கள் தாய்மொழி எது? என் தாய்மொழி தமிழ்! எவ்வளவு அழகான மொழி!',
            },
            combinations: {
              ta: 'அறிவியல் மற்றும் இலக்கியக் கலப்பு வாக்கியம்.',
              text: 'இன்றைய நவீன யுகத்தில் தமிழ்99 விசைப்பலகை மிகவும் பயனுள்ளதாக உள்ளது.',
            },
            words: {
              ta: 'பல வரி கலப்புப் பத்தியைத் தட்டச்சு செய்யுங்கள்.',
              text: 'பாரதியார், திருவள்ளுவர், ஔவையார் போன்ற புலவர்கள் தமிழுக்குப் பெருமை சேர்த்தனர். நாமும் தினமும் தமிழில் எழுதுவோம்.',
            },
            challenge: {
              ta: 'கலப்பு விசைச் சவால்: பிழையின்றி வேகமாகத் தட்டச்சு செய்யுங்கள்.',
              text: 'உங்கள் தாய்மொழி எது? என் தாய்மொழி தமிழ்! தமிழ்99 விசைப்பலகையில் விரல்களைச் சரியாக வைத்தால் விரைவாகத் தட்டச்சு செய்யலாம்.',
            },
          },
        }),
      },
      {
        id: 'u6-l5',
        unitId: 'unit-6',
        order: 5,
        titleTamil: 'தொடக்க நிலை இறுதித் தேர்வு (Beginner Assessment)',
        titleEnglish: 'Beginner Assessment',
        descriptionTamil: 'தமிழ்99 தொடக்க நிலைப் பாடத்திட்டத்தின் இறுதி மதிப்பீட்டுத் தேர்வு. 120 வினாடிகளுக்குள் முடிக்கவும்.',
        descriptionEnglish: 'Final Beginner Tamil99 Assessment combining posture, accuracy, and speed across a 120-second passage.',
        targetKeyLabels: ['🏆 Assessment'],
        previouslyIntroducedKeys: ALL_BASE_KEYS,
        newlyIntroducedKeys: [],
        supportingKeys: ['Space', 'Period', 'Comma'],
        fingerGroups: ['left-pinky', 'left-ring', 'left-middle', 'left-index', 'thumb', 'right-index', 'right-middle', 'right-ring', 'right-pinky'],
        difficulty: 4,
        stages: buildFiveRounds({
          lessonId: 'u6-l5',
          codes: ALL_BASE_KEYS,
          baseWpm: 24,
          rounds: {
            recognition: {
              ta: 'இறுதித் தேர்வு முன்னோட்டம்: கைகளை முகப்பு வரிசையில் வைத்துத் தொடங்குங்கள்.',
              text: 'தாய்மொழி தமிழ் நம் அடையாளம். முறையான பயிற்சி வெற்றியைத் தரும்.',
            },
            repetition: {
              ta: 'வேகமும் துல்லியமும் சமநிலையில் இருக்கட்டும்.',
              text: 'எண்ணெழுத்து இகழேல். கற்றது கைம்மண் அளவு, கல்லாதது உலகளவு.',
            },
            combinations: {
              ta: 'நீண்ட சொற்றொடர்களில் தாளத்தைத் தக்கவைத்துக் கொள்ளுங்கள்.',
              text: 'உழைப்பே உயர்வு தரும். முயற்சியுடையார் இகழ்ச்சியடையார்.',
            },
            words: {
              ta: 'இறுதித் தேர்வுப் பயிற்சிப் பத்தியைத் தட்டச்சு செய்யுங்கள்.',
              text: 'தமிழ் மிகவும் தொன்மையான செம்மொழி. கணினி மற்றும் இணையத்தில் தமிழை எளிதாகப் பயன்படுத்த தமிழ்99 விசைப்பலகை உதவுகிறது.',
            },
            challenge: {
              ta: 'இறுதி மதிப்பீடு (120 வினாடிகள்): 29+ WPM மற்றும் 92%+ துல்லியத்துடன் தேர்ச்சி பெறுங்கள்.',
              text: 'தமிழ் மிகவும் தொன்மையான செம்மொழி. கணினி மற்றும் இணையத்தில் தமிழை எளிதாகப் பயன்படுத்த தமிழ்99 விசைப்பலகை உதவுகிறது. விரல்களை முகப்பு வரிசையில் வைத்துப் பயிற்சி செய்தால், விரைவாகவும் பிழையின்றியும் தட்டச்சு செய்யலாம். முயற்சி திருவினையாக்கும்.',
              timeLimitSeconds: 120,
            },
          },
        }),
      },
    ],
  },
];
