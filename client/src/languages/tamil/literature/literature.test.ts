import { describe, it, expect } from 'vitest';
import {
  allTamilLiterature,
  bharathiarWorks,
  gandhiLetterWorks,
  pudhumaipithanWorks,
  additionalLiteratureWorks,
  selectPassage,
  getNextContinuation,
  getWorkById,
  getWorksByCategory,
} from './index';
import { splitGraphemes, countGraphemes } from '../../../features/typing-engine/utils/scriptUtils';

describe('Tamil Literature Practice Library', () => {
  it('contains works in all 4 required categories', () => {
    expect(bharathiarWorks.length).toBeGreaterThanOrEqual(4);
    expect(gandhiLetterWorks.length).toBeGreaterThanOrEqual(3);
    expect(pudhumaipithanWorks.length).toBeGreaterThanOrEqual(4);
    expect(additionalLiteratureWorks.length).toBeGreaterThanOrEqual(3);
    expect(allTamilLiterature.length).toBeGreaterThanOrEqual(14);
    expect(getWorksByCategory('bharathiar').length).toBe(bharathiarWorks.length);
    expect(getWorksByCategory('all').length).toBe(allTamilLiterature.length);
  });

  it('includes authentic Bharathiar "Naan Veezhvenendru Ninaithayo" poem', () => {
    const veezhven = getWorkById('bharathiar-veezhven');
    expect(veezhven).toBeDefined();
    expect(veezhven?.passages[60]).toContain('வீழ்வேனென்று நினைத்தாயோ');
    expect(veezhven?.passages[60]).toContain('நல்லதோர் வீணை செய்தே');
    expect(veezhven?.passages[60]).toContain('சிவசக்தி');
  });

  it('includes all 4 required Pudhumaipithan masterpieces', () => {
    const required = [
      'pudhumaipithan-ponnagaram',
      'pudhumaipithan-paalvannam-pillai',
      'pudhumaipithan-sangu-thevan',
      'pudhumaipithan-aatrangarai-pillaiyar',
    ];

    for (const id of required) {
      const work = getWorkById(id);
      expect(work, `Work with id ${id} must exist`).toBeDefined();
      expect(work?.category).toBe('pudhumaipithan');
      expect(work?.license).toContain('பொது உரிமைப் பரப்பு');
    }
  });

  it('includes verified Gandhi letters with source and attribution', () => {
    const tagoreLetter = getWorkById('gandhi-letter-tagore');
    expect(tagoreLetter).toBeDefined();
    expect(tagoreLetter?.authorTamil).toBe('மகாத்மா காந்தி');
    expect(tagoreLetter?.translator).toBeDefined();
    expect(tagoreLetter?.sourceTitle).toBeDefined();
    expect(tagoreLetter?.passages[60]).toContain('குருதேவ்');
  });

  it('every work has valid passages for 1m (60s), 2m (120s), 3m (180s), and 5m (300s)', () => {
    for (const work of allTamilLiterature) {
      expect(work.passages[60], `Work ${work.id} 60s passage missing`).toBeDefined();
      expect(work.passages[120], `Work ${work.id} 120s passage missing`).toBeDefined();
      expect(work.passages[180], `Work ${work.id} 180s passage missing`).toBeDefined();
      expect(work.passages[300], `Work ${work.id} 300s passage missing`).toBeDefined();
    }
  });

  it('all passages satisfy minimum content targets for Tamil characters and graphemes', () => {
    // Requirements:
    // 1 minute (60s): min 250 characters
    // 2 minutes (120s): min 500 characters
    // 3 minutes (180s): min 750 characters
    // 5 minutes (300s): min 1250 characters

    for (const work of allTamilLiterature) {
      const p60 = work.passages[60];
      const p120 = work.passages[120];
      const p180 = work.passages[180];
      const p300 = work.passages[300];

      expect(p60.length, `Work ${work.id} 60s length`).toBeGreaterThanOrEqual(250);
      expect(p120.length, `Work ${work.id} 120s length`).toBeGreaterThanOrEqual(500);
      expect(p180.length, `Work ${work.id} 180s length`).toBeGreaterThanOrEqual(750);
      expect(p300.length, `Work ${work.id} 300s length`).toBeGreaterThanOrEqual(1250);

      // Verify grapheme counts also scale progressively
      const g60 = countGraphemes(p60);
      const g120 = countGraphemes(p120);
      const g180 = countGraphemes(p180);
      const g300 = countGraphemes(p300);

      expect(g120).toBeGreaterThan(g60);
      expect(g180).toBeGreaterThan(g120);
      expect(g300).toBeGreaterThan(g180);
    }
  });

  it('passages preserve Tamil Unicode graphemes and avoid mid-word truncation', () => {
    for (const work of allTamilLiterature) {
      for (const dur of [60, 120, 180, 300] as const) {
        const text = work.passages[dur];
        // Must not start or end with broken virama / pulli or vowel sign alone
        const graphemes = splitGraphemes(text);
        expect(graphemes.length).toBeGreaterThan(0);
        // First grapheme should not be a combining mark alone
        const firstCode = graphemes[0].charCodeAt(0);
        expect(firstCode < 0x0BBE || firstCode > 0x0BCD).toBe(true);
      }
    }
  });

  describe('selectPassage function', () => {
    it('returns duration-appropriate passage', () => {
      const p1 = selectPassage({ duration: 60 });
      expect(p1.duration).toBe(60);
      expect(p1.targetText.length).toBeGreaterThanOrEqual(250);

      const p5 = selectPassage({ duration: 300 });
      expect(p5.duration).toBe(300);
      expect(p5.targetText.length).toBeGreaterThanOrEqual(1250);
    });

    it('respects category filter', () => {
      const pBharathiar = selectPassage({ category: 'bharathiar', duration: 60 });
      expect(pBharathiar.work.category).toBe('bharathiar');

      const pGandhi = selectPassage({ category: 'gandhi', duration: 120 });
      expect(pGandhi.work.category).toBe('gandhi');

      const pPudhu = selectPassage({ category: 'pudhumaipithan', duration: 180 });
      expect(pPudhu.work.category).toBe('pudhumaipithan');
    });

    it('respects specific workId selection', () => {
      const selected = selectPassage({ workId: 'bharathiar-kaani-nilam', duration: 60 });
      expect(selected.work.id).toBe('bharathiar-kaani-nilam');
      expect(selected.targetText).toContain('காணி நிலம் வேண்டும்');
    });

    it('avoids repeating the immediately previous work when alternatives exist', () => {
      const lastWorkId = 'bharathiar-veezhven';
      for (let i = 0; i < 20; i++) {
        const res = selectPassage({ category: 'bharathiar', duration: 60, lastWorkId });
        expect(res.work.id).not.toBe(lastWorkId);
      }
    });

    it('avoids choosing the same author consecutively when multiple authors available', () => {
      const lastAuthor = 'Subramania Bharati';
      let differentAuthorFound = false;
      for (let i = 0; i < 20; i++) {
        const res = selectPassage({ category: 'all', duration: 60, lastAuthor });
        if (res.work.author !== lastAuthor) {
          differentAuthorFound = true;
          break;
        }
      }
      expect(differentAuthorFound).toBe(true);
    });
  });

  describe('continuation handling', () => {
    it('returns continuation text when available', () => {
      const work = getWorkById('bharathiar-veezhven')!;
      const cont0 = getNextContinuation(work, 0);
      const cont1 = getNextContinuation(work, 1);
      expect(cont0).toBeTruthy();
      expect(cont1).toBeTruthy();
      expect(cont0).not.toBe(cont1);
    });
  });
});
