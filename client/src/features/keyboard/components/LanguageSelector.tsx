import { TypingLanguageSelector } from './TypingLanguageSelector';

interface LanguageSelectorProps {
  /** Optional additional CSS classes */
  className?: string;
}

/**
 * LanguageSelector — typing language selector trigger & popover.
 * Provides the "Typing in [Language]" control for TypeBharat.
 */
export default function LanguageSelector({ className = '' }: LanguageSelectorProps) {
  return <TypingLanguageSelector className={className} />;
}

export { TypingLanguageSelector };
