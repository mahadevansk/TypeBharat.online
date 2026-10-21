import { useLanguage } from '../context/LanguageContext';

interface LanguageSelectorProps {
  /** Optional additional CSS classes */
  className?: string;
}

const GRADIENTS: Record<string, string> = {
  ta: 'from-orange-500 to-red-500',
  hi: 'from-green-500 to-emerald-600',
  kn: 'from-yellow-500 to-amber-600',
};

// Feature flag: hide non-Tamil languages for current Tamil99 release
const ENABLE_MULTI_LANGUAGE = false;

/**
 * LanguageSelector — displays current language and layout.
 * Non-Tamil languages deferred behind ENABLE_MULTI_LANGUAGE flag.
 */
export default function LanguageSelector({ className = '' }: LanguageSelectorProps) {
  const { activeLanguage, allLanguages, setLanguage } = useLanguage();

  const displayedLanguages = ENABLE_MULTI_LANGUAGE
    ? allLanguages
    : allLanguages.filter((l) => l.code === 'ta');

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-1">மொழி:</span>
      {displayedLanguages.map((lang) => {
        const isActive = lang.code === activeLanguage.code;
        const gradient = GRADIENTS[lang.code] ?? 'from-purple-500 to-indigo-600';
        return (
          <button
            key={lang.code}
            id={`lang-${lang.code}`}
            onClick={() => setLanguage(lang.code)}
            title={lang.name}
            className={`
              relative flex items-center gap-2 px-4 py-2 rounded-xl font-bold
              text-xs sm:text-sm transition-all duration-200 select-none
              ${isActive
                ? `bg-gradient-to-r ${gradient} text-white shadow-md shadow-orange-500/20`
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }
            `}
          >
            <span className={`text-sm ${lang.fontClass}`}>{lang.nativeName}</span>
            <span className="text-xs opacity-90">(தமிழ்99)</span>
          </button>
        );
      })}
    </div>
  );
}
