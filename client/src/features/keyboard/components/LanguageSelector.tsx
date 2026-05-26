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

/**
 * LanguageSelector — tab strip to switch between Tamil, Hindi, and Kannada.
 * Auto-populated from the language registry — adding a new language
 * automatically adds a new tab here.
 */
export default function LanguageSelector({ className = '' }: LanguageSelectorProps) {
  const { activeLanguage, allLanguages, setLanguage } = useLanguage();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-sm font-medium text-gray-500 mr-1">Language:</span>
      {allLanguages.map((lang) => {
        const isActive = lang.code === activeLanguage.code;
        const gradient = GRADIENTS[lang.code] ?? 'from-purple-500 to-indigo-600';
        return (
          <button
            key={lang.code}
            id={`lang-${lang.code}`}
            onClick={() => setLanguage(lang.code)}
            title={lang.name}
            className={`
              relative flex items-center gap-2 px-4 py-2 rounded-xl font-medium
              text-sm transition-all duration-200 select-none
              ${isActive
                ? `bg-gradient-to-r ${gradient} text-white shadow-md scale-105`
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-102'
              }
            `}
          >
            <span className={`text-base ${lang.fontClass}`}>{lang.nativeName}</span>
            <span className="hidden sm:inline text-xs opacity-75">({lang.name})</span>
            {isActive && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-white border-2 border-current" />
            )}
          </button>
        );
      })}
    </div>
  );
}
