import type { InterpolationParams } from './types';

/**
 * Replaces `{param}` placeholders in a template with matching values from `params`.
 * Preserves 0, false, empty strings, and leaves unmatched placeholders intact.
 */
export function interpolate(template: string, params?: InterpolationParams): string {
  if (!params || !template) return template;

  return template.replace(/\{(\w+)\}/g, (match, paramKey) => {
    if (paramKey in params && params[paramKey] !== undefined && params[paramKey] !== null) {
      return String(params[paramKey]);
    }
    return match;
  });
}

