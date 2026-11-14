/**
 * Educational & Long-form Content Type Definitions
 */

export interface FounderVisionContent {
  meta: {
    title: string;
    description: string;
  };
  header: {
    badge: string;
    title: string;
    subtitle: string;
  };
  founderLetter: {
    title: string;
    byline: string;
    introGreeting: string;
    introLead: string;
    paragraphsBeforeDiagram: string[];
    paragraphsAfterDiagram: string[];
    paragraphBelowDiagram?: string;
    journeySection?: {
      title: string;
      paragraphs: string[];
    };
    dreamSection: {
      title: string;
      paragraphs: string[];
    };
    aiOpenSourceSection: {
      title: string;
      paragraphs: string[];
    };
    highlightQuote: string;
    signoff: {
      salutation: string;
      author: string;
      authorNote: string;
      initiative: string;
    };
  };
  aboutTamil99: {
    title: string;
    subtitle: string;
    description: string;
    vowelsLabel: string;
    vowelsDesc: string;
    consonantsLabel: string;
    consonantsDesc: string;
    standardBadge: string;
    startTutorialBtn: string;
  };
  benefits: {
    title: string;
    subtitle: string;
    description: string;
    items: Array<{
      title: string;
      description: string;
    }>;
    badge: string;
    speedTestBtn: string;
  };
  osGuideHeader: {
    badge: string;
    title: string;
    subtitle: string;
    advisoryNote: string;
  };
  cta: {
    title: string;
    description: string;
    startLearningBtn: string;
    speedTestBtn: string;
  };
}

export interface OSGuideItem {
  id: 'windows' | 'mac' | 'linux';
  title: string;
  nativeTitle: string;
  shortcut?: string;
  steps: string[];
}

export interface OSGuidesContent {
  windows: OSGuideItem;
  mac: OSGuideItem;
  linux: OSGuideItem;
}

