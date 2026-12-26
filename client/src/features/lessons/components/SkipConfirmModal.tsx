import React, { useEffect } from 'react';
import { Lock, ArrowRight, X } from 'lucide-react';
import { useTranslation } from '@shared/i18n';

interface SkipConfirmModalProps {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmation dialog shown before jumping directly into a locked lesson or screen. */
export const SkipConfirmModal: React.FC<SkipConfirmModalProps> = ({
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}) => {
  const { t, language } = useTranslation();
  const isTamil = language === 'ta';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="skip-confirm-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 text-center"
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label={t('tutorial.skipConfirmCancel')}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <X size={18} />
        </button>

        <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
          <Lock size={22} />
        </div>

        <h2
          id="skip-confirm-title"
          className={`text-lg font-extrabold text-slate-900 dark:text-slate-100 mb-2 ${isTamil ? 'font-tamil' : ''}`}
        >
          {title}
        </h2>

        <p className={`text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6 ${isTamil ? 'font-tamil' : ''}`}>
          {message}
        </p>

        <div className="flex flex-col-reverse sm:flex-row items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            <span className={isTamil ? 'font-tamil' : ''}>{t('tutorial.skipConfirmCancel')}</span>
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="w-full sm:w-auto flex-1 flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-sm font-bold text-white shadow-md shadow-orange-500/20 transition"
          >
            <span className={isTamil ? 'font-tamil' : ''}>{confirmLabel}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
