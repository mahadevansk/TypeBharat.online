import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useTranslation, type UiLanguage } from '@shared/i18n';

interface SiteLanguageSelectorProps {
  className?: string;
  isMobile?: boolean;
}

const UI_LANGUAGES: { code: UiLanguage; name: string; nativeName: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
];

export const SiteLanguageSelector: React.FC<SiteLanguageSelectorProps> = ({
  className = '',
  isMobile = false,
}) => {
  const { language, setLanguage, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside or Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const handleSelect = useCallback(
    (code: UiLanguage) => {
      setLanguage(code);
      setIsOpen(false);
    },
    [setLanguage]
  );

  const currentLangObj = UI_LANGUAGES.find((l) => l.code === language) ?? UI_LANGUAGES[0];

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* ── Globe Trigger Button ── */}
      <button
        type="button"
        id="btn-site-language-selector"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={t('siteLanguage.selectorLabel', { lang: currentLangObj.nativeName })}
        title={t('siteLanguage.selectorLabel', { lang: currentLangObj.nativeName })}
        className={`
          flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all duration-150 select-none
          text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/40
          ${
            isOpen
              ? 'border-orange-500/80 bg-orange-50/70 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 shadow-sm'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 shadow-sm'
          }
          ${isMobile ? 'w-full justify-between' : ''}
        `}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Globe size={15} className="text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
          <span className={`truncate ${language === 'ta' ? 'font-tamil' : ''}`}>
            {currentLangObj.nativeName}
          </span>
        </div>

        <ChevronDown
          size={13}
          className={`shrink-0 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-orange-500 dark:text-orange-400' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {/* ── Dropdown Menu ── */}
      {isOpen && (
        <div
          role="menu"
          aria-label={t('siteLanguage.selectLanguage')}
          className="absolute right-0 mt-1.5 w-44 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 z-50 py-1.5 animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 mb-1">
            {t('siteLanguage.menuTitle')}
          </div>

          {UI_LANGUAGES.map((lang) => {
            const isSelected = lang.code === language;
            return (
              <button
                key={lang.code}
                id={`opt-site-lang-${lang.code}`}
                type="button"
                role="menuitem"
                onClick={() => handleSelect(lang.code)}
                className={`
                  w-full flex items-center justify-between px-3 py-2 text-xs sm:text-sm text-left transition-colors
                  ${
                    isSelected
                      ? 'bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 font-bold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }
                  focus:outline-none focus:bg-orange-50 dark:focus:bg-orange-950/40
                `}
              >
                <div className="flex items-center gap-2">
                  <span className={lang.code === 'ta' ? 'font-tamil' : ''}>
                    {lang.nativeName}
                  </span>
                  {lang.code === 'ta' && (
                    <span className="text-[11px] text-slate-400 font-normal">
                      (Tamil)
                    </span>
                  )}
                </div>
                {isSelected && (
                  <Check size={14} className="text-orange-600 dark:text-orange-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SiteLanguageSelector;

