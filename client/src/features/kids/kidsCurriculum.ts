import type { KidLetterInfo, KidLesson } from './types';
export type { KidLetterInfo, KidLesson };

/**
 * Verified Tamil99 letter definitions for Kindergarten learners.
 * All keyboard codes, charKeys, and fingers match INFITT Tamil99 specifications exactly.
 */
export const KID_LETTERS: Record<string, KidLetterInfo> = {
  // ── Vowels (Left Hand) ──
  'அ': {
    char: 'அ',
    name: 'அகரம்',
    wordTa: 'அணில்',
    wordEn: 'Squirrel',
    pronunciation: 'A as in Apple / அம்மா',
    code: 'KeyA',
    charKey: 'a',
    finger: 'left-pinky',
    hand: 'left',
    color: '#38BDF8', // soft sky blue
    emoji: '🐿️',
  },
  'ஆ': {
    char: 'ஆ',
    name: 'ஆகாரம்',
    wordTa: 'ஆலமரம்',
    wordEn: 'Banyan Tree',
    pronunciation: 'Aa as in Banyan / ஆலமரம்',
    code: 'KeyQ',
    charKey: 'q',
    finger: 'left-pinky',
    hand: 'left',
    color: '#34D399', // soft mint
    emoji: '🌳',
  },
  'இ': {
    char: 'இ',
    name: 'இகரம்',
    wordTa: 'இலை',
    wordEn: 'Leaf',
    pronunciation: 'I as in Ink / இலை',
    code: 'KeyS',
    charKey: 's',
    finger: 'left-ring',
    hand: 'left',
    color: '#FBBF24', // soft yellow
    emoji: '🍃',
  },
  'ஈ': {
    char: 'ஈ',
    name: 'ஈகாரம்',
    wordTa: 'ஈட்டி',
    wordEn: 'Spear',
    pronunciation: 'Ee as in Eagle / ஈட்டி',
    code: 'KeyW',
    charKey: 'w',
    finger: 'left-ring',
    hand: 'left',
    color: '#A78BFA', // soft lavender
    emoji: '🏹',
  },
  'உ': {
    char: 'உ',
    name: 'உகரம்',
    wordTa: 'உரல்',
    wordEn: 'Mortar',
    pronunciation: 'U as in Ural / உரல்',
    code: 'KeyD',
    charKey: 'd',
    finger: 'left-middle',
    hand: 'left',
    color: '#FB923C', // soft orange
    emoji: '🥣',
  },
  'ஊ': {
    char: 'ஊ',
    name: 'ஊகாரம்',
    wordTa: 'ஊஞ்சல்',
    wordEn: 'Swing',
    pronunciation: 'Oo as in Moon / ஊஞ்சல்',
    code: 'KeyE',
    charKey: 'e',
    finger: 'left-middle',
    hand: 'left',
    color: '#F472B6', // soft pink
    emoji: '🎪',
  },
  'எ': {
    char: 'எ',
    name: 'எகரம்',
    wordTa: 'எலி',
    wordEn: 'Mouse',
    pronunciation: 'E as in Elephant / எலி',
    code: 'KeyG',
    charKey: 'g',
    finger: 'left-index',
    hand: 'left',
    color: '#60A5FA', // sky blue
    emoji: '🐭',
  },
  'ஏ': {
    char: 'ஏ',
    name: 'ஏகாரம்',
    wordTa: 'ஏணி',
    wordEn: 'Ladder',
    pronunciation: 'Ae as in Apron / ஏணி',
    code: 'KeyT',
    charKey: 't',
    finger: 'left-index',
    hand: 'left',
    color: '#4ADE80', // green
    emoji: '🪜',
  },
  'ஐ': {
    char: 'ஐ',
    name: 'ஐகாரம்',
    wordTa: 'ஐந்து',
    wordEn: 'Five',
    pronunciation: 'Ai as in Ice / ஐந்து',
    code: 'KeyR',
    charKey: 'r',
    finger: 'left-index',
    hand: 'left',
    color: '#C084FC', // purple
    emoji: '🖐️',
  },
  'ஒ': {
    char: 'ஒ',
    name: 'ஒகரம்',
    wordTa: 'ஒட்டகம்',
    wordEn: 'Camel',
    pronunciation: 'O as in Orange / ஒட்டகம்',
    code: 'KeyC',
    charKey: 'c',
    finger: 'left-middle',
    hand: 'left',
    color: '#F59E0B', // amber
    emoji: '🐫',
  },
  'ஓ': {
    char: 'ஓ',
    name: 'ஓகாரம்',
    wordTa: 'ஓடம்',
    wordEn: 'Boat',
    pronunciation: 'Oo as in Boat / ஓடம்',
    code: 'KeyX',
    charKey: 'x',
    finger: 'left-ring',
    hand: 'left',
    color: '#2DD4BF', // teal
    emoji: '⛵',
  },
  'ஔ': {
    char: 'ஔ',
    name: 'ஔகாரம்',
    wordTa: 'ஔவையார்',
    wordEn: 'Avvaiyar',
    pronunciation: 'Au as in Owl / ஔவையார்',
    code: 'KeyZ',
    charKey: 'z',
    finger: 'left-pinky',
    hand: 'left',
    color: '#EC4899', // rose
    emoji: '👵',
  },
  'ஃ': {
    char: 'ஃ',
    name: 'ஆய்த எழுத்து',
    wordTa: 'எஃகு',
    wordEn: 'Steel',
    pronunciation: 'Aytham as in Ehgu / எஃகு',
    code: 'KeyF',
    charKey: 'F',
    finger: 'left-index',
    hand: 'left',
    requiresShift: true,
    color: '#818CF8', // indigo
    emoji: '⚔️',
  },

  // ── Consonants (Right Hand) ──
  'க': {
    char: 'க',
    name: 'ககரம்',
    wordTa: 'கண்',
    wordEn: 'Eye',
    pronunciation: 'Ka as in Kite / கண்',
    code: 'KeyH',
    charKey: 'h',
    finger: 'right-index',
    hand: 'right',
    color: '#38BDF8',
    emoji: '👁️',
  },
  'ப': {
    char: 'ப',
    name: 'பகரம்',
    wordTa: 'பந்து',
    wordEn: 'Ball',
    pronunciation: 'Pa as in Parrot / பந்து',
    code: 'KeyJ',
    charKey: 'j',
    finger: 'right-index',
    hand: 'right',
    color: '#34D399',
    emoji: '⚽',
  },
  'ம': {
    char: 'ம',
    name: 'மகரம்',
    wordTa: 'மரம்',
    wordEn: 'Tree',
    pronunciation: 'Ma as in Mango / மரம்',
    code: 'KeyK',
    charKey: 'k',
    finger: 'right-middle',
    hand: 'right',
    color: '#FBBF24',
    emoji: '🌴',
  },
  'த': {
    char: 'த',
    name: 'தகரம்',
    wordTa: 'தாமரை',
    wordEn: 'Lotus',
    pronunciation: 'Tha as in Thunder / தாமரை',
    code: 'KeyL',
    charKey: 'l',
    finger: 'right-ring',
    hand: 'right',
    color: '#A78BFA',
    emoji: '🪷',
  },
};

