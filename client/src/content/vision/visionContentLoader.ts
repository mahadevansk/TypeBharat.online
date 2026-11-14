import type { FounderVisionContent, OSGuidesContent } from '../types';
import enVision from './en.json';
import taVision from './ta.json';
import enOS from '../os-guides/en.json';
import taOS from '../os-guides/ta.json';

const visionDictionaries: Record<string, FounderVisionContent> = {
  en: enVision as FounderVisionContent,
  ta: taVision as FounderVisionContent,
};

const osDictionaries: Record<string, OSGuidesContent> = {
  en: enOS as OSGuidesContent,
  ta: taOS as OSGuidesContent,
};

/** Get founder vision educational content with English fallback */
export function getFounderVisionContent(lang: string): FounderVisionContent {
  return visionDictionaries[lang] || visionDictionaries.en;
}

/** Get OS configuration guide educational content with English fallback */
export function getOSGuidesContent(lang: string): OSGuidesContent {
  return osDictionaries[lang] || osDictionaries.en;
}

