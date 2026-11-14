/**
 * translationWorkflow.ts
 *
 * Implements workflow engines, pluggable translation provider contracts,
 * and parity auditing for multi-language scaling.
 */

import { TranslationStatus, TranslationItemMetadata, TranslationStatusSummary } from './translationStatus';

/**
 * Pluggable Translation Provider interface.
 * Can be backed by Gemini API, Google Translate, Anthropic API, or human translation memory.
 */
export interface TranslationProvider {
  name: string;
  translate(text: string, fromLang: string, toLang: string, context?: string): Promise<string>;
  translateBatch?(
    items: Array<{ key: string; text: string; context?: string }>,
    fromLang: string,
    toLang: string
  ): Promise<Record<string, string>>;
}

/**
 * Mock/Dry-Run AI Translation Provider for offline testing and validation
 */
export class MockTranslationProvider implements TranslationProvider {
  name = 'MockAIProvider';

  async translate(text: string, _fromLang: string, toLang: string): Promise<string> {
    return `[${toLang}] ${text}`;
  }

  async translateBatch(
    items: Array<{ key: string; text: string; context?: string }>,
    _fromLang: string,
    toLang: string
  ): Promise<Record<string, string>> {
    const result: Record<string, string> = {};
    for (const item of items) {
      result[item.key] = `[${toLang}] ${item.text}`;
    }
    return result;
  }
}

/**
 * Audits a target dictionary against an authoritative reference dictionary.
 */
export function auditTranslationStatus(
  referenceDict: Record<string, unknown>,
  targetDict: Record<string, unknown>,
  languageCode: string,
  existingManifest?: Record<string, TranslationItemMetadata>
): {
  summary: TranslationStatusSummary;
  items: Record<string, TranslationItemMetadata>;
} {
  const items: Record<string, TranslationItemMetadata> = {};
  let totalKeys = 0;
  let approvedCount = 0;
  let draftCount = 0;
  let missingCount = 0;
  let outdatedCount = 0;

  function traverse(refObj: Record<string, unknown>, targetObj: Record<string, unknown>, prefix = '') {
    for (const key of Object.keys(refObj)) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      const refVal = refObj[key];
      const targetVal = targetObj ? targetObj[key] : undefined;

      if (typeof refVal === 'object' && refVal !== null && !Array.isArray(refVal)) {
        traverse(refVal as Record<string, unknown>, (targetVal as Record<string, unknown>) || {}, fullKey);
      } else if (typeof refVal === 'string') {
        totalKeys++;
        const existing = existingManifest ? existingManifest[fullKey] : undefined;

        let status: TranslationStatus;
        let translatedText = '';

        if (targetVal === undefined || targetVal === null || targetVal === '') {
          status = 'missing';
          translatedText = '';
          missingCount++;
        } else if (existing?.status) {
          status = existing.status;
          translatedText = String(targetVal);
          if (existing.sourceText && existing.sourceText !== refVal) {
            status = 'outdated';
            outdatedCount++;
          } else if (status === 'approved') {
            approvedCount++;
          } else if (status === 'draft') {
            draftCount++;
          } else {
            draftCount++;
          }
        } else {
          // If already translated and no manifest, treat as approved if different or ta, else draft
          translatedText = String(targetVal);
          if (translatedText !== refVal || languageCode === 'ta' || languageCode === 'en') {
            status = 'approved';
            approvedCount++;
          } else {
            status = 'draft';
            draftCount++;
          }
        }

        items[fullKey] = {
          key: fullKey,
          sourceText: refVal,
          translatedText,
          status,
          updatedAt: existing?.updatedAt || new Date().toISOString(),
          reviewedBy: existing?.reviewedBy,
          notes: existing?.notes,
        };
      }
    }
  }

  traverse(referenceDict, targetDict);

  const completionPercentage = totalKeys > 0 ? Math.round((approvedCount / totalKeys) * 100) : 0;

  return {
    summary: {
      language: languageCode,
      totalKeys,
      completionPercentage,
      missingCount,
      draftCount,
      approvedCount,
      outdatedCount,
    },
    items,
  };
}
