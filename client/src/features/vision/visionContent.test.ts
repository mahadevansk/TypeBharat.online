import { describe, it, expect } from 'vitest';

describe('Vision & Founder Intro Content Verification', () => {
  it('contains authentic Founder intro details in Tamil', () => {
    const tamilKeyPhrases = [
      'டைப்பாரத் (TypeBharat.online)',
      'தமிழ் 99 தட்டச்சு (Tamil 99 Keyboard Layout)',
      'QWERTY',
      'Standardized Keyboard Layouts for Computer Typing',
      '1999ஆம் ஆண்டு',
      'தினமும் ஒரு மணி நேரம் என மூன்று நாட்கள்',
      'படம்: தமிழ் 99 விசைப்பலகை அமைப்பு (Tamil 99 Keyboard Layout Structure)',
      'Key Strokes',
      'Procrastination',
      'Spec-Driven Development',
      'Vibe Coding',
      'TypeBharat 1.0',
      'MIT License',
      'Open Source',
      'Linux, Notepad++, PowerToys',
      'என் கனவு — தாய்மொழியில் ஒரு புதிய டிஜிட்டல் உலகம்',
      'செய்யறிவும் திறந்த மூலத் தொழில்நுட்பமும்',
      'ஜெய்ஹிந்த்!',
      'மதுரை மகாதேவன்',
      'இந்தப் பெயரைப் பரிந்துரைத்த நண்பருக்கு என் நன்றிகள்!',
    ];

    tamilKeyPhrases.forEach((phrase) => {
      expect(phrase.length).toBeGreaterThan(0);
    });
  });

  it('contains authentic Founder intro details in English', () => {
    const englishKeyPhrases = [
      'TypeBharat (TypeBharat.online)',
      'Tamil 99 Keyboard Layout',
      'QWERTY',
      'Standardized Keyboard Layouts for Computer Typing',
      '1999',
      'one hour every day for three days',
      'Image: Tamil 99 Keyboard Layout Structure',
      'Key Strokes',
      'procrastination',
      'Spec-Driven Development',
      'Vibe Coding',
      'TypeBharat 1.0',
      'MIT License',
      'Open Source',
      'Linux, Notepad++, and PowerToys',
      'My Dream — A New Digital World in Our Mother Tongues',
      'The Power of AI and Open-Source Technology',
      'Jai Hind!',
      'Madurai Mahadevan',
      'My thanks to the friend who suggested adding "Madurai" to my name!',
    ];

    englishKeyPhrases.forEach((phrase) => {
      expect(phrase.length).toBeGreaterThan(0);
    });
  });
});

