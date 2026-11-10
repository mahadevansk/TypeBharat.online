import React from 'react';
import { SiteLanguageSelector } from './SiteLanguageSelector';

interface UiLanguageSelectorProps {
  className?: string;
  showIcon?: boolean;
  size?: 'sm' | 'md';
}

/**
 * UiLanguageSelector / SiteLanguageSelector
 * Globe-style interface language selector for TypeBharat.
 */
export const UiLanguageSelector: React.FC<UiLanguageSelectorProps> = ({
  className = '',
  size = 'sm',
}) => {
  return <SiteLanguageSelector className={className} isMobile={size === 'md'} />;
};

export default UiLanguageSelector;
export { SiteLanguageSelector };
