import React from 'react';
import type { KidLetterInfo, KidStageType } from '../types';
import { useTranslation } from '@shared/i18n';

interface LetterCardProps {
  letter: KidLetterInfo;
  stageType: KidStageType;
  typedChar?: string;
  isSuccess?: boolean;
  isError?: boolean;
  className?: string;
}

export const LetterCard: React.FC<LetterCardProps> = ({
  letter,
  stageType,
  typedChar = '',
  isSuccess = false,
  isError = false,
  className = '',
}) => {
  const { t, language } = useTranslation();
  const isTamil = language === 'ta';

  // Localized finger name
  const fingerKey = `keyboard.fingers.${letter.finger}` as const;
  // @ts-expect-error dynamic lookup
  const localizedFinger = t(fingerKey);
  const fingerName = localizedFinger && !localizedFinger.startsWith('keyboard.fingers')
    ? localizedFinger
    : letter.finger;

  return (
    <div
      className={`w-full max-w-xl mx-auto rounded-3xl p-6 sm:p-8 text-center transition-all duration-300 border-2 shadow-md relative overflow-hidden ${isSuccess
        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 ring-4 ring-emerald-300 dark:ring-emerald-800 scale-105'
        : isError
          ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
        } ${className}`}
    >
      {/* Visual illustration & word badge */}
      <div className="flex items-center justify-center gap-2 mb-3">
        <span className="text-4xl sm:text-5xl select-none" role="img" aria-label={letter.wordEn}>
          {letter.emoji}
        </span>
        <div className="text-left">
          <div className="font-bold text-base sm:text-lg text-slate-800 dark:text-slate-100 font-tamil">
            {letter.wordTa}
          </div>
          <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {letter.wordEn}
          </div>
        </div>
      </div>

      {/* Main Giant Letter */}
      <div className="py-2 my-1 select-none flex items-center justify-center">
        <span
          className={`font-tamil font-extrabold text-7xl sm:text-8xl sm:leading-none transition-transform duration-200 inline-block ${isSuccess ? 'scale-125 text-emerald-600 dark:text-emerald-400 animate-bounce' : ''
            }`}
          style={{ color: isSuccess ? undefined : letter.color }}
        >
          {letter.char}
        </span>
      </div>

      {/* Pronunciation guide */}
      <div className="mt-1 mb-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
        <span className="opacity-70">{t('kids.pronunciation')}:</span>
        <span className="font-semibold">{letter.pronunciation}</span>
      </div>

      {/* Stage Specific Instructions and Key Visual */}
      {stageType === 'meet' && (
        <div className="space-y-2 mt-2">
          <p className="text-base sm:text-lg font-bold text-slate-700 dark:text-slate-200">
            {t('kids.lookInstruction')}
          </p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {isTamil
              ? `இது தமிழ் உயிரெழுத்து "${letter.char}". "${letter.wordTa}" என்ற சொல்லில் தொடங்கும் எழுத்து.`
              : `This is the Tamil letter "${letter.char}", as in "${letter.wordTa}" (${letter.wordEn}).`}
          </p>
        </div>
      )}

      {(stageType === 'find' || stageType === 'type' || stageType === 'repeat' || stageType === 'game') && (
        <div className="space-y-3 mt-2">
          {/* Instruction */}
          <p className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
            {stageType === 'find' && t('kids.findInstruction')}
            {stageType === 'type' && t('kids.typeInstruction')}
            {stageType === 'repeat' && t('kids.typeInstruction')}
            {stageType === 'game' && t('kids.gameInstruction')}
          </p>

          {/* Large Physical Key Badge */}
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-amber-100 dark:bg-amber-950/60 border-2 border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-200 shadow-sm">
            <span className="text-sm font-semibold">
              {t('kids.keyToPress', { key: '' })}
            </span>
            <kbd className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border-2 border-amber-400 dark:border-amber-600 text-lg sm:text-xl font-mono font-black uppercase text-amber-900 dark:text-amber-100 shadow-inner">
              {letter.charKey}
            </kbd>
            <span className="text-xs sm:text-sm font-medium">
              👉 <span className="font-tamil font-bold">{letter.char}</span>
            </span>
          </div>

          {/* Finger Guidance */}
          <div className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
            {letter.hand === 'left' ? '👈 ' : '👉 '}
            {t('kids.fingerGuidance', { finger: fingerName })}
          </div>

          {/* Typed feedback indicator for typing stage */}
          {(stageType === 'type' || stageType === 'repeat' || stageType === 'game') && (
            <div className="pt-2">
              {isSuccess ? (
                <div className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-extrabold text-base sm:text-lg animate-pulse">
                  <span>⭐</span>
                  <span>{t('kids.greatJob')}</span>
                  <span>⭐</span>
                </div>
              ) : isError ? (
                <div className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-bold text-xs sm:text-sm">
                  <span>💡</span>
                  <span>{t('kids.tryAgain')}</span>
                </div>
              ) : (
                <div className="text-xs text-slate-400 font-medium">
                  {typedChar ? (
                    <span className="font-tamil font-bold text-amber-500 mr-1">{typedChar}</span>
                  ) : null}
                  {t('kids.pressKeyPrompt')} ({letter.charKey})
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
