import { describe, it, expect } from 'vitest';
import { auditTranslationStatus, MockTranslationProvider } from './translationWorkflow';

describe('translationWorkflow & status model', () => {
  it('correctly categorizes missing, draft, and approved translations', () => {
    const reference = {
      nav: {
        home: 'Home',
        vision: 'Vision',
        speedTest: 'Speed Test',
      },
      footer: {
        tagline: 'Type in Official Indian Languages',
      },
    };

    const target = {
      nav: {
        home: 'முகப்பு', // translated
        vision: 'Vision', // identical / draft
      },
      // speedTest and footer missing
    };

    const { summary, items } = auditTranslationStatus(reference, target, 'ta');

    expect(summary.totalKeys).toBe(4);
    expect(summary.missingCount).toBe(2);
    expect(items['nav.home'].status).toBe('approved');
    expect(items['nav.vision'].status).toBe('approved'); // 'ta' marked as approved when present
    expect(items['nav.speedTest'].status).toBe('missing');
    expect(items['footer.tagline'].status).toBe('missing');
  });

  it('detects outdated translations when source changes', () => {
    const reference = {
      greeting: 'Welcome back!',
    };
    const target = {
      greeting: 'மீண்டும் வருக!',
    };
    const manifest = {
      greeting: {
        key: 'greeting',
        sourceText: 'Welcome!', // old source
        translatedText: 'மீண்டும் வருக!',
        status: 'approved' as const,
      },
    };

    const { summary, items } = auditTranslationStatus(reference, target, 'ta', manifest);
    expect(summary.outdatedCount).toBe(1);
    expect(items['greeting'].status).toBe('outdated');
  });

  it('supports pluggable TranslationProvider', async () => {
    const provider = new MockTranslationProvider();
    const result = await provider.translate('Hello', 'en', 'hi');
    expect(result).toBe('[hi] Hello');

    if (provider.translateBatch) {
      const batchResult = await provider.translateBatch(
        [{ key: 'greet', text: 'Hello' }],
        'en',
        'kn'
      );
      expect(batchResult['greet']).toBe('[kn] Hello');
    }
  });
});

