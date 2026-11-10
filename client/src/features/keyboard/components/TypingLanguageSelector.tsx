import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { ChevronDown, Check, X, Search, Sparkles, AlertCircle, Keyboard } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  INDIAN_LANGUAGES_CATALOG,
  type CatalogLanguage,
} from '@languages/catalog';
import { useTranslation } from '@shared/i18n';

interface TypingLanguageSelectorProps {
  className?: string;
  isMobile?: boolean;
}

export const TypingLanguageSelector: React.FC<TypingLanguageSelectorProps> = ({
  className = '',
  isMobile = false,
}) => {
  const { activeLanguage, setLanguage } = useLanguage();
  const { t, language: uiLanguage } = useTranslation();
  const isTamilUi = uiLanguage === 'ta';

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Find the active catalog entry
  const currentCatalogLang = useMemo(() => {
    return (
      INDIAN_LANGUAGES_CATALOG.find((l) => l.code === activeLanguage.code) ??
      INDIAN_LANGUAGES_CATALOG[0]
    );
  }, [activeLanguage.code]);

  // Close popup when clicking outside or pressing Escape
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

  // Focus search input on open
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setNoticeMessage(null);
      // Short delay for DOM render
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Filter languages based on search query
  const filteredLanguages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return INDIAN_LANGUAGES_CATALOG;
    return INDIAN_LANGUAGES_CATALOG.filter(
      (lang) =>
        lang.name.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.keyboardLayoutName.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleSelect = useCallback(
    (lang: CatalogLanguage) => {
      if (lang.status === 'supported') {
        setLanguage(lang.code);
        setIsOpen(false);
        setNoticeMessage(null);
      } else {
        // Inform user that this language is coming soon
        const msg = t('typingLanguage.comingSoonNotice', {
          lang: lang.name,
          native: lang.nativeName,
        });
        setNoticeMessage(msg);
      }
    },
    [setLanguage, t]
  );

  const currentDisplayName = isTamilUi ? currentCatalogLang.nativeName : currentCatalogLang.name;

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* ── Main Header Trigger Button ── */}
      <button
        type="button"
        id="btn-typing-language-selector"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={t('typingLanguage.selectorLabel', { lang: currentDisplayName })}
        title={t('typingLanguage.selectorLabel', { lang: currentDisplayName })}
        className={`
          flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all duration-150 select-none
          text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/40
          ${
            isOpen
              ? 'border-orange-500/80 bg-orange-50/70 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 shadow-sm'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700/80 shadow-sm'
          }
          ${isMobile ? 'w-full justify-between' : ''}
        `}
      >
        <div className="flex items-center gap-2 min-w-0">
          {/* Native Script Icon Badge */}
          <span
            className="w-5 h-5 rounded-md bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400 font-bold flex items-center justify-center text-xs shrink-0 select-none font-tamil"
            aria-hidden="true"
          >
            {currentCatalogLang.scriptGlyph}
          </span>

          {/* Prominent Label: "Typing in [Language]" */}
          <span className="truncate">
            {t('typingLanguage.typingIn', { lang: currentDisplayName })}
          </span>
        </div>

        {/* Dropdown Chevron */}
        <ChevronDown
          size={14}
          className={`shrink-0 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-orange-500 dark:text-orange-400' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {/* ── Popover Dialog ── */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="typing-language-dialog-title"
          className={`
            fixed sm:absolute inset-x-3 sm:inset-x-auto top-20 sm:top-auto sm:right-0 sm:mt-2
            sm:w-[540px] md:w-[600px] max-w-[calc(100vw-24px)] rounded-2xl shadow-2xl border
            border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 z-50 p-4 sm:p-5
            animate-in fade-in zoom-in-95 duration-150 backdrop-blur-sm
          `}
          style={{
            boxShadow:
              '0 20px 25px -5px rgb(0 0 0 / 0.15), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
          }}
        >
          {/* Header row: Title + Close button */}
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2
                id="typing-language-dialog-title"
                className={`text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 ${
                  isTamilUi ? 'font-tamil' : ''
                }`}
              >
                <Keyboard size={18} className="text-orange-500 shrink-0" aria-hidden="true" />
                <span>{t('typingLanguage.popoverTitle')}</span>
              </h2>
              <p
                className={`text-xs text-slate-500 dark:text-slate-400 mt-0.5 ${
                  isTamilUi ? 'font-tamil' : ''
                }`}
              >
                {t('typingLanguage.popoverSubtitle')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500/40"
              aria-label={t('typingLanguage.close')}
            >
              <X size={18} />
            </button>
          </div>

          {/* Optional notification / feedback banner */}
          {noticeMessage && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2.5 p-3 rounded-xl text-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 animate-in fade-in duration-150"
            >
              <AlertCircle size={16} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{noticeMessage}</div>
              <button
                type="button"
                onClick={() => setNoticeMessage(null)}
                className="text-amber-500 hover:text-amber-700 dark:hover:text-amber-300 ml-1"
                aria-label="Dismiss"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Search bar */}
          <div className="mt-3 relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('typingLanguage.searchPlaceholder')}
              className={`
                w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl border
                border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60
                text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500
                focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500/60
                transition-all
              `}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Two-Column Scrollable Languages Grid */}
          <div
            tabIndex={0}
            role="listbox"
            aria-label={t('typingLanguage.popoverTitle')}
            className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[50vh] sm:max-h-80 overflow-y-auto p-1 pr-1.5 focus:outline-none"
            style={{ scrollbarWidth: 'thin' }}
          >
            {filteredLanguages.length === 0 ? (
              <div className="col-span-1 sm:col-span-2 py-8 text-center text-xs text-slate-400">
                {t('typingLanguage.noResults', { query: searchQuery })}
              </div>
            ) : (
              filteredLanguages.map((lang) => {
                const isSelected = lang.code === activeLanguage.code;
                const isSupported = lang.status === 'supported';

                return (
                  <button
                    key={lang.code}
                    id={`opt-typing-lang-${lang.code}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={!isSupported}
                    onClick={() => handleSelect(lang)}
                    className={`
                      group relative flex items-center justify-between p-2.5 rounded-xl border text-left transition-all duration-150 select-none
                      ${
                        isSelected
                          ? 'border-orange-500 bg-orange-50/80 dark:bg-orange-950/30 text-orange-950 dark:text-orange-100 shadow-sm ring-1 ring-orange-500/40'
                          : isSupported
                          ? 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 hover:border-orange-300 dark:hover:border-orange-800 hover:bg-orange-50/30 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100'
                          : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-100/60 dark:hover:bg-slate-800/60'
                      }
                      focus:outline-none focus:ring-2 focus:ring-orange-500/40
                    `}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* Script initial glyph badge */}
                      <span
                        className={`
                          w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 transition-colors
                          ${
                            isSelected
                              ? 'bg-orange-500 text-white shadow-sm'
                              : isSupported
                              ? 'bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400 group-hover:bg-orange-200 dark:group-hover:bg-orange-900/60'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                          }
                          ${lang.fontClass ?? ''}
                        `}
                      >
                        {lang.scriptGlyph}
                      </span>

                      {/* Language Names */}
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-1.5">
                          <span
                            className={`font-bold text-sm truncate ${
                              isSelected
                                ? 'text-orange-600 dark:text-orange-400'
                                : 'text-slate-800 dark:text-slate-200'
                            } ${lang.fontClass ?? ''}`}
                          >
                            {lang.nativeName}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            ({lang.name})
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                          {lang.keyboardLayoutName}
                        </div>
                      </div>
                    </div>

                    {/* Status Badge / Checkmark */}
                    <div className="shrink-0 ml-2">
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center shadow-xs">
                          <Check size={13} strokeWidth={3} />
                        </div>
                      ) : isSupported ? (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          <Sparkles size={9} />
                          {t('typingLanguage.supportedBadge')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700">
                          {t('typingLanguage.comingSoonBadge')}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer note */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500 flex items-center justify-between">
            <span className={isTamilUi ? 'font-tamil' : ''}>
              {t('typingLanguage.footerNote')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default TypingLanguageSelector;

