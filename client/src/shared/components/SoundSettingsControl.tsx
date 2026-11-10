import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Play, Check } from 'lucide-react';
import { useKeyboardSound } from '../audio/useKeyboardSound';
import { useTranslation } from '@shared/i18n';

export const SoundSettingsControl: React.FC = () => {
  const {
    enabled,
    profile,
    volume,
    setProfile,
    setVolume,
    toggleSound,
    previewSound,
  } = useKeyboardSound();

  const { t, language } = useTranslation();
  const isTamil = language === 'ta';
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close popup when clicking outside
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

  const isMuted = !enabled || volume === 0;

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      {/* ── Main Trigger Button ── */}
      <button
        type="button"
        id="btn-sound-control-toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={`${t('sound.title')}: ${enabled ? t('sound.enabled') : t('sound.disabled')}`}
        title={`${t('sound.title')} (${enabled ? `${volume}%` : t('sound.soundOff')})`}
        className={`btn-ghost p-2 relative rounded-full transition-colors ${
          enabled
            ? 'text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-slate-800'
            : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
        }`}
      >
        {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
        {enabled && (
          <span
            className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900"
            aria-hidden="true"
          />
        )}
      </button>

      {/* ── Popover Settings Panel ── */}
      {isOpen && (
        <div
          role="dialog"
          aria-label={t('sound.title')}
          className="absolute right-0 mt-2 w-80 sm:w-88 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 z-50 p-4 animate-in fade-in zoom-in-95 duration-150"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {/* Header & Master Toggle */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span
                className={`p-1.5 rounded-xl ${
                  enabled
                    ? 'bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </span>
              <div>
                <h3 className={`font-bold text-sm sm:text-base leading-tight ${isTamil ? 'font-tamil' : ''}`}>
                  {t('sound.title')}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {enabled ? t('sound.soundOn') : t('sound.soundOff')}
                </p>
              </div>
            </div>

            {/* Accessible Switch Toggle */}
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                id="toggle-master-sound"
                checked={enabled}
                onChange={() => toggleSound()}
                className="sr-only peer"
                aria-label={t('sound.title')}
              />
              <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-orange-500/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600 dark:peer-checked:bg-orange-500" />
            </label>
          </div>

          {/* Sound Profile Selector */}
          <div className="py-3.5 space-y-2">
            <label className={`block text-xs font-semibold text-slate-500 dark:text-slate-400 ${isTamil ? 'font-tamil' : ''}`}>
              {t('sound.profile')}
            </label>

            <div className="grid grid-cols-1 gap-2">
              {/* Profile A: Classic Typewriter */}
              <button
                type="button"
                id="sound-profile-typewriter"
                onClick={() => setProfile('typewriter')}
                className={`w-full text-left p-2.5 rounded-xl border text-xs sm:text-sm transition-all flex items-start justify-between gap-2 ${
                  profile === 'typewriter'
                    ? 'border-orange-500 bg-orange-50/70 dark:bg-orange-950/30 text-orange-950 dark:text-orange-200 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 opacity-80'
                }`}
              >
                <div className="space-y-0.5">
                  <div className={`font-bold flex items-center gap-1.5 ${isTamil ? 'font-tamil' : ''}`}>
                    <span>{t('sound.classicTypewriter')}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {t('sound.classicTypewriterDesc')}
                  </p>
                </div>
                {profile === 'typewriter' && (
                  <Check size={16} className="text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
                )}
              </button>

              {/* Profile B: Modern Keyboard */}
              <button
                type="button"
                id="sound-profile-modern"
                onClick={() => setProfile('modern')}
                className={`w-full text-left p-2.5 rounded-xl border text-xs sm:text-sm transition-all flex items-start justify-between gap-2 ${
                  profile === 'modern'
                    ? 'border-orange-500 bg-orange-50/70 dark:bg-orange-950/30 text-orange-950 dark:text-orange-200 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 opacity-80'
                }`}
              >
                <div className="space-y-0.5">
                  <div className={`font-bold flex items-center gap-1.5 ${isTamil ? 'font-tamil' : ''}`}>
                    <span>{t('sound.modernKeyboard')}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {t('sound.modernKeyboardDesc')}
                  </p>
                </div>
                {profile === 'modern' && (
                  <Check size={16} className="text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
                )}
              </button>
            </div>
          </div>

          {/* Volume Control */}
          <div className="py-2.5 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className={isTamil ? 'font-tamil' : ''}>{t('sound.volume')}</span>
              <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{volume}%</span>
            </div>

            <div className="flex items-center gap-2.5">
              <input
                type="range"
                id="sound-volume-slider"
                min="0"
                max="100"
                step="5"
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label={`${t('sound.volume')}: ${volume}%`}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-600 dark:accent-orange-500"
              />
            </div>
          </div>

          {/* Test Sound Button & Footer */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <button
              type="button"
              id="btn-test-sound"
              onClick={() => previewSound(profile, volume > 0 ? volume : 35)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors active:scale-95"
            >
              <Play size={13} className="fill-current" />
              <span className={isTamil ? 'font-tamil' : ''}>{t('sound.testSound')}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 font-medium px-2 py-1"
            >
              {t('sound.close')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SoundSettingsControl;
