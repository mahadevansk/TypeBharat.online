import React from 'react';
import { Languages } from 'lucide-react';
import { useTranslation } from '@shared/i18n';

interface UiLanguageSelectorProps {
  className?: string;
  showIcon?: boolean;
  size?: 'sm' | 'md';
}

export const UiLanguageSelector: React.FC<UiLanguageSelectorProps> = ({
  className = '',
  showIcon = true,
  size = 'sm',
}) => {
  const { language, setLanguage, t } = useTranslation();

  const isSmall = size === 'sm';

  return (
    <div
      role="radiogroup"
      aria-label={t('nav.selectUiLanguage')}
      className={`inline-flex items-center gap-0.5 p-0.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-800/90 select-none ${className}`}
    >
      {showIcon && (
        <span className="pl-2 pr-1 text-slate-400 dark:text-slate-500 hidden sm:inline-flex items-center" aria-hidden="true">
          <Languages size={14} />
        </span>
      )}

      {/* English option */}
      <button
        type="button"
        id="btn-ui-lang-en"
        role="radio"
        aria-checked={language === 'en'}
        onClick={() => setLanguage('en')}
        className={`
          flex-1 sm:flex-initial text-center rounded-full font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500/40
          ${isSmall ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'}
          ${
            language === 'en'
              ? 'bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-400 font-bold shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }
        `}
      >
        English
      </button>

      {/* Tamil option */}
      <button
        type="button"
        id="btn-ui-lang-ta"
        role="radio"
        aria-checked={language === 'ta'}
        onClick={() => setLanguage('ta')}
        className={`
          flex-1 sm:flex-initial text-center rounded-full font-tamil font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500/40
          ${isSmall ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'}
          ${
            language === 'ta'
              ? 'bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-400 font-bold shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }
        `}
      >
        தமிழ்
      </button>
    </div>
  );
};

export default UiLanguageSelector;
