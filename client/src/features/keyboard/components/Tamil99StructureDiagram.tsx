import React, { useState } from 'react';
import { Layers, Sparkles } from 'lucide-react';

interface Tamil99StructureDiagramProps {
  isTamil?: boolean;
  className?: string;
}

interface KeyModel {
  code: string;
  charKey: string;
  base: string;
  shift?: string;
  label?: string;
  width?: string;
  isVowel?: boolean;
  isConsonant?: boolean;
  isPulli?: boolean;
  isSpecial?: boolean;
  hand: 'left' | 'right' | 'thumb' | 'special';
}

const ROW_0: KeyModel[] = [
  { code: 'Backquote', charKey: '`', base: '`', shift: '~', hand: 'special', isSpecial: true, width: 'w-10 md:w-auto md:flex-[1]' },
  { code: 'Digit1', charKey: '1', base: '1', shift: '!', hand: 'left', isSpecial: true },
  { code: 'Digit2', charKey: '2', base: '2', shift: '@', hand: 'left', isSpecial: true },
  { code: 'Digit3', charKey: '3', base: '3', shift: '#', hand: 'left', isSpecial: true },
  { code: 'Digit4', charKey: '4', base: '4', shift: '$', hand: 'left', isSpecial: true },
  { code: 'Digit5', charKey: '5', base: '5', shift: '%', hand: 'left', isSpecial: true },
  { code: 'Digit6', charKey: '6', base: '6', shift: '^', hand: 'right', isSpecial: true },
  { code: 'Digit7', charKey: '7', base: '7', shift: '&', hand: 'right', isSpecial: true },
  { code: 'Digit8', charKey: '8', base: '8', shift: '*', hand: 'right', isSpecial: true },
  { code: 'Digit9', charKey: '9', base: '9', shift: '(', hand: 'right', isSpecial: true },
  { code: 'Digit0', charKey: '0', base: '0', shift: ')', hand: 'right', isSpecial: true },
  { code: 'Minus', charKey: '-', base: '-', shift: '_', hand: 'right', isSpecial: true },
  { code: 'Equal', charKey: '=', base: '=', shift: '+', hand: 'right', isSpecial: true },
  { code: 'Backspace', charKey: '⌫', base: '', label: 'Backspace', hand: 'special', isSpecial: true, width: 'w-16 md:w-auto md:flex-[1.7]' },
];

const ROW_1: KeyModel[] = [
  { code: 'Tab', charKey: '⇥', base: '', label: 'Tab', hand: 'special', isSpecial: true, width: 'w-14 md:w-auto md:flex-[1.4]' },
  { code: 'KeyQ', charKey: 'Q', base: 'ஆ', shift: 'ஸ', hand: 'left', isVowel: true },
  { code: 'KeyW', charKey: 'W', base: 'ஈ', shift: 'ஷ', hand: 'left', isVowel: true },
  { code: 'KeyE', charKey: 'E', base: 'ஊ', shift: 'ஜ', hand: 'left', isVowel: true },
  { code: 'KeyR', charKey: 'R', base: 'ஐ', shift: 'ஹ', hand: 'left', isVowel: true },
  { code: 'KeyT', charKey: 'T', base: 'ஏ', shift: 'க்ஷ', hand: 'left', isVowel: true },
  { code: 'KeyY', charKey: 'Y', base: 'ள', shift: 'ஸ்ரீ', hand: 'right', isConsonant: true },
  { code: 'KeyU', charKey: 'U', base: 'ற', hand: 'right', isConsonant: true },
  { code: 'KeyI', charKey: 'I', base: 'ன', hand: 'right', isConsonant: true },
  { code: 'KeyO', charKey: 'O', base: 'ட', hand: 'right', isConsonant: true },
  { code: 'KeyP', charKey: 'P', base: 'ண', hand: 'right', isConsonant: true },
  { code: 'BracketLeft', charKey: '[', base: 'ச', shift: '{', hand: 'right', isConsonant: true },
  { code: 'BracketRight', charKey: ']', base: 'ஞ', shift: '}', hand: 'right', isConsonant: true },
  { code: 'Backslash', charKey: '\\', base: '\\', shift: '|', hand: 'special', isSpecial: true, width: 'w-12 md:w-auto md:flex-[1.3]' },
];

