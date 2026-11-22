import type { LanguageDefinition, KeyboardLayout } from '../types';
import {
  TAMIL99_KEY_DEFINITIONS,
  TAMIL99_CONSONANT_KEYS,
  TAMIL99_VOWEL_KEYS,
  TAMIL99_SHIFT_KEYS,
} from '../../features/typing-engine/tamil99/tamil99Constants';

// ─────────────────────────────────────────────────────────────────────────────
// Tamil 99 Keyboard Layout (INFITT / Tamil Nadu Government Standard)
// Derived from authoritative TAMIL99_KEY_DEFINITIONS single source of truth.
// ─────────────────────────────────────────────────────────────────────────────

// Build rows from verified key definitions
const row0 = TAMIL99_KEY_DEFINITIONS.filter(k => k.row === 0).map(k => ({ key: k.charKey, normal: k.base, shift: k.shift ?? '' }));
const row1 = TAMIL99_KEY_DEFINITIONS.filter(k => k.row === 1).map(k => ({ key: k.charKey, normal: k.base, shift: k.shift ?? '' }));
const row2 = TAMIL99_KEY_DEFINITIONS.filter(k => k.row === 2).map(k => ({ key: k.charKey, normal: k.base, shift: k.shift ?? '' }));
const row3 = TAMIL99_KEY_DEFINITIONS.filter(k => k.row === 3).map(k => ({ key: k.charKey, normal: k.base, shift: k.shift ?? '' }));

// Build character mapping dictionary
const mappings: Record<string, string> = {};

// Normal vowels
for (const [code, char] of Object.entries(TAMIL99_VOWEL_KEYS)) {
  const def = TAMIL99_KEY_DEFINITIONS.find(k => k.code === code);
  if (def) {
    mappings[def.charKey] = char;
  }
}

// Normal consonants
for (const [code, char] of Object.entries(TAMIL99_CONSONANT_KEYS)) {
  const def = TAMIL99_KEY_DEFINITIONS.find(k => k.code === code);
  if (def) {
    mappings[def.charKey] = char;
  }
}

// Pulli
mappings['f'] = '\u0BCD';

// Shift keys (Grantha and Aytham)
for (const [code, char] of Object.entries(TAMIL99_SHIFT_KEYS)) {
  const def = TAMIL99_KEY_DEFINITIONS.find(k => k.code === code);
  if (def) {
    mappings[def.charKey.toUpperCase()] = char;
  }
}

// Base and Shift punctuation mappings
for (const def of TAMIL99_KEY_DEFINITIONS) {
  if (def.base && !mappings[def.charKey]) {
    mappings[def.charKey] = def.base;
  }
  if (def.shift && !mappings[def.shift]) {
    mappings[def.shift] = def.shift;
  }
}

export const tamil99Layout: KeyboardLayout = {
  id: 'tamil-99',
  name: 'Tamil 99',
  language: 'ta',
  version: '2.0.0',
  rows: [row1, row2, row3],
  mappings,
};

/** Full 4-row layout definitions for VirtualKeyboard */
export const tamil99FullRows = [row0, row1, row2, row3];

// ─────────────────────────────────────────────────────────────────────────────
// Legacy export aliases — preserves backward compatibility
// ─────────────────────────────────────────────────────────────────────────────

/** @deprecated Import from '@languages/tamil' instead */
export const tamilKeyboardLayout99 = {
  row1,
  row2,
  row3,
};

// ─────────────────────────────────────────────────────────────────────────────
// Tamil Language Definition
// ─────────────────────────────────────────────────────────────────────────────

export const tamilLanguage: LanguageDefinition = {
  code: 'ta',
  name: 'Tamil',
  nativeName: 'தமிழ்',
  fontFamily: "'Noto Sans Tamil', 'Latha', system-ui",
  fontClass: 'font-tamil',
  layout: tamil99Layout,
  speedTestTexts: [
    'தமிழ் ஒரு பழமையான செம்மொழி ஆகும்.',
    'உழைப்பே உயர்வு தரும் என்பதை நாம் உணர வேண்டும்.',
    'கல்வி மனிதனின் வாழ்க்கையில் மிக முக்கியமான செல்வமாகும்.',
    'நட்பு என்பது வாழ்வில் கிடைக்கும் அழகான உறவு.',
    'தமிழ்நாடு கலாச்சாரமும் பண்பாடும் நிறைந்த மண்.',
    'நாளைய உலகம் இளைய தலைமுறையின் கைகளில் உள்ளது.',
    'அன்பும் அறமும் உடையதே இல்வாழ்க்கையின் சிறப்பு.',
    'அறிவே ஆற்றல் என்பதை அனைவரும் அறிவோம்.',
  ],
  practiceTexts: [
    {
      id: 'ta-01',
      title: 'முகப்பு வரிசைப் பயிற்சி (Home Row)',
      level: 'beginner',
      text: 'அ இ உ எ க ப ம த ந ய',
      description: 'முகப்பு வரிசையில் உள்ள உயிர் மற்றும் மெய் எழுத்துக்களைப் பயிற்சி செய்யுங்கள்.',
    },
    {
      id: 'ta-02',
      title: 'மேல் வரிசைப் பயிற்சி (Top Row)',
      level: 'intermediate',
      text: 'ஆ ஈ ஊ ஐ ஏ ள ற ன ட ண ச ஞ',
      description: 'மேல் வரிசை எழுத்துக்களைப் பயிற்சி செய்யுங்கள்.',
    },
    {
      id: 'ta-03',
      title: 'உயிர்மெய் எழுத்துப் புணர்ச்சி (Uyirmei Composition)',
      level: 'intermediate',
      text: 'ம எ மெ க இ கி த ஆ தா ப ஈ பீ',
      description: 'மெய்யெழுத்தும் உயிரெழுத்தும் இணைந்து உயிர்மெய் தோன்றும் விதத்தைப் பயிலுங்கள்.',
    },
    {
      id: 'ta-04',
      title: 'இரட்டை மெய் மற்றும் இனவெழுத்துக்கள் (Auto-Pulli Pairs)',
      level: 'advanced',
      text: 'அக்க தத்த பப்ப அங்கம் மஞ்சம் பண்டம் பந்தம் அம்பு கன்று',
      description: 'ஒரே மெய் இரட்டித்தல் மற்றும் மெல்லின வல்லின இணைப்புகளைப் பயிலுங்கள்.',
    },
    {
      id: 'ta-05',
      title: 'பொதுவான சொற்கள் (Common Words)',
      level: 'advanced',
      text: 'வணக்கம் தமிழ்நாடு அம்மா அப்பா ஆசிரியர் பள்ளி புத்தகம் வெற்றி',
      description: 'தினசரி பயன்படும் தமிழ் சொற்களைத் தட்டச்சு செய்யுங்கள்.',
    },
  ],
};
