/**
 * translationStatus.ts
 *
 * Defines the translation status lifecycle and metadata models
 * for community, AI-assisted, and administrative translation management.
 */

export type TranslationStatus =
  | 'missing'     // Key exists in English reference but absent in target
  | 'draft'       // Machine/AI-generated or automated initial translation
  | 'in_review'   // Awaiting native speaker or community verification
  | 'approved'    // Reviewed and approved for production
  | 'outdated';   // English source updated after target was approved

export interface TranslationItemMetadata {
  key: string;
  sourceText: string;
  translatedText: string;
  status: TranslationStatus;
  updatedAt?: string;
  reviewedBy?: string;
  notes?: string;
}

export interface NamespaceTranslationManifest {
  language: string;
  namespace: string;
  version: string;
  totalKeys: number;
  approvedCount: number;
  draftCount: number;
  missingCount: number;
  outdatedCount: number;
  items: Record<string, TranslationItemMetadata>;
}

export interface TranslationStatusSummary {
  language: string;
  totalKeys: number;
  completionPercentage: number;
  missingCount: number;
  draftCount: number;
  approvedCount: number;
  outdatedCount: number;
}

