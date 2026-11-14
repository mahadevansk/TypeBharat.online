/**
 * curriculumData.ts
 *
 * Structured, typeable, progressive Tamil99 Curriculum.
 * Progression:
 *  Unit 1: Home Row (அ இ உ எ, க ப ம த ந ய, Pulli)
 *  Unit 2: Top Row (ஆ ஈ ஊ ஐ ஏ, ள ற ன ட ண ச ஞ)
 *  Unit 3: Bottom Row (ஔ ஓ ஒ, வ ங ல ர ழ)
 *  Unit 4: Shift Layer (ஸ ஷ ஜ ஹ க்ஷ ஸ்ரீ ஃ)
 *  Unit 5: Uyirmei Composition (ம+எ=மெ, க+இ=கி, etc.)
 *  Unit 6: Double Consonants (அக்க, தத்த, பப்ப)
 *  Unit 7: Mellinam + Vallinam Pairs (அங்கம், மஞ்சம், பண்டம், பந்தம், அம்பு, கன்று)
 *  Unit 8: Sentences and Speed Passages
 */

import type { PhysicalKeyCode } from '../typing-engine/tamil99/tamil99Constants';

export type StageType = 'learn' | 'practice' | 'test';

export interface CurriculumStage {
  id: string;
  stageType: StageType;
  title: string;
  instructionTamil: string;
  targetCodes: PhysicalKeyCode[];
  targetText: string;
  minAccuracy: number; // percentage (e.g. 90)
  minWpm: number;      // keystroke WPM (e.g. 10)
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

export const TAMIL99_CURRICULUM: CurriculumUnit[] = [
  // ── Unit 1: Home Row ──
  {
    id: 'unit-1',
    order: 1,
    titleTamil: 'பிரிவு 1: முகப்பு வரிசை (Home Row)',
    titleEnglish: 'Unit 1: Home Row',
    descriptionTamil: 'சுட்டுவிரல், நடுவிரல், மோதிரவிரல் கொண்டு முகப்பு வரிசை எழுத்துக்களைப் பயிலுங்கள்.',
    lessons: [
      {
        id: 'u1-l1',
        unitId: 'unit-1',
        order: 1,
        titleTamil: 'உயிரெழுத்துக்கள்: அ இ உ எ',
        titleEnglish: 'Home Row Vowels: a, s, d, g',
        descriptionTamil: 'இடது கை விரல்களால் அ (A), இ (S), உ (D), எ (G) ஆகியவற்றைத் தட்டச்சு செய்யுங்கள்.',
        targetKeyLabels: ['அ', 'இ', 'உ', 'எ'],
        stages: [
          {
            id: 'u1-l1-s1',
            stageType: 'learn',
            title: 'அறிமுகம் (Learn)',
            instructionTamil: 'இடது கை விரல்களைப் பயன்படுத்தி அ, இ, உ, எ தட்டச்சு செய்யுங்கள்.',
            targetCodes: ['KeyA', 'KeyS', 'KeyD', 'KeyG'],
            targetText: 'அ இ உ எ அ இ உ எ',
            minAccuracy: 85,
            minWpm: 8,
          },
          {
            id: 'u1-l1-s2',
            stageType: 'practice',
            title: 'பயிற்சி (Practice)',
            instructionTamil: 'வேகமாகவும் துல்லியமாகவும் கலந்த வரிசையில் தட்டச்சு செய்யுங்கள்.',
            targetCodes: ['KeyA', 'KeyS', 'KeyD', 'KeyG'],
            targetText: 'அஎ இஉ எஅ உஇ அஇ எஉ',
            minAccuracy: 90,
            minWpm: 12,
          },
          {
            id: 'u1-l1-s3',
            stageType: 'test',
            title: 'தேர்வு (Test)',
            instructionTamil: 'பிழையின்றி 15 WPM வேகத்தில் தேர்வை முடிக்கவும்.',
            targetCodes: ['KeyA', 'KeyS', 'KeyD', 'KeyG'],
            targetText: 'அ இ உ எ அ இ உ எ இ உ எ அ உ எ அ இ',
            minAccuracy: 92,
            minWpm: 15,
          },
        ],
      },
      {
        id: 'u1-l2',
        unitId: 'unit-1',
        order: 2,
        titleTamil: 'மெய்யெழுத்துக்கள்: க ப ம த ந ய & புள்ளி',
        titleEnglish: 'Home Row Consonants: h, j, k, l, ;, \' & f',
        descriptionTamil: 'வலது கை விரல்களால் க, ப, ம, த, ந, ய மற்றும் புள்ளி (F) பயிலுங்கள்.',
        targetKeyLabels: ['க', 'ப', 'ம', 'த', 'ந', 'ய', '்'],
        stages: [
          {
            id: 'u1-l2-s1',
            stageType: 'learn',
            title: 'அறிமுகம் (Learn)',
            instructionTamil: 'வலது கை விரல்களைப் பயன்படுத்தி க, ப, ம, த, ந, ய மற்றும் புள்ளி இடவும்.',
            targetCodes: ['KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'KeyF'],
            targetText: 'க ப ம த ந ய க ப ம த',
            minAccuracy: 85,
            minWpm: 8,
          },
          {
            id: 'u1-l2-s2',
            stageType: 'practice',
            title: 'பயிற்சி (Practice)',
            instructionTamil: 'மெய்களுடன் புள்ளி சேர்த்து பயிற்சி செய்யுங்கள் (F விசை).',
            targetCodes: ['KeyH', 'KeyF', 'KeyJ', 'KeyK', 'KeyL'],
            targetText: 'க் ப் ம் த் ந் ய் க் ப் ம் த்',
            minAccuracy: 90,
            minWpm: 12,
          },
          {
            id: 'u1-l2-s3',
            stageType: 'test',
            title: 'தேர்வு (Test)',
            instructionTamil: 'முகப்பு வரிசை மெய்களை வேகமாகவும் பிழையின்றியும் தட்டச்சு செய்யுங்கள்.',
            targetCodes: ['KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'KeyF'],
            targetText: 'க ப ம த ந ய க் ப் ம் த் ந் ய் க ப ம த',
            minAccuracy: 92,
            minWpm: 15,
          },
        ],
      },
    ],
  },

  // ── Unit 2: Top Row ──
  {
    id: 'unit-2',
    order: 2,
    titleTamil: 'பிரிவு 2: மேல் வரிசை (Top Row)',
    titleEnglish: 'Unit 2: Top Row',
    descriptionTamil: 'மேல் வரிசையில் உள்ள நெடில் உயிர்கள் மற்றும் மெய்களைப் பயிலுங்கள்.',
    lessons: [
      {
        id: 'u2-l1',
        unitId: 'unit-2',
        order: 1,
        titleTamil: 'மேல் வரிசை உயிர்கள்: ஆ ஈ ஊ ஐ ஏ',
        titleEnglish: 'Top Row Vowels: q, w, e, r, t',
        descriptionTamil: 'இடது கை மேல் விரல்களால் ஆ (Q), ஈ (W), ஊ (E), ஐ (R), ஏ (T) தட்டச்சு செய்யுங்கள்.',
        targetKeyLabels: ['ஆ', 'ஈ', 'ஊ', 'ஐ', 'ஏ'],
        stages: [
          {
            id: 'u2-l1-s1',
            stageType: 'learn',
            title: 'அறிமுகம் (Learn)',
            instructionTamil: 'மேல் வரிசை நெடில் உயிர் எழுத்துக்களைப் பயிலுங்கள்.',
            targetCodes: ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT'],
            targetText: 'ஆ ஈ ஊ ஐ ஏ ஆ ஈ ஊ ஐ ஏ',
            minAccuracy: 85,
            minWpm: 8,
          },
          {
            id: 'u2-l1-s2',
            stageType: 'practice',
            title: 'பயிற்சி (Practice)',
            instructionTamil: 'முகப்பு மற்றும் மேல் வரிசை உயிர்களை இணைத்து தட்டச்சு செய்யுங்கள்.',
            targetCodes: ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyA', 'KeyS', 'KeyD'],
            targetText: 'அ ஆ இ ஈ உ ஊ எ ஏ ஐ',
            minAccuracy: 90,
            minWpm: 12,
          },
          {
            id: 'u2-l1-s3',
            stageType: 'test',
            title: 'தேர்வு (Test)',
            instructionTamil: 'அனைத்து உயிர் எழுத்துக்களையும் பிழையின்றி தட்டச்சு செய்யுங்கள்.',
            targetCodes: ['KeyA', 'KeyQ', 'KeyS', 'KeyW', 'KeyD', 'KeyE', 'KeyG', 'KeyT', 'KeyR'],
            targetText: 'அ ஆ இ ஈ உ ஊ எ ஏ ஐ அ ஆ இ ஈ உ ஊ',
            minAccuracy: 92,
            minWpm: 15,
          },
        ],
      },
      {
        id: 'u2-l2',
        unitId: 'unit-2',
        order: 2,
        titleTamil: 'மேல் வரிசை மெய்கள்: ள ற ன ட ண ச ஞ',
        titleEnglish: 'Top Row Consonants: y, u, i, o, p, [, ]',
        descriptionTamil: 'வலது கை மேல் விரல்களால் ள, ற, ன, ட, ண, ச, ஞ ஆகியவற்றைத் தட்டச்சு செய்யுங்கள்.',
        targetKeyLabels: ['ள', 'ற', 'ன', 'ட', 'ண', 'ச', 'ஞ'],
        stages: [
          {
            id: 'u2-l2-s1',
            stageType: 'learn',
            title: 'அறிமுகம் (Learn)',
            instructionTamil: 'மேல் வரிசை மெய்களை ஒவ்வொன்றாகத் தட்டச்சு செய்யுங்கள்.',
            targetCodes: ['KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight'],
            targetText: 'ள ற ன ட ண ச ஞ ள ற ன ட',
            minAccuracy: 85,
            minWpm: 8,
          },
          {
            id: 'u2-l2-s2',
            stageType: 'practice',
            title: 'பயிற்சி (Practice)',
            instructionTamil: 'மேல் வரிசை மெய்களுடன் புள்ளி சேர்த்து பயிற்சி செய்யுங்கள்.',
            targetCodes: ['KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'KeyF'],
            targetText: 'ள் ற் ன் ட் ண் ச் ஞ் ள் ற் ன்',
            minAccuracy: 90,
            minWpm: 12,
          },
          {
            id: 'u2-l2-s3',
            stageType: 'test',
            title: 'தேர்வு (Test)',
            instructionTamil: 'மேல் வரிசை மெய்களை வேகமாகவும் துல்லியமாகவும் தட்டச்சு செய்யுங்கள்.',
            targetCodes: ['KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'KeyF'],
            targetText: 'ள ற ன ட ண ச ஞ ள் ற் ன் ட் ண் ச்',
            minAccuracy: 92,
            minWpm: 15,
          },
        ],
      },
    ],
  },

  // ── Unit 3: Bottom Row ──
  {
    id: 'unit-3',
    order: 3,
    titleTamil: 'பிரிவு 3: கீழ் வரிசை (Bottom Row)',
    titleEnglish: 'Unit 3: Bottom Row',
    descriptionTamil: 'கீழ் வரிசை எழுத்துக்களைப் பயிலுங்கள்: ஔ, ஓ, ஒ, வ, ங, ல, ர, ழ.',
    lessons: [
      {
        id: 'u3-l1',
        unitId: 'unit-3',
        order: 1,
        titleTamil: 'கீழ் வரிசை எழுத்துக்கள்: ஔ ஓ ஒ வ ங ல ர ழ',
        titleEnglish: 'Bottom Row: z, x, c, v, b, n, m, /',
        descriptionTamil: 'இடது மற்றும் வலது கை கீழ் வரிசை விரல்களால் தட்டச்சு செய்யுங்கள்.',
        targetKeyLabels: ['ஔ', 'ஓ', 'ஒ', 'வ', 'ங', 'ல', 'ர', 'ழ'],
        stages: [
          {
            id: 'u3-l1-s1',
            stageType: 'learn',
            title: 'அறிமுகம் (Learn)',
            instructionTamil: 'கீழ் வரிசை எழுத்துக்களைப் பயிற்சி செய்யுங்கள்.',
            targetCodes: ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Slash'],
            targetText: 'ஒ ஓ ஔ வ ங ல ர ழ ஒ ஓ ஔ',
            minAccuracy: 85,
            minWpm: 8,
          },
          {
            id: 'u3-l1-s2',
            stageType: 'practice',
            title: 'பயிற்சி (Practice)',
            instructionTamil: 'புள்ளியுடன் கீழ் வரிசை மெய்களைத் தட்டச்சு செய்யுங்கள்.',
            targetCodes: ['KeyV', 'KeyB', 'KeyN', 'KeyM', 'Slash', 'KeyF'],
            targetText: 'வ் ங் லீ ர் ழ் வ் ங் லீ ர் ழ்',
            minAccuracy: 90,
            minWpm: 12,
          },
          {
            id: 'u3-l1-s3',
            stageType: 'test',
            title: 'தேர்வு (Test)',
            instructionTamil: 'கீழ் வரிசை எழுத்துக்களை முழுமையாகத் தட்டச்சு செய்து தேர்ச்சி பெறுங்கள்.',
            targetCodes: ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Slash'],
            targetText: 'ஒ ஓ ஔ வ ங ல ர ழ வ் ங் லீ ர் ழ்',
            minAccuracy: 92,
            minWpm: 15,
          },
        ],
      },
    ],
  },

  // ── Unit 4: Shift Layer (Grantha & Aytham) ──
  {
    id: 'unit-4',
    order: 4,
    titleTamil: 'பிரிவு 4: ஷிப்ட் மற்றும் கிரந்த எழுத்துக்கள் (Shift Layer)',
    titleEnglish: 'Unit 4: Shift Layer & Grantha',
    descriptionTamil: 'Shift விசையைப் பிடித்து ஸ, ஷ, ஜ, ஹ, க்ஷ, ஸ்ரீ, ஃ தட்டச்சு செய்யுங்கள்.',
    lessons: [
      {
        id: 'u4-l1',
        unitId: 'unit-4',
        order: 1,
        titleTamil: 'கிரந்த எழுத்துக்கள் & ஆய்த எழுத்து',
        titleEnglish: 'Grantha: Q(ஸ), W(ஷ), E(ஜ), R(ஹ), T(க்ஷ), Y(ஸ்ரீ), F(ஃ)',
        descriptionTamil: 'Shift பிடித்து கிரந்த எழுத்துக்களைத் தட்டச்சு செய்யுங்கள்.',
        targetKeyLabels: ['ஸ', 'ஷ', 'ஜ', 'ஹ', 'க்ஷ', 'ஸ்ரீ', 'ஃ'],
        stages: [
          {
            id: 'u4-l1-s1',
            stageType: 'learn',
            title: 'அறிமுகம் (Learn)',
            instructionTamil: 'Shift பிடித்து ஸ, ஷ, ஜ, ஹ, க்ஷ, ஸ்ரீ, ஃ தட்டச்சு செய்யுங்கள்.',
            targetCodes: ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyF'],
            targetText: 'ஸ ஷ ஜ ஹ க்ஷ ஸ்ரீ ஃ ஸ ஷ ஜ',
            minAccuracy: 85,
            minWpm: 8,
          },
          {
            id: 'u4-l1-s2',
            stageType: 'practice',
            title: 'பயிற்சி (Practice)',
            instructionTamil: 'கிரந்த எழுத்துக்களை சொற்களில் பயிற்சி செய்யுங்கள்.',
            targetCodes: ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY'],
            targetText: 'ஸ்ரீ ஜா ஷா ஸா ஹா க்ஷா ஸ்ரீ',
            minAccuracy: 88,
            minWpm: 10,
          },
          {
            id: 'u4-l1-s3',
            stageType: 'test',
            title: 'தேர்வு (Test)',
            instructionTamil: 'ஆய்த எழுத்தும் கிரந்த எழுத்துக்களும் கலந்த தேர்வு.',
            targetCodes: ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyF'],
            targetText: 'அஃது இஃது ஸ்ரீராம் ஜனா ஷண்முகம்',
            minAccuracy: 90,
            minWpm: 12,
          },
        ],
      },
    ],
  },

  // ── Unit 5: Uyirmei Composition (Rule 1 & Rule 2) ──
  {
    id: 'unit-5',
    order: 5,
    titleTamil: 'பிரிவு 5: உயிர்மெய் புணர்ச்சி (Uyirmei Composition)',
    titleEnglish: 'Unit 5: Uyirmei Composition (Rules 1 & 2)',
    descriptionTamil: 'மெய்யெழுத்தைத் தட்டச்சு செய்த பின் உயிர் விசையை அழுத்தினால் உயிர்மெய் உருவாகும்.',
    lessons: [
      {
        id: 'u5-l1',
        unitId: 'unit-5',
        order: 1,
        titleTamil: 'மெய் + உயிர் இணைவு (Rule 1: k+g->மெ, h+s->கி)',
        titleEnglish: 'Consonant + Vowel Key -> Matra',
        descriptionTamil: 'ம(k) + எ(g) = மெ; க(h) + இ(s) = கி; த(l) + ஆ(q) = தா; ப(j) + ஈ(w) = பீ.',
        targetKeyLabels: ['மெ', 'கி', 'தா', 'பீ', 'டு', 'சை', 'கோ', 'கௌ'],
        stages: [
          {
            id: 'u5-l1-s1',
            stageType: 'learn',
            title: 'அறிமுகம் (Learn)',
            instructionTamil: 'மெய்யை அடித்தவுடன் உயிர் விசையை அழுத்தவும் (எ.கா. k + g = மெ).',
            targetCodes: ['KeyK', 'KeyG', 'KeyH', 'KeyS', 'KeyL', 'KeyQ', 'KeyJ', 'KeyW'],
            targetText: 'மெ கி தா பீ டு சை கோ கௌ',
            minAccuracy: 88,
            minWpm: 10,
          },
          {
            id: 'u5-l1-s2',
            stageType: 'practice',
            title: 'பயிற்சி (Practice)',
            instructionTamil: 'பல்வேறு உயிர்மெய் எழுத்துக்களைத் தட்டச்சு செய்து பழகவும்.',
            targetCodes: ['KeyH', 'KeyK', 'KeyL', 'KeyJ'],
            targetText: 'க கா கி கீ கு கூ கெ கே கை கொ கோ கௌ',
            minAccuracy: 90,
            minWpm: 12,
          },
          {
            id: 'u5-l1-s3',
            stageType: 'test',
            title: 'தேர்வு (Test)',
            instructionTamil: 'உயிர்மெய் எழுத்துக்கள் அடங்கிய சொற்களை தட்டச்சு செய்யுங்கள்.',
            targetCodes: ['KeyH', 'KeyK', 'KeyL', 'KeyJ'],
            targetText: 'பள்ளி புத்தகம் ஆசிரியர் கல்வி வெற்றி',
            minAccuracy: 92,
            minWpm: 15,
          },
        ],
      },
    ],
  },

  // ── Unit 6: Double Consonants & Mellinam-Vallinam Pairs (Rules 4, 5, 7, 8) ──
  {
    id: 'unit-6',
    order: 6,
    titleTamil: 'பிரிவு 6: இரட்டை மெய் மற்றும் இனவெழுத்துக்கள் (Auto-Pulli)',
    titleEnglish: 'Unit 6: Double Consonants & Pairs (Rules 4, 5, 7)',
    descriptionTamil: 'ஒரே மெய்யை இருமுறை அடித்தால் தானாகப் புள்ளி சேரும். மெல்லினத்தை அடுத்து வல்லினம் அடித்தால் புள்ளி ஏறும்.',
    lessons: [
      {
        id: 'u6-l1',
        unitId: 'unit-6',
        order: 1,
        titleTamil: 'ஒரே மெய் இரட்டித்தல் (Rule 4: h+h->க்க)',
        titleEnglish: 'Double Consonants: h+h->க்க, l+l->த்த, j+j->ப்ப',
        descriptionTamil: 'h ஐ இருமுறை அழுத்தினால் "க்க", l ஐ இருமுறை அழுத்தினால் "த்த" உருவாகும்.',
        targetKeyLabels: ['க்க', 'த்த', 'ப்ப', 'ட்ட', 'ச்ச'],
        stages: [
          {
            id: 'u6-l1-s1',
            stageType: 'learn',
            title: 'அறிமுகம் (Learn)',
            instructionTamil: 'ஒரே மெய்யை இருமுறை தட்டச்சு செய்து புள்ளி தோன்றுவதைப் பாருங்கள்.',
            targetCodes: ['KeyH', 'KeyL', 'KeyJ', 'KeyO', 'BracketLeft'],
            targetText: 'க்க த்த ப்ப ட்ட ச்ச க்க த்த',
            minAccuracy: 88,
            minWpm: 10,
          },
          {
            id: 'u6-l1-s2',
            stageType: 'practice',
            title: 'பயிற்சி (Practice)',
            instructionTamil: 'இரட்டை மெய்க்குப் பின் உயிர் சேர்த்து தட்டச்சு செய்யுங்கள் (Rule 7: h+h+q->க்கா).',
            targetCodes: ['KeyH', 'KeyQ', 'KeyL', 'KeyS', 'KeyJ', 'KeyW'],
            targetText: 'அக்கா பத்தா தப்பி அட்டை பச்சை',
            minAccuracy: 90,
            minWpm: 12,
          },
          {
            id: 'u6-l1-s3',
            stageType: 'test',
            title: 'தேர்வு (Test)',
            instructionTamil: 'இரட்டை மெய் அமைந்த சொற்களைத் தட்டச்சு செய்யுங்கள்.',
            targetCodes: ['KeyH', 'KeyL', 'KeyJ', 'KeyO'],
            targetText: 'அம்மா அப்பா அக்கா பாட்டி தம்பி வெற்றி',
            minAccuracy: 92,
            minWpm: 15,
          },
        ],
      },
      {
        id: 'u6-l2',
        unitId: 'unit-6',
        order: 2,
        titleTamil: 'மெல்லின-வல்லின இணைப்புகள் (Rule 5: b+h->ங்க, ;+l->ந்த)',
        titleEnglish: 'Mellinam-Vallinam Auto-Pulli: ங-க, ஞ-ச, ண-ட, ந-த, ம-ப, ன-ற',
        descriptionTamil: 'ங அடுத்து க அழுத்தினால் "ங்க"; ந அடுத்து த அழுத்தினால் "ந்த".',
        targetKeyLabels: ['ங்க', 'ஞ்ச', 'ண்ட', 'ந்த', 'ம்ப', 'ன்ற'],
        stages: [
          {
            id: 'u6-l1-s1',
            stageType: 'learn',
            title: 'அறிமுகம் (Learn)',
            instructionTamil: 'மெல்லினத்தைத் தொடர்ந்து வல்லினம் அடித்து தானாகப் புள்ளி சேர்வதைப் பாருங்கள்.',
            targetCodes: ['KeyB', 'KeyH', 'BracketRight', 'BracketLeft', 'KeyP', 'KeyO', 'Semicolon', 'KeyL', 'KeyK', 'KeyJ', 'KeyI', 'KeyU'],
            targetText: 'ங்க ஞ்ச ண்ட ந்த ம்ப ன்ற ங்க ந்த',
            minAccuracy: 88,
            minWpm: 10,
          },
          {
            id: 'u6-l1-s2',
            stageType: 'practice',
            title: 'பயிற்சி (Practice)',
            instructionTamil: 'இனவெழுத்துக்கள் இணைந்த சொற்களைத் தட்டச்சு செய்யுங்கள்.',
            targetCodes: ['KeyB', 'KeyH', 'KeyP', 'KeyO', 'Semicolon', 'KeyL', 'KeyK', 'KeyJ'],
            targetText: 'அங்கம் மஞ்சம் வண்டு பந்தம் அம்பு கன்று',
            minAccuracy: 90,
            minWpm: 12,
          },
          {
            id: 'u6-l1-s3',
            stageType: 'test',
            title: 'தேர்வு (Test)',
            instructionTamil: 'இனவெழுத்துச் சொற்களைப் பிழையின்றி தட்டச்சு செய்யுங்கள்.',
            targetCodes: ['KeyB', 'KeyH', 'Semicolon', 'KeyL', 'KeyK', 'KeyJ'],
            targetText: 'அங்கம் சங்கம் தங்கம் பந்தம் சொந்தம் அம்பு கன்று',
            minAccuracy: 92,
            minWpm: 15,
          },
        ],
      },
    ],
  },

  // ── Unit 7: Sentences and Speed Practice ──
  {
    id: 'unit-7',
    order: 7,
    titleTamil: 'பிரிவு 7: தொடர் வாக்கியங்கள் (Sentences & Fluency)',
    titleEnglish: 'Unit 7: Full Sentences & Fluency',
    descriptionTamil: 'தமிழ்99 தட்டச்சு முறையின் முழுமையான வாக்கியப் பயிற்சிகள்.',
    lessons: [
      {
        id: 'u7-l1',
        unitId: 'unit-7',
        order: 1,
        titleTamil: 'பொன்மொழிகள் மற்றும் நல்லெண்ணங்கள்',
        titleEnglish: 'Proverbs & Golden Sayings',
        descriptionTamil: 'அனைத்து தமிழ்99 விதிகளும் அடங்கிய எளிய வாக்கியங்கள்.',
        targetKeyLabels: ['அனைத்து விசைகள்'],
        stages: [
          {
            id: 'u7-l1-s1',
            stageType: 'practice',
            title: 'பயிற்சி 1',
            instructionTamil: 'வாக்கியத்தை நிதானமாகவும் பிழையின்றியும் தட்டச்சு செய்யுங்கள்.',
            targetCodes: [],
            targetText: 'தமிழ் ஒரு பழமையான செம்மொழி ஆகும்.',
            minAccuracy: 90,
            minWpm: 15,
          },
          {
            id: 'u7-l1-s2',
            stageType: 'practice',
            title: 'பயிற்சி 2',
            instructionTamil: 'இரண்டாவது வாக்கியப் பயிற்சி.',
            targetCodes: [],
            targetText: 'உழைப்பே உயர்வு தரும் என்பதை நாம் உணர வேண்டும்.',
            minAccuracy: 92,
            minWpm: 18,
          },
          {
            id: 'u7-l1-s3',
            stageType: 'test',
            title: 'வேகத் தேர்வு (Speed Test)',
            instructionTamil: '20 WPM வேகத்தில் முழு வாக்கியத்தையும் தட்டச்சு செய்யுங்கள்.',
            targetCodes: [],
            targetText: 'கல்வி மனிதனின் வாழ்க்கையில் மிக முக்கியமான செல்வமாகும்.',
            minAccuracy: 95,
            minWpm: 20,
          },
        ],
      },
    ],
  },
];