/**
 * 10 Progressive Lessons designed for 4-6 year olds:
 * Predictable pattern: Look (Meet) -> Find (Key) -> Type (Letter) -> Celebrate -> Next
 */
export const KIDS_CURRICULUM: KidLesson[] = [
  // ── Activity 1: First Vowels (அ, ஆ) ──
  {
    id: 'kids-vowels-1',
    stageNumber: 1,
    stageType: 'meet',
    activityKey: 'vowels1',
    icon: '🐿️',
    colorTheme: 'blue',
    targetLetters: ['அ', 'ஆ'],
    steps: [
      { id: 'kv1-1', stageType: 'meet', letter: KID_LETTERS['அ'] },
      { id: 'kv1-2', stageType: 'find', letter: KID_LETTERS['அ'] },
      { id: 'kv1-3', stageType: 'type', letter: KID_LETTERS['அ'] },
      { id: 'kv1-4', stageType: 'meet', letter: KID_LETTERS['ஆ'] },
      { id: 'kv1-5', stageType: 'find', letter: KID_LETTERS['ஆ'] },
      { id: 'kv1-6', stageType: 'type', letter: KID_LETTERS['ஆ'] },
    ],
  },

  // ── Activity 2: Little Friends (இ, ஈ) ──
  {
    id: 'kids-vowels-2',
    stageNumber: 1,
    stageType: 'meet',
    activityKey: 'vowels2',
    icon: '🍃',
    colorTheme: 'yellow',
    targetLetters: ['இ', 'ஈ'],
    steps: [
      { id: 'kv2-1', stageType: 'meet', letter: KID_LETTERS['இ'] },
      { id: 'kv2-2', stageType: 'find', letter: KID_LETTERS['இ'] },
      { id: 'kv2-3', stageType: 'type', letter: KID_LETTERS['இ'] },
      { id: 'kv2-4', stageType: 'meet', letter: KID_LETTERS['ஈ'] },
      { id: 'kv2-5', stageType: 'find', letter: KID_LETTERS['ஈ'] },
      { id: 'kv2-6', stageType: 'type', letter: KID_LETTERS['ஈ'] },
    ],
  },

  // ── Activity 3: Gentle Sounds (உ, ஊ) ──
  {
    id: 'kids-vowels-3',
    stageNumber: 1,
    stageType: 'meet',
    activityKey: 'vowels3',
    icon: '🥣',
    colorTheme: 'orange',
    targetLetters: ['உ', 'ஊ'],
    steps: [
      { id: 'kv3-1', stageType: 'meet', letter: KID_LETTERS['உ'] },
      { id: 'kv3-2', stageType: 'find', letter: KID_LETTERS['உ'] },
      { id: 'kv3-3', stageType: 'type', letter: KID_LETTERS['உ'] },
      { id: 'kv3-4', stageType: 'meet', letter: KID_LETTERS['ஊ'] },
      { id: 'kv3-5', stageType: 'find', letter: KID_LETTERS['ஊ'] },
      { id: 'kv3-6', stageType: 'type', letter: KID_LETTERS['ஊ'] },
    ],
  },

  // ── Activity 4: Playful Sounds (எ, ஏ, ஐ) ──
  {
    id: 'kids-vowels-4',
    stageNumber: 1,
    stageType: 'meet',
    activityKey: 'vowels4',
    icon: '🐭',
    colorTheme: 'mint',
    targetLetters: ['எ', 'ஏ', 'ஐ'],
    steps: [
      { id: 'kv4-1', stageType: 'meet', letter: KID_LETTERS['எ'] },
      { id: 'kv4-2', stageType: 'find', letter: KID_LETTERS['எ'] },
      { id: 'kv4-3', stageType: 'type', letter: KID_LETTERS['எ'] },
      { id: 'kv4-4', stageType: 'meet', letter: KID_LETTERS['ஏ'] },
      { id: 'kv4-5', stageType: 'find', letter: KID_LETTERS['ஏ'] },
      { id: 'kv4-6', stageType: 'type', letter: KID_LETTERS['ஏ'] },
      { id: 'kv4-7', stageType: 'meet', letter: KID_LETTERS['ஐ'] },
      { id: 'kv4-8', stageType: 'find', letter: KID_LETTERS['ஐ'] },
      { id: 'kv4-9', stageType: 'type', letter: KID_LETTERS['ஐ'] },
    ],
  },

  // ── Activity 5: Special Friends (ஒ, ஓ, ஔ, ஃ) ──
  {
    id: 'kids-vowels-5',
    stageNumber: 1,
    stageType: 'meet',
    activityKey: 'vowels5',
    icon: '🐫',
    colorTheme: 'lavender',
    targetLetters: ['ஒ', 'ஓ', 'ஔ', 'ஃ'],
    steps: [
      { id: 'kv5-1', stageType: 'meet', letter: KID_LETTERS['ஒ'] },
      { id: 'kv5-2', stageType: 'find', letter: KID_LETTERS['ஒ'] },
      { id: 'kv5-3', stageType: 'type', letter: KID_LETTERS['ஒ'] },
      { id: 'kv5-4', stageType: 'meet', letter: KID_LETTERS['ஓ'] },
      { id: 'kv5-5', stageType: 'find', letter: KID_LETTERS['ஓ'] },
      { id: 'kv5-6', stageType: 'type', letter: KID_LETTERS['ஓ'] },
      { id: 'kv5-7', stageType: 'meet', letter: KID_LETTERS['ஔ'] },
      { id: 'kv5-8', stageType: 'find', letter: KID_LETTERS['ஔ'] },
      { id: 'kv5-9', stageType: 'type', letter: KID_LETTERS['ஔ'] },
      { id: 'kv5-10', stageType: 'meet', letter: KID_LETTERS['ஃ'] },
      { id: 'kv5-11', stageType: 'find', letter: KID_LETTERS['ஃ'] },
      { id: 'kv5-12', stageType: 'type', letter: KID_LETTERS['ஃ'] },
    ],
  },

  // ── Activity 6: Home Row Discovery ──
  {
    id: 'kids-home-row',
    stageNumber: 2,
    stageType: 'find',
    activityKey: 'findKeysHome',
    icon: '⌨️',
    colorTheme: 'blue',
    targetLetters: ['அ', 'இ', 'உ', 'க'],
    steps: [
      { id: 'khr-1', stageType: 'find', letter: KID_LETTERS['அ'] },
      { id: 'khr-2', stageType: 'find', letter: KID_LETTERS['இ'] },
      { id: 'khr-3', stageType: 'find', letter: KID_LETTERS['உ'] },
      { id: 'khr-4', stageType: 'find', letter: KID_LETTERS['க'] },
      { id: 'khr-5', stageType: 'type', letter: KID_LETTERS['க'] },
    ],
  },

  // ── Activity 7: Mighty Letters (க, ப) ──
  {
    id: 'kids-consonants-1',
    stageNumber: 3,
    stageType: 'type',
    activityKey: 'typeConsonants1',
    icon: '⚽',
    colorTheme: 'mint',
    targetLetters: ['க', 'ப'],
    steps: [
      { id: 'kc1-1', stageType: 'meet', letter: KID_LETTERS['க'] },
      { id: 'kc1-2', stageType: 'find', letter: KID_LETTERS['க'] },
      { id: 'kc1-3', stageType: 'type', letter: KID_LETTERS['க'] },
      { id: 'kc1-4', stageType: 'meet', letter: KID_LETTERS['ப'] },
      { id: 'kc1-5', stageType: 'find', letter: KID_LETTERS['ப'] },
      { id: 'kc1-6', stageType: 'type', letter: KID_LETTERS['ப'] },
    ],
  },

  // ── Activity 8: Friendly Consonants (ம, த) ──
  {
    id: 'kids-consonants-2',
    stageNumber: 3,
    stageType: 'type',
    activityKey: 'typeConsonants2',
    icon: '🌴',
    colorTheme: 'yellow',
    targetLetters: ['ம', 'த'],
    steps: [
      { id: 'kc2-1', stageType: 'meet', letter: KID_LETTERS['ம'] },
      { id: 'kc2-2', stageType: 'find', letter: KID_LETTERS['ம'] },
      { id: 'kc2-3', stageType: 'type', letter: KID_LETTERS['ம'] },
      { id: 'kc2-4', stageType: 'meet', letter: KID_LETTERS['த'] },
      { id: 'kc2-5', stageType: 'find', letter: KID_LETTERS['த'] },
      { id: 'kc2-6', stageType: 'type', letter: KID_LETTERS['த'] },
    ],
  },

  // ── Activity 9: Repeat & Remember (Memory Mix) ──
  {
    id: 'kids-repeat-1',
    stageNumber: 4,
    stageType: 'repeat',
    activityKey: 'repeatMix',
    icon: '🧠',
    colorTheme: 'lavender',
    targetLetters: ['அ', 'ஆ', 'இ', 'க', 'ப'],
    steps: [
      { id: 'kr1-1', stageType: 'type', letter: KID_LETTERS['அ'] },
      { id: 'kr1-2', stageType: 'type', letter: KID_LETTERS['ஆ'] },
      { id: 'kr1-3', stageType: 'type', letter: KID_LETTERS['இ'] },
      { id: 'kr1-4', stageType: 'type', letter: KID_LETTERS['க'] },
      { id: 'kr1-5', stageType: 'type', letter: KID_LETTERS['ப'] },
    ],
  },

  // ── Activity 10: Balloon Pop Typing Game! ──
  {
    id: 'kids-game-1',
    stageNumber: 5,
    stageType: 'game',
    activityKey: 'balloonGame',
    icon: '🎈',
    colorTheme: 'orange',
    targetLetters: ['அ', 'ஆ', 'இ', 'க', 'ப', 'ம'],
    steps: [
      { id: 'kg1-1', stageType: 'game', letter: KID_LETTERS['அ'] },
      { id: 'kg1-2', stageType: 'game', letter: KID_LETTERS['ஆ'] },
      { id: 'kg1-3', stageType: 'game', letter: KID_LETTERS['இ'] },
      { id: 'kg1-4', stageType: 'game', letter: KID_LETTERS['க'] },
      { id: 'kg1-5', stageType: 'game', letter: KID_LETTERS['ப'] },
      { id: 'kg1-6', stageType: 'game', letter: KID_LETTERS['ம'] },
    ],
  },
];

export function getKidLessonById(id: string): KidLesson | undefined {
  return KIDS_CURRICULUM.find((l) => l.id === id);
}

export function getNextKidLesson(currentId: string): KidLesson | undefined {
  const idx = KIDS_CURRICULUM.findIndex((l) => l.id === currentId);
  if (idx === -1 || idx >= KIDS_CURRICULUM.length - 1) return undefined;
  return KIDS_CURRICULUM[idx + 1];
}

export function getAllKidLetters(): KidLetterInfo[] {
  return Object.values(KID_LETTERS);
}
