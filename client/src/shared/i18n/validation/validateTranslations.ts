import { en } from '../locales/en';
import { ta } from '../locales/ta';

export interface ValidationResult {
  isValid: boolean;
  totalKeys: number;
  missingInTarget: string[];
  extraInTarget: string[];
  placeholderMismatches: Array<{
    key: string;
    expected: string[];
    found: string[];
  }>;
  emptyKeys: string[];
}

/** Extract all leaf dot-notation keys from a nested object */
export function extractLeafKeys(obj: unknown, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};
  if (!obj || typeof obj !== 'object') return result;

  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(result, extractLeafKeys(v, fullKey));
    } else if (typeof v === 'string') {
      result[fullKey] = v;
    }
  }

  return result;
}

/** Extract `{placeholder}` names from a template string */
export function extractPlaceholders(text: string): string[] {
  const matches = text.match(/\{(\w+)\}/g) || [];
  return matches.map((m) => m.slice(1, -1)).sort();
}

/**
 * Validates a target translation dictionary against a reference (usually English).
 */
export function validateTranslations(
  referenceDict: unknown = en,
  targetDict: unknown = ta
): ValidationResult {
  const refKeys = extractLeafKeys(referenceDict);
  const targetKeys = extractLeafKeys(targetDict);

  const missingInTarget: string[] = [];
  const extraInTarget: string[] = [];
  const placeholderMismatches: ValidationResult['placeholderMismatches'] = [];
  const emptyKeys: string[] = [];

  for (const [key, refVal] of Object.entries(refKeys)) {
    if (!(key in targetKeys)) {
      missingInTarget.push(key);
      continue;
    }

    const targetVal = targetKeys[key];
    if (!targetVal || targetVal.trim() === '') {
      emptyKeys.push(key);
    }

    const refPlaceholders = extractPlaceholders(refVal);
    const targetPlaceholders = extractPlaceholders(targetVal);

    if (refPlaceholders.join(',') !== targetPlaceholders.join(',')) {
      placeholderMismatches.push({
        key,
        expected: refPlaceholders,
        found: targetPlaceholders,
      });
    }
  }

  for (const key of Object.keys(targetKeys)) {
    if (!(key in refKeys)) {
      extraInTarget.push(key);
    }
  }

  const isValid =
    missingInTarget.length === 0 &&
    extraInTarget.length === 0 &&
    placeholderMismatches.length === 0 &&
    emptyKeys.length === 0;

  return {
    isValid,
    totalKeys: Object.keys(refKeys).length,
    missingInTarget,
    extraInTarget,
    placeholderMismatches,
    emptyKeys,
  };
}