const ROW_2: KeyModel[] = [
  { code: 'CapsLock', charKey: '⇪', base: '', label: 'Caps', hand: 'special', isSpecial: true, width: 'w-16 md:w-auto md:flex-[1.7]' },
  { code: 'KeyA', charKey: 'A', base: 'அ', hand: 'left', isVowel: true },
  { code: 'KeyS', charKey: 'S', base: 'இ', hand: 'left', isVowel: true },
  { code: 'KeyD', charKey: 'D', base: 'உ', hand: 'left', isVowel: true },
  { code: 'KeyF', charKey: 'F', base: '்', shift: 'ஃ', hand: 'left', isPulli: true },
  { code: 'KeyG', charKey: 'G', base: 'எ', hand: 'left', isVowel: true },
  { code: 'KeyH', charKey: 'H', base: 'க', hand: 'right', isConsonant: true },
  { code: 'KeyJ', charKey: 'J', base: 'ப', hand: 'right', isConsonant: true },
  { code: 'KeyK', charKey: 'K', base: 'ம', hand: 'right', isConsonant: true },
  { code: 'KeyL', charKey: 'L', base: 'த', hand: 'right', isConsonant: true },
  { code: 'Semicolon', charKey: ';', base: 'ந', shift: ':', hand: 'right', isConsonant: true },
  { code: 'Quote', charKey: "'", base: 'ய', shift: '"', hand: 'right', isConsonant: true },
  { code: 'Enter', charKey: '↵', base: '', label: 'Enter', hand: 'special', isSpecial: true, width: 'w-16 md:w-auto md:flex-[1.9]' },
];

const ROW_3: KeyModel[] = [
  { code: 'ShiftLeft', charKey: '⇧', base: '', label: 'Shift', hand: 'special', isSpecial: true, width: 'w-20 md:w-auto md:flex-[2.3]' },
  { code: 'KeyZ', charKey: 'Z', base: 'ஔ', hand: 'left', isVowel: true },
  { code: 'KeyX', charKey: 'X', base: 'ஓ', hand: 'left', isVowel: true },
  { code: 'KeyC', charKey: 'C', base: 'ஒ', hand: 'left', isVowel: true },
  { code: 'KeyV', charKey: 'V', base: 'வ', hand: 'left', isConsonant: true },
  { code: 'KeyB', charKey: 'B', base: 'ங', hand: 'left', isConsonant: true },
  { code: 'KeyN', charKey: 'N', base: 'ல', hand: 'right', isConsonant: true },
  { code: 'KeyM', charKey: 'M', base: 'ர', hand: 'right', isConsonant: true },
  { code: 'Comma', charKey: ',', base: ',', shift: '<', hand: 'right', isSpecial: true },
  { code: 'Period', charKey: '.', base: '.', shift: '>', hand: 'right', isSpecial: true },
  { code: 'Slash', charKey: '/', base: 'ழ', shift: '?', hand: 'right', isConsonant: true },
  { code: 'ShiftRight', charKey: '⇧', base: '', label: 'Shift', hand: 'special', isSpecial: true, width: 'w-20 md:w-auto md:flex-[2.3]' },
];

