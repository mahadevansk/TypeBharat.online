import type { LanguageDefinition, KeyboardLayout } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Tamil 99 Keyboard Layout
// Standard Tamil 99 layout as defined by the Tamil Nadu government
// Reference: https://www.tamilvu.org/ta/library-l1110-html-l11101-238193
// ─────────────────────────────────────────────────────────────────────────────

export const tamil99Layout: KeyboardLayout = {
  id: 'tamil-99',
  name: 'Tamil 99',
  language: 'ta',
  version: '1.0.0',
  rows: [
    [
      { key: 'q', normal: 'ஆ', shift: '' },
      { key: 'w', normal: 'ஈ', shift: '' },
      { key: 'e', normal: 'ஊ', shift: '' },
      { key: 'r', normal: 'ஐ', shift: '' },
      { key: 't', normal: 'ஏ', shift: '' },
      { key: 'y', normal: 'ள', shift: 'ழ' },
      { key: 'u', normal: 'ற', shift: 'ர' },
      { key: 'i', normal: 'ன', shift: 'ண' },
      { key: 'o', normal: 'ட', shift: 'ஶ' },
      { key: 'p', normal: 'ஞ', shift: 'ஜ' },
    ],
    [
      { key: 'a', normal: 'ா', shift: '' },
      { key: 's', normal: 'ி', shift: 'ீ' },
      { key: 'd', normal: 'ு', shift: 'ூ' },
      { key: 'f', normal: '்', shift: 'ஃ' },
      { key: 'g', normal: 'ெ', shift: 'ே' },
      { key: 'h', normal: 'க', shift: 'ங' },
      { key: 'j', normal: 'ப', shift: 'ம' },
      { key: 'k', normal: 'த', shift: 'ந' },
      { key: 'l', normal: 'ட', shift: 'ண' },
    ],
    [
      { key: 'z', normal: 'ஔ', shift: '' },
      { key: 'x', normal: 'ஓ', shift: '' },
      { key: 'c', normal: 'அ', shift: 'ஆ' },
      { key: 'v', normal: 'இ', shift: 'ஈ' },
      { key: 'b', normal: 'உ', shift: 'ஊ' },
      { key: 'n', normal: 'வ', shift: 'ல' },
      { key: 'm', normal: 'ய', shift: 'ர' },
    ],
  ],
  mappings: {
    // Row 1 — normal
    'q': 'ஆ', 'w': 'ஈ', 'e': 'ஊ', 'r': 'ஐ', 't': 'ஏ',
    'y': 'ள', 'u': 'ற', 'i': 'ன', 'o': 'ட', 'p': 'ஞ',
    // Row 1 — shift
    'Y': 'ழ', 'U': 'ர', 'I': 'ண', 'O': 'ஶ', 'P': 'ஜ',
    // Row 2 — normal
    'a': 'ா', 's': 'ி', 'd': 'ு', 'f': '்', 'g': 'ெ',
    'h': 'க', 'j': 'ப', 'k': 'த', 'l': 'ட',
    // Row 2 — shift
    'S': 'ீ', 'D': 'ூ', 'F': 'ஃ', 'G': 'ே', 'H': 'ங',
    'J': 'ம', 'K': 'ந', 'L': 'ண',
    // Row 3 — normal
    'z': 'ஔ', 'x': 'ஓ', 'c': 'அ', 'v': 'இ', 'b': 'உ', 'n': 'வ', 'm': 'ய',
    // Row 3 — shift
    'C': 'ஆ', 'V': 'ஈ', 'B': 'ஊ', 'N': 'ல', 'M': 'ர',
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Legacy export aliases — preserves backward compatibility for
// existing imports from '@languages/tamil/tamilKeyboard'
// ─────────────────────────────────────────────────────────────────────────────

/** @deprecated Import from '@languages/tamil' instead */
export const tamilKeyboardLayout99 = {
  row1: tamil99Layout.rows[0].map(k => ({ key: k.key, tamil: k.normal, shift: k.shift ?? '' })),
  row2: tamil99Layout.rows[1].map(k => ({ key: k.key, tamil: k.normal, shift: k.shift ?? '' })),
  row3: tamil99Layout.rows[2].map(k => ({ key: k.key, tamil: k.normal, shift: k.shift ?? '' })),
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
    'தமிழ் ஒரு பழமையான மொழி',
    'நான் தினமும் பள்ளிக்கு செல்கிறேன்',
    'இந்தியா ஒரு பெரிய நாடு',
    'நான் புத்தகம் படிக்க விரும்புகிறேன்',
    'தமிழ்நாடு என்னுடைய சொந்த மண்',
    'கல்வி மனிதனின் வாழ்க்கையில் முக்கியமானது',
    'நட்பு என்பது வாழ்வின் அழகு',
    'உழைப்பே வெற்றியின் திறவுகோல்',
  ],
  practiceTexts: [
    { id: 'ta-b1', level: 'beginner', title: 'Vowels Practice', text: 'அ ஆ இ ஈ உ ஊ' },
    { id: 'ta-b2', level: 'beginner', title: 'Basic Consonants', text: 'க ங ச ஞ ட ண த ந ப ம' },
    { id: 'ta-i1', level: 'intermediate', title: 'Simple Sentence', text: 'என் பெயர் என்ன' },
    { id: 'ta-i2', level: 'intermediate', title: 'Common Phrase', text: 'நான் தமிழ் படிக்கிறேன்' },
    { id: 'ta-a1', level: 'advanced', title: 'Famous Quote', text: 'யாமறிந்த மொழிகளிலே தமிழ்மொழி போல் இனிதாவது எங்கும் காணோம்' },
    { id: 'ta-a2', level: 'advanced', title: 'Complex Sentence', text: 'தமிழ் தாய்வழி மொழி என்பது பெருமையாக கருதப்படுகிறது' },
  ],
};

/** @deprecated Use practiceTexts from tamilLanguage.practiceTexts */
export const practiceTexts = tamilLanguage.practiceTexts;
/** @deprecated Use speedTestTexts from tamilLanguage.speedTestTexts */
export const speedTestTexts = tamilLanguage.speedTestTexts;
