/**
 * types.ts — Schema definition for TypeBharat Tamil Literature Library.
 *
 * Designed for maintainability, copyright compliance, and multi-duration typing practice.
 */

export type LiteratureCategory = 'all' | 'bharathiar' | 'gandhi' | 'pudhumaipithan' | 'literature';

export type SpeedTestDuration = 60 | 120 | 180 | 300; // in seconds

export interface LiteratureWork {
  /** Unique stable identifier */
  id: string;
  /** English display title */
  title: string;
  /** Authentic Tamil title */
  titleTamil: string;
  /** Author name in English */
  author: string;
  /** Author name in Tamil */
  authorTamil: string;
  /** Literary category */
  category: 'bharathiar' | 'gandhi' | 'pudhumaipithan' | 'literature';
  /** Difficulty rating */
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  /** Primary text (canonical passage) */
  text: string;
  /** Duration-specific passages tailored to meeting character targets without mid-word cuts */
  passages: {
    60: string;   // 1 minute (target: 400 - 600 characters, min: 250)
    120: string;  // 2 minutes (target: 800 - 1200 characters, min: 500)
    180: string;  // 3 minutes (target: 1200 - 1800 characters, min: 750)
    300: string;  // 5 minutes (target: 2000 - 3000 characters, min: 1250)
  };
  /** Sequential continuations if user types faster than anticipated */
  continuations: string[];
  /** Source URL from public domain repositories (Project Madurai, Tamil Wikisource, etc.) */
  sourceUrl: string;
  /** Source collection name */
  sourceTitle: string;
  /** Translator name (for translated historical documents) */
  translator?: string;
  /** Historical publication date or era */
  publicationDate: string;
  /** License (e.g. Public Domain / Nationalized) */
  license: string;
  /** Explicit attribution statement */
  attribution: string;
  /** Redistribution verification flag */
  verifiedForRedistribution: boolean;
}

export interface PassageSelectionCriteria {
  category?: LiteratureCategory;
  author?: string;
  workId?: string;
  duration: SpeedTestDuration;
  lastWorkId?: string;
  lastAuthor?: string;
}

export interface SelectedPassage {
  work: LiteratureWork;
  targetText: string;
  duration: SpeedTestDuration;
  characterCount: number;
  graphemeCount: number;
}

export interface DurationOption {
  duration: SpeedTestDuration;
  label: string;
  labelTamil: string;
  minChars: number;
  preferred: string;
}

export const DURATION_OPTIONS: DurationOption[] = [
  { duration: 60, label: '1 min', labelTamil: '1 நிமிடம்', minChars: 250, preferred: '400–600' },
  { duration: 120, label: '2 min', labelTamil: '2 நிமிடம்', minChars: 500, preferred: '800–1,200' },
  { duration: 180, label: '3 min', labelTamil: '3 நிமிடம்', minChars: 750, preferred: '1,200–1,800' },
  { duration: 300, label: '5 min', labelTamil: '5 நிமிடம்', minChars: 1250, preferred: '2,000–3,000' },
];
