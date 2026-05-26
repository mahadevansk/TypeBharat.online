import type { LanguageDefinition, KeyboardLayout } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Kannada KGP Keyboard Layout
// Karnataka Government Prescribed (KGP) layout for Kannada script
// Reference: https://www.karnataka.gov.in
// ─────────────────────────────────────────────────────────────────────────────

export const kannadaKgpLayout: KeyboardLayout = {
  id: 'kannada-kgp',
  name: 'Kannada KGP',
  language: 'kn',
  version: '1.0.0',
  rows: [
    // Row 1
    [
      { key: 'q', normal: 'ೌ', shift: 'ಔ' },
      { key: 'w', normal: 'ೈ', shift: 'ಐ' },
      { key: 'e', normal: 'ಾ', shift: 'ಆ' },
      { key: 'r', normal: 'ೀ', shift: 'ಈ' },
      { key: 't', normal: 'ೂ', shift: 'ಊ' },
      { key: 'y', normal: 'ಬ', shift: 'ಭ' },
      { key: 'u', normal: 'ಹ', shift: 'ಙ' },
      { key: 'i', normal: 'ಗ', shift: 'ಘ' },
      { key: 'o', normal: 'ದ', shift: 'ಧ' },
      { key: 'p', normal: 'ಜ', shift: 'ಝ' },
    ],
    // Row 2
    [
      { key: 'a', normal: 'ೊ', shift: 'ಒ' },
      { key: 's', normal: 'ೆ', shift: 'ಎ' },
      { key: 'd', normal: '್', shift: 'ಅ' },
      { key: 'f', normal: 'ಿ', shift: 'ಇ' },
      { key: 'g', normal: 'ು', shift: 'ಉ' },
      { key: 'h', normal: 'ಪ', shift: 'ಫ' },
      { key: 'j', normal: 'ರ', shift: 'ಱ' },
      { key: 'k', normal: 'ಕ', shift: 'ಖ' },
      { key: 'l', normal: 'ತ', shift: 'ಥ' },
    ],
    // Row 3
    [
      { key: 'z', normal: 'ಂ', shift: 'ಃ' },
      { key: 'x', normal: 'ಳ', shift: 'ೞ' },
      { key: 'c', normal: 'ಮ', shift: 'ಣ' },
      { key: 'v', normal: 'ನ', shift: 'ಞ' },
      { key: 'b', normal: 'ವ', shift: 'ಶ' },
      { key: 'n', normal: 'ಲ', shift: 'ಷ' },
      { key: 'm', normal: 'ಸ', shift: 'ಚ' },
    ],
  ],
  mappings: {
    // Row 1 normal
    'q': 'ೌ', 'w': 'ೈ', 'e': 'ಾ', 'r': 'ೀ', 't': 'ೂ',
    'y': 'ಬ', 'u': 'ಹ', 'i': 'ಗ', 'o': 'ದ', 'p': 'ಜ',
    // Row 1 shift
    'Q': 'ಔ', 'W': 'ಐ', 'E': 'ಆ', 'R': 'ಈ', 'T': 'ಊ',
    'Y': 'ಭ', 'U': 'ಙ', 'I': 'ಘ', 'O': 'ಧ', 'P': 'ಝ',
    // Row 2 normal
    'a': 'ೊ', 's': 'ೆ', 'd': '್', 'f': 'ಿ', 'g': 'ು',
    'h': 'ಪ', 'j': 'ರ', 'k': 'ಕ', 'l': 'ತ',
    // Row 2 shift
    'A': 'ಒ', 'S': 'ಎ', 'D': 'ಅ', 'F': 'ಇ', 'G': 'ಉ',
    'H': 'ಫ', 'J': 'ಱ', 'K': 'ಖ', 'L': 'ಥ',
    // Row 3 normal
    'z': 'ಂ', 'x': 'ಳ', 'c': 'ಮ', 'v': 'ನ', 'b': 'ವ', 'n': 'ಲ', 'm': 'ಸ',
    // Row 3 shift
    'Z': 'ಃ', 'X': 'ೞ', 'C': 'ಣ', 'V': 'ಞ', 'B': 'ಶ', 'N': 'ಷ', 'M': 'ಚ',
  },
};

export const kannadaLanguage: LanguageDefinition = {
  code: 'kn',
  name: 'Kannada',
  nativeName: 'ಕನ್ನಡ',
  fontFamily: "'Noto Sans Kannada', 'Tunga', system-ui",
  fontClass: 'font-kannada',
  layout: kannadaKgpLayout,
  speedTestTexts: [
    'ಕನ್ನಡ ನಮ್ಮ ಮಾತೃಭಾಷೆ',
    'ಭಾರತ ಒಂದು ಮಹಾನ್ ದೇಶ',
    'ನಾನು ಪ್ರತಿದಿನ ಶಾಲೆಗೆ ಹೋಗುತ್ತೇನೆ',
    'ಕಲಿಕೆ ಜೀವನದ ಅಮೂಲ್ಯ ಆಸ್ತಿ',
    'ಸ್ನೇಹ ಜೀವನದ ಸೌಂದರ್ಯ',
    'ಶ್ರಮ ಯಶಸ್ಸಿನ ಕೀಲಿಕೈ',
    'ನಮ್ಮ ಸಂಸ್ಕೃತಿ ನಮ್ಮ ಹೆಮ್ಮೆ',
    'ಕರ್ನಾಟಕ ಎನ್ನ ತಾಯ್ನಾಡು',
  ],
  practiceTexts: [
    { id: 'kn-b1', level: 'beginner', title: 'Kannada Vowels', text: 'ಅ ಆ ಇ ಈ ಉ ಊ ಎ ಏ ಐ ಒ' },
    { id: 'kn-b2', level: 'beginner', title: 'Basic Consonants', text: 'ಕ ಖ ಗ ಘ ಚ ಛ ಜ ಝ ಟ ಠ' },
    { id: 'kn-i1', level: 'intermediate', title: 'Simple Greeting', text: 'ನಮಸ್ಕಾರ ನೀವು ಹೇಗಿದ್ದೀರಿ' },
    { id: 'kn-i2', level: 'intermediate', title: 'Common Phrase', text: 'ನನ್ನ ಹೆಸರು ಕನ್ನಡ' },
    { id: 'kn-a1', level: 'advanced', title: 'Kuvempu Quote', text: 'ಎಲ್ಲಾದರೂ ಇರು ಎಂತಾದರೂ ಇರು ಎಂದೆಂದಿಗೂ ನೀ ಕನ್ನಡವಾಗಿರು' },
    { id: 'kn-a2', level: 'advanced', title: 'Complex Sentence', text: 'ಕನ್ನಡ ಭಾಷೆ ವಿಶ್ವದ ಅತ್ಯಂತ ಪ್ರಾಚೀನ ಭಾಷೆಗಳಲ್ಲಿ ಒಂದಾಗಿದೆ' },
  ],
};