export const Tamil99StructureDiagram: React.FC<Tamil99StructureDiagramProps> = ({
  isTamil = true,
  className = '',
}) => {
  const [showShiftLayer, setShowShiftLayer] = useState(false);

  const renderKey = (key: KeyModel) => {
    const widthClass = key.width || 'w-10 md:w-auto md:flex-1';
    const isGranthaKey = Boolean(key.shift && ['ஸ', 'ஷ', 'ஜ', 'ஹ', 'க்ஷ', 'ஸ்ரீ', 'ஃ'].includes(key.shift));

    // Dynamic keycap background and borders based on Tamil99 scientific zones
    let keycapClass = 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700';

    if (showShiftLayer && isGranthaKey) {
      keycapClass = 'bg-amber-100 dark:bg-amber-950/70 border-amber-400 dark:border-amber-600 text-amber-900 dark:text-amber-200 ring-2 ring-amber-400/50 shadow-md';
    } else if (key.isPulli) {
      keycapClass = 'bg-rose-100 dark:bg-rose-950/60 border-rose-400 dark:border-rose-600 text-rose-900 dark:text-rose-200 shadow-sm';
    } else if (key.isVowel) {
      keycapClass = 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-700/80 text-orange-900 dark:text-orange-200 shadow-sm';
    } else if (key.isConsonant) {
      keycapClass = 'bg-sky-50 dark:bg-sky-950/40 border-sky-300 dark:border-sky-700/80 text-sky-900 dark:text-sky-200 shadow-sm';
    } else if (key.isSpecial) {
      keycapClass = 'bg-slate-100 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400';
    }

    return (
      <div
        key={key.code}
        className={`h-12 sm:h-14 ${widthClass} shrink-0 rounded-xl border flex flex-col justify-between p-1 sm:p-1.5 transition-all select-none shadow-sm ${keycapClass}`}
        title={
          key.label
            ? key.label
            : `${key.charKey} → ${showShiftLayer && key.shift ? key.shift : key.base || key.charKey}`
        }
      >
        {/* Top row: QWERTY physical key indicator and Shift character */}
        <div className="flex items-center justify-between text-[10px] sm:text-[11px] leading-none">
          <span className="font-mono font-bold opacity-75">{key.charKey}</span>
          {key.shift && (
            <span
              className={`text-[9px] sm:text-[10px] font-tamil font-semibold ${showShiftLayer && isGranthaKey
                ? 'text-amber-700 dark:text-amber-300 font-bold scale-110'
                : 'opacity-50'
                }`}
            >
              {key.shift}
            </span>
          )}
        </div>

        {/* Center: Main Tamil Script glyph */}
        <div className="flex-1 flex items-center justify-center">
          {key.label ? (
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider opacity-80">
              {key.label}
            </span>
          ) : (
            <span
              className={`font-tamil font-bold leading-none ${showShiftLayer && isGranthaKey
                ? 'text-base sm:text-lg text-amber-700 dark:text-amber-300'
                : key.isPulli
                  ? 'text-xl sm:text-2xl text-rose-600 dark:text-rose-400 font-extrabold -mt-1'
                  : 'text-sm sm:text-base'
                }`}
            >
              {showShiftLayer && isGranthaKey ? key.shift : key.code === 'KeyF' ? '\u25CC\u0BCD' : key.base}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`rounded-3xl border p-3 sm:p-6 md:p-8 my-6 sm:my-8 shadow-xl overflow-hidden transition-all ${className}`}
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      }}
    >
      {/* ── Top Bar: Layout Title & Shift Layer Toggle ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b mb-6" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--brand-primary-light)',
                color: 'var(--brand-primary)',
              }}
            >
              INFITT / TamilNet 1999
            </span>
            <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              {isTamil ? 'அதிகாரப்பூர்வ விசைப்பலகை' : 'Standard Layout'}
            </span>
          </div>
          <h3
            className={`text-lg sm:text-xl font-extrabold ${isTamil ? 'font-tamil' : ''}`}
            style={{ color: 'var(--text-primary)' }}
          >
            {isTamil ? 'தமிழ் 99 விசைப்பலகை அமைப்பு விளக்கம்' : 'Understanding the Tamil 99 Keyboard Layout'}
          </h3>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {isTamil
              ? 'தமிழுக்கான கணினி தரநிலை விசைப்பலகை அமைப்பு'
              : 'A Standardized Keyboard Layout for Tamil Typing'}
          </p>
        </div>

        {/* Shift toggle button */}
        <button
          type="button"
          onClick={() => setShowShiftLayer(!showShiftLayer)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all self-start sm:self-center shadow-sm"
          style={{
            backgroundColor: showShiftLayer ? 'var(--brand-primary)' : 'var(--bg-surface-secondary)',
            color: showShiftLayer ? '#FFFFFF' : 'var(--text-primary)',
            border: showShiftLayer ? '1px solid var(--brand-primary)' : '1px solid var(--border-default)',
          }}
          aria-pressed={showShiftLayer}
        >
          <Layers size={16} />
          <span>
            {showShiftLayer
              ? isTamil ? 'அடிப்படை எழுத்துகள் காண்க' : 'View Base Layout'
              : isTamil ? 'ஷிப்ட் அடுக்கு (கிரந்த எழுத்துக்கள்)' : 'View Shift Layer (Grantha)'}
          </span>
          {showShiftLayer && <Sparkles size={14} className="text-amber-200" />}
        </button>
      </div>

      {/* ── Color Legend Badges ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6 text-xs">
        {/* Left hand Vowels */}
        <div className="flex items-center gap-2 p-2 rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800/60">
          <span className="w-3.5 h-3.5 rounded-full bg-orange-400 shrink-0" />
          <span className="text-orange-950 dark:text-orange-200 font-semibold truncate">
            {isTamil ? 'உயிர் எழுத்துக்கள் – இடது கை' : 'Vowels – Left Hand'}
          </span>
        </div>

        {/* Pulli */}
        <div className="flex items-center gap-2 p-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60">
          <span className="w-3.5 h-3.5 rounded-full bg-rose-500 shrink-0" />
          <span className="text-rose-950 dark:text-rose-200 font-semibold truncate">
            {isTamil ? 'புள்ளி (மெய்) – F விசை' : 'Pulli (Virama) – F Key'}
          </span>
        </div>

        {/* Right hand Consonants */}
        <div className="flex items-center gap-2 p-2 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60">
          <span className="w-3.5 h-3.5 rounded-full bg-sky-500 shrink-0" />
          <span className="text-sky-950 dark:text-sky-200 font-semibold truncate">
            {isTamil ? 'மெய் எழுத்துக்கள் – வலது கை' : 'Consonants – Right Hand'}
          </span>
        </div>

        {/* Grantha / Shift */}
        <div className="flex items-center gap-2 p-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
          <span className="w-3.5 h-3.5 rounded-full bg-amber-500 shrink-0" />
          <span className="text-amber-950 dark:text-amber-200 font-semibold truncate">
            {isTamil ? 'கிரந்தம் & ஆய்தம் – Shift அடுக்கு' : 'Grantha & Aytham – Shift Layer'}
          </span>
        </div>
      </div>

      {/* ── Visual Keyboard Representation (Fits full width on tablet/desktop; scrolls only on mobile) ── */}
      <div className="md:hidden text-center text-[11px] font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
        {isTamil ? '← முழு விசைப்பலகையைப் பார்க்க பக்கவாட்டில் நகர்த்தவும் →' : '← Swipe horizontally to view full keyboard →'}
      </div>
      <div className="overflow-x-auto md:overflow-visible pb-2 md:pb-0 -mx-1 sm:mx-0 px-1 sm:px-0">
        <div className="min-w-[640px] md:min-w-0 md:w-full flex flex-col gap-1.5 sm:gap-2 p-2.5 sm:p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          {/* Row 0 */}
          <div className="flex gap-1 sm:gap-1.5 justify-center w-full">
            {ROW_0.map(renderKey)}
          </div>

          {/* Row 1 */}
          <div className="flex gap-1 sm:gap-1.5 justify-center w-full">
            {ROW_1.map(renderKey)}
          </div>

          {/* Row 2 (Home Row) */}
          <div className="flex gap-1 sm:gap-1.5 justify-center w-full">
            {ROW_2.map(renderKey)}
          </div>

          {/* Row 3 */}
          <div className="flex gap-1 sm:gap-1.5 justify-center w-full">
            {ROW_3.map(renderKey)}
          </div>

          {/* Row 4 (Spacebar Row) */}
          <div className="flex gap-1 sm:gap-1.5 justify-center w-full">
            <div className="h-12 sm:h-14 w-14 md:w-auto md:flex-[1.4] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-xs font-semibold">
              Ctrl
            </div>
            <div className="h-12 sm:h-14 w-12 md:w-auto md:flex-[1.2] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-xs font-semibold">
              Alt
            </div>
            <div className="h-12 sm:h-14 flex-1 md:flex-[6] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center text-xs sm:text-sm font-tamil font-semibold shadow-sm">
              {isTamil ? 'Space Bar (வெற்றிடம்)' : 'Space Bar'}
            </div>
            <div className="h-12 sm:h-14 w-12 md:w-auto md:flex-[1.2] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-xs font-semibold">
              Alt
            </div>
            <div className="h-12 sm:h-14 w-14 md:w-auto md:flex-[1.4] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-xs font-semibold">
              Ctrl
            </div>
          </div>
        </div>
      </div>

      {/* ── Hand Division Zone Indicator ── */}
      <div className="mt-4 pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-2 text-orange-700 dark:text-orange-400 font-semibold">
          <span>{isTamil ? '← இடது கை: 12 உயிர் எழுத்துக்கள் + புள்ளி (்)' : '← Left Hand: 12 Vowels + Pulli (்)'}</span>
        </div>
        <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 font-semibold">
          <span>{isTamil ? 'வலது கை: 18 மெய் எழுத்துக்கள் →' : 'Right Hand: 18 Consonants →'}</span>
        </div>
      </div>

      {/* ── The Exact Caption Requested by User ── */}
      <div className="mt-4 text-center">
        <p
          className="text-xs sm:text-sm font-bold tracking-wide py-2 px-4 rounded-xl inline-block"
          style={{
            backgroundColor: 'var(--bg-surface-secondary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-default)',
          }}
        >
          {isTamil
            ? 'படம்: தமிழ் 99 விசைப்பலகை அமைப்பு (Tamil 99 Keyboard Layout Structure)'
            : 'Tamil 99 Keyboard Layout Structure'}
        </p>
      </div>
    </div>
  );
};

export default Tamil99StructureDiagram;

