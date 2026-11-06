import React from 'react';
import { playKeyClick } from './KidsSound';
import { useTranslation } from '@shared/i18n';

interface KidsKeyboardProps {
  targetCode: string;
  targetChar?: string;
  requiresShift?: boolean;
  onKeyPress?: (code: string, shift: boolean) => void;
  className?: string;
}

interface KeyData {
  code: string;
  charKey: string;
  tamilBase: string;
  tamilShift?: string;
  hand: 'left' | 'right';
  finger: string;
}

const KEYBOARD_ROWS: KeyData[][] = [
  // ── Top Row ──
  [
    { code: 'KeyQ', charKey: 'q', tamilBase: 'ஆ', hand: 'left', finger: 'left-pinky' },
    { code: 'KeyW', charKey: 'w', tamilBase: 'ஈ', hand: 'left', finger: 'left-ring' },
    { code: 'KeyE', charKey: 'e', tamilBase: 'ஊ', hand: 'left', finger: 'left-middle' },
    { code: 'KeyR', charKey: 'r', tamilBase: 'ஐ', hand: 'left', finger: 'left-index' },
    { code: 'KeyT', charKey: 't', tamilBase: 'ஏ', hand: 'left', finger: 'left-index' },
    { code: 'KeyY', charKey: 'y', tamilBase: 'ள', hand: 'right', finger: 'right-index' },
    { code: 'KeyU', charKey: 'u', tamilBase: 'ற', hand: 'right', finger: 'right-index' },
    { code: 'KeyI', charKey: 'i', tamilBase: 'ன', hand: 'right', finger: 'right-middle' },
    { code: 'KeyO', charKey: 'o', tamilBase: 'ட', hand: 'right', finger: 'right-ring' },
    { code: 'KeyP', charKey: 'p', tamilBase: 'ண', hand: 'right', finger: 'right-pinky' },
    { code: 'BracketLeft', charKey: '[', tamilBase: 'ச', hand: 'right', finger: 'right-pinky' },
    { code: 'BracketRight', charKey: ']', tamilBase: 'ஞ', hand: 'right', finger: 'right-pinky' },
  ],
  // ── Home Row ──
  [
    { code: 'KeyA', charKey: 'a', tamilBase: 'அ', hand: 'left', finger: 'left-pinky' },
    { code: 'KeyS', charKey: 's', tamilBase: 'இ', hand: 'left', finger: 'left-ring' },
    { code: 'KeyD', charKey: 'd', tamilBase: 'உ', hand: 'left', finger: 'left-middle' },
    { code: 'KeyF', charKey: 'f', tamilBase: '்', tamilShift: 'ஃ', hand: 'left', finger: 'left-index' },
    { code: 'KeyG', charKey: 'g', tamilBase: 'எ', hand: 'left', finger: 'left-index' },
    { code: 'KeyH', charKey: 'h', tamilBase: 'க', hand: 'right', finger: 'right-index' },
    { code: 'KeyJ', charKey: 'j', tamilBase: 'ப', hand: 'right', finger: 'right-index' },
    { code: 'KeyK', charKey: 'k', tamilBase: 'ம', hand: 'right', finger: 'right-middle' },
    { code: 'KeyL', charKey: 'l', tamilBase: 'த', hand: 'right', finger: 'right-ring' },
    { code: 'Semicolon', charKey: ';', tamilBase: 'ந', hand: 'right', finger: 'right-pinky' },
    { code: 'Quote', charKey: "'", tamilBase: 'ய', hand: 'right', finger: 'right-pinky' },
  ],
  // ── Bottom Row ──
  [
    { code: 'KeyZ', charKey: 'z', tamilBase: 'ஔ', hand: 'left', finger: 'left-pinky' },
    { code: 'KeyX', charKey: 'x', tamilBase: 'ஓ', hand: 'left', finger: 'left-ring' },
    { code: 'KeyC', charKey: 'c', tamilBase: 'ஒ', hand: 'left', finger: 'left-middle' },
    { code: 'KeyV', charKey: 'v', tamilBase: 'வ', hand: 'left', finger: 'left-index' },
    { code: 'KeyB', charKey: 'b', tamilBase: 'ங', hand: 'left', finger: 'left-index' },
    { code: 'KeyN', charKey: 'n', tamilBase: 'ல', hand: 'right', finger: 'right-index' },
    { code: 'KeyM', charKey: 'm', tamilBase: 'ர', hand: 'right', finger: 'right-index' },
    { code: 'Slash', charKey: '/', tamilBase: 'ழ', hand: 'right', finger: 'right-pinky' },
  ],
];

