import { Link } from 'react-router-dom';
import { Home, Sparkles, BookOpen, Search } from 'lucide-react';
import { useTranslation, useDocumentMetadata } from '@shared/i18n';

export default function NotFoundPage() {
  const { t, language } = useTranslation();
  const isTamil = language === 'ta';

  useDocumentMetadata(t('notFound.title'), t('notFound.subtitle'));

  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center text-center px-4 py-12">
      <div
        className="max-w-lg w-full p-8 sm:p-10 rounded-3xl border shadow-sm space-y-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
          <Search size={32} />
        </div>

        <div className="space-y-2">
          <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            404
          </div>
          <h1
            className={`text-2xl sm:text-3xl font-bold ${
              isTamil ? 'font-tamil' : ''
            }`}
            style={{ color: 'var(--text-primary)' }}
          >
            {t('notFound.title')}
          </h1>
          <p
            className={`text-sm sm:text-base max-w-md mx-auto ${
              isTamil ? 'font-tamil' : ''
            }`}
            style={{ color: 'var(--text-muted)' }}
          >
            {t('notFound.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            id="notfound-home-btn"
            className="btn-primary flex items-center gap-2 text-sm py-2.5 px-4"
          >
            <Home size={16} />
            <span className={isTamil ? 'font-tamil' : ''}>{t('notFound.goHome')}</span>
          </Link>
          <Link
            to="/kids"
            id="notfound-kids-btn"
            className="btn-secondary flex items-center gap-2 text-sm py-2.5 px-4"
          >
            <Sparkles size={16} className="text-amber-500" />
            <span className={isTamil ? 'font-tamil' : ''}>{t('notFound.exploreKids')}</span>
          </Link>
          <Link
            to="/tutorial"
            id="notfound-tutorial-btn"
            className="btn-secondary flex items-center gap-2 text-sm py-2.5 px-4"
          >
            <BookOpen size={16} />
            <span className={isTamil ? 'font-tamil' : ''}>{t('notFound.startTutorial')}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

