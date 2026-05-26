import type { LanguageDefinition, KeyboardLayout } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Hindi InScript Keyboard Layout
// Standard InScript layout for Hindi (Devanagari script)
// Reference: https://www.cdac.in/index.aspx?id=mlang_inscript
// ─────────────────────────────────────────────────────────────────────────────

export const hindiInscriptLayout: KeyboardLayout = {
  id: 'hindi-inscript',
  name: 'Hindi InScript',
  language: 'hi',
  version: '1.0.0',
  rows: [
    // Row 1 — top number row (Devanagari digits + common characters)
    [
      { key: 'q', normal: 'ौ', shift: 'ॉ' },
      { key: 'w', normal: 'ै', shift: 'ॅ' },
      { key: 'e', normal: 'ा', shift: 'ा' },
      { key: 'r', normal: 'ी', shift: 'ॄ' },
      { key: 't', normal: 'ू', shift: 'झ' },
      { key: 'y', normal: 'ब', shift: 'ञ' },
      { key: 'u', normal: 'ह', shift: 'ड' },
      { key: 'i', normal: 'ग', shift: 'ढ' },
      { key: 'o', normal: 'द', shift: 'ण' },
      { key: 'p', normal: 'ज', shift: 'ञ' },
    ],
    // Row 2 — home row
    [
      { key: 'a', normal: 'ो', shift: 'ऑ' },
      { key: 's', normal: 'े', shift: 'ऍ' },
      { key: 'd', normal: '्', shift: 'अ' },
      { key: 'f', normal: 'ि', shift: 'आ' },
      { key: 'g', normal: 'ु', shift: 'इ' },
      { key: 'h', normal: 'प', shift: 'उ' },
      { key: 'j', normal: 'र', shift: 'ऋ' },
      { key: 'k', normal: 'क', shift: 'ए' },
      { key: 'l', normal: 'त', shift: 'ऐ' },
    ],
    // Row 3 — bottom row
    [
      { key: 'z', normal: 'ॊ', shift: 'ॆ' },
      { key: 'x', normal: 'ं', shift: 'ँ' },
      { key: 'c', normal: 'म', shift: 'ण' },
      { key: 'v', normal: 'न', shift: 'ऩ' },
      { key: 'b', normal: 'व', shift: 'ऱ' },
      { key: 'n', normal: 'ल', shift: 'ळ' },
      { key: 'm', normal: 'स', shift: 'श' },
    ],
  ],
  mappings: {
    // Row 1 normal
    'q': 'ौ', 'w': 'ै', 'e': 'ा', 'r': 'ी', 't': 'ू',
    'y': 'ब', 'u': 'ह', 'i': 'ग', 'o': 'द', 'p': 'ज',
    // Row 1 shift
    'Q': 'ॉ', 'W': 'ॅ', 'E': 'ा', 'R': 'ॄ', 'T': 'झ',
    'Y': 'ञ', 'U': 'ड', 'I': 'ढ', 'O': 'ण', 'P': 'ञ',
    // Row 2 normal
    'a': 'ो', 's': 'े', 'd': '्', 'f': 'ि', 'g': 'ु',
    'h': 'प', 'j': 'र', 'k': 'क', 'l': 'त',
    // Row 2 shift
    'A': 'ऑ', 'S': 'ऍ', 'D': 'अ', 'F': 'आ', 'G': 'इ',
    'H': 'उ', 'J': 'ऋ', 'K': 'ए', 'L': 'ऐ',
    // Row 3 normal
    'z': 'ॊ', 'x': 'ं', 'c': 'म', 'v': 'न', 'b': 'व', 'n': 'ल', 'm': 'स',
    // Row 3 shift
    'Z': 'ॆ', 'X': 'ँ', 'C': 'ण', 'V': 'ऩ', 'B': 'ऱ', 'N': 'ळ', 'M': 'श',
  },
};

export const hindiLanguage: LanguageDefinition = {
  code: 'hi',
  name: 'Hindi',
  nativeName: 'हिंदी',
  fontFamily: "'Noto Sans Devanagari', 'Mangal', system-ui",
  fontClass: 'font-hindi',
  layout: hindiInscriptLayout,
  speedTestTexts: [
    'हिंदी भारत की राजभाषा है',
    'आज मौसम बहुत अच्छा है',
    'मैं हर दिन स्कूल जाता हूँ',
    'भारत एक महान देश है',
    'शिक्षा जीवन की सबसे बड़ी संपत्ति है',
    'मेहनत सफलता की कुंजी है',
    'दोस्ती जीवन का सबसे सुंदर रिश्ता है',
    'नमस्ते भारत मेरी मातृभूमि है',
  ],
  practiceTexts: [
    { id: 'hi-b1', level: 'beginner', title: 'Hindi Vowels', text: 'अ आ इ ई उ ऊ ए ऐ ओ औ' },
    { id: 'hi-b2', level: 'beginner', title: 'Basic Consonants', text: 'क ख ग घ च छ ज झ ट ठ' },
    { id: 'hi-i1', level: 'intermediate', title: 'Simple Greeting', text: 'नमस्ते आप कैसे हैं' },
    { id: 'hi-i2', level: 'intermediate', title: 'Common Phrase', text: 'मेरा नाम हिंदी है' },
    { id: 'hi-a1', level: 'advanced', title: 'Hindi Proverb', text: 'करत करत अभ्यास के जड़मति होत सुजान' },
    { id: 'hi-a2', level: 'advanced', title: 'Complex Sentence', text: 'हिंदी विश्व की प्राचीनतम भाषाओं में से एक है' },
  ],
};