export const KidsKeyboard: React.FC<KidsKeyboardProps> = ({
  targetCode,
  targetChar,
  requiresShift = false,
  onKeyPress,
  className = '',
}) => {
  const { t } = useTranslation();

  const handleKeyClick = (code: string, shift: boolean) => {
    playKeyClick();
    onKeyPress?.(code, shift);
  };

  return (
    <div
      className={`w-full max-w-3xl mx-auto rounded-3xl p-3 sm:p-5 shadow-lg select-none border-2 transition-all ${className}`}
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      }}
      role="region"
      aria-label="Kids Virtual Keyboard"
    >
      {/* Hand Zone Badges */}
      <div className="flex items-center justify-between px-2 mb-3 text-xs sm:text-sm font-bold">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200">
          <span>👈</span>
          <span>{t('kids.leftHand')} (உயிரெழுத்துகள் / Vowels)</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
          <span>{t('kids.rightHand')} (மெய்யெழுத்துகள் / Consonants)</span>
          <span>👉</span>
        </div>
      </div>

      {/* Keyboard Grid */}
      <div className="space-y-1.5 sm:space-y-2">
        {KEYBOARD_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className="flex items-center justify-center gap-1 sm:gap-1.5 w-full"
          >
            {row.map((k) => {
              const isTarget = k.code === targetCode;
              const displayChar = requiresShift && k.tamilShift ? k.tamilShift : k.tamilBase;

              return (
                <button
                  key={k.code}
                  type="button"
                  onClick={() => handleKeyClick(k.code, Boolean(requiresShift && isTarget))}
                  className={`relative flex flex-col items-center justify-center rounded-xl font-bold transition-all transform active:scale-95 ${
                    isTarget
                      ? 'scale-110 z-10 shadow-xl ring-4 ring-amber-400 bg-amber-300 text-amber-950 animate-bounce duration-1000'
                      : k.hand === 'left'
                      ? 'bg-sky-50 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-sky-200 dark:border-slate-700'
                      : 'bg-emerald-50 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-emerald-200 dark:border-slate-700'
                  }`}
                  style={{
                    minWidth: '2.1rem',
                    maxWidth: '3.6rem',
                    flex: '1 1 0px',
                    height: '3.2rem',
                    touchAction: 'manipulation',
                  }}
                  aria-label={`${displayChar} key, English letter ${k.charKey}`}
                  aria-pressed={isTarget}
                >
                  {/* Target Star Glow */}
                  {isTarget && (
                    <span
                      className="absolute -top-2.5 -right-1 text-sm select-none"
                      aria-hidden="true"
                    >
                      ⭐
                    </span>
                  )}

                  {/* Tamil Script Character */}
                  <span
                    className={`font-tamil text-base sm:text-xl leading-none ${
                      isTarget ? 'font-extrabold text-amber-950' : ''
                    }`}
                  >
                    {displayChar}
                  </span>

                  {/* Physical English Key Label */}
                  <span
                    className={`text-[10px] sm:text-xs font-mono uppercase opacity-70 mt-0.5 ${
                      isTarget ? 'font-bold text-amber-900 opacity-100' : ''
                    }`}
                  >
                    {k.charKey}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Target Key Helper Caption */}
      {targetChar && (
        <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-center gap-2 text-xs sm:text-sm text-center font-medium" style={{ color: 'var(--text-secondary)' }}>
          <span>{t('kids.orTapKey')}</span>
        </div>
      )}
    </div>
  );
};

