import { useRouteError, isRouteErrorResponse, Link } from 'react-router-dom';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { useTranslation } from '@shared/i18n';
import NotFoundPage from '@pages/NotFoundPage';

export function RouteErrorBoundary() {
  const error = useRouteError();
  const { t, language } = useTranslation();
  const isTamil = language === 'ta';

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />;
  }

  const errorMessage = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText || ''}`
    : error instanceof Error
    ? error.message
    : typeof error === 'string'
    ? error
    : '';

  return (
    <div
      className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-12"
      style={{ backgroundColor: 'var(--bg-primary, transparent)' }}
    >
      <div
        className="max-w-md w-full p-8 rounded-3xl border shadow-sm space-y-6"
        style={{
          backgroundColor: 'var(--bg-surface, #ffffff)',
          borderColor: 'var(--border-default, #e2e8f0)',
        }}
      >
        <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
          <AlertTriangle size={32} />
        </div>

        <div className="space-y-2">
          <h1
            className={`text-2xl font-bold ${isTamil ? 'font-tamil' : ''}`}
            style={{ color: 'var(--text-primary, #0f172a)' }}
          >
            {t('errorPage.title')}
          </h1>
          <p
            className={`text-sm ${isTamil ? 'font-tamil' : ''}`}
            style={{ color: 'var(--text-muted, #64748b)' }}
          >
            {t('errorPage.subtitle')}
          </p>

          {errorMessage && (
            <p className="mt-2 text-xs font-mono p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 break-words text-left max-h-32 overflow-y-auto">
              {errorMessage}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary flex items-center gap-2 text-sm py-2.5 px-4"
          >
            <RefreshCw size={16} />
            <span className={isTamil ? 'font-tamil' : ''}>{t('errorPage.reload')}</span>
          </button>
          <Link
            to="/"
            className="btn-secondary flex items-center gap-2 text-sm py-2.5 px-4"
          >
            <Home size={16} />
            <span className={isTamil ? 'font-tamil' : ''}>{t('errorPage.goHome')}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

