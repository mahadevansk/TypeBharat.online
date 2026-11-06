import { useEffect, useState, useCallback } from 'react';
import { TrendingUp, Target, Award, Clock, RefreshCw, Globe } from 'lucide-react';
import { getUserSessions, getUserProfile, TypingSession, UserProfile } from '@shared/lib/supabase';
import { useAuth } from '@features/auth/hooks/useAuth';
import { useTranslation, useDocumentMetadata } from '@shared/i18n';

const getLangLabel = (code: string, isTa: boolean) => {
  switch (code) {
    case 'ta': return { name: isTa ? 'தமிழ்' : 'Tamil', flag: '🇮🇳' };
    case 'hi': return { name: isTa ? 'இந்தி' : 'Hindi', flag: '🇮🇳' };
    case 'kn': return { name: isTa ? 'கன்னடம்' : 'Kannada', flag: '🇮🇳' };
    default: return { name: code.toUpperCase(), flag: '🌐' };
  }
};

export default function Dashboard() {
  const { user } = useAuth();
  const { t, language } = useTranslation();
  const isTamilUi = language === 'ta';
  useDocumentMetadata(t('meta.dashboardTitle'), t('meta.dashboardDesc'));

  const [sessions, setSessions] = useState<TypingSession[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [sessionsData, profileData] = await Promise.all([
        getUserSessions(20),
        user ? getUserProfile() : null,
      ]);
      setSessions(sessionsData || []);
      setProfile(profileData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats = {
    totalSessions: sessions.length,
    bestWpm: sessions.length > 0 ? Math.max(...sessions.map(s => s.wpm)) : 0,
    averageWpm: sessions.length > 0
      ? Math.round(sessions.reduce((a, s) => a + s.wpm, 0) / sessions.length)
      : 0,
    averageAccuracy: sessions.length > 0
      ? Math.round(sessions.reduce((a, s) => a + s.accuracy, 0) / sessions.length)
      : 0,
  };

  // Sessions by language for the breakdown bar
  const byLanguage = sessions.reduce<Record<string, number>>((acc, s) => {
    const key = s.language ?? 'unknown';
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  const formatDate = (ds: string) =>
    new Date(ds).toLocaleDateString(isTamilUi ? 'ta-IN' : 'en-IN', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <div className="text-slate-500 dark:text-slate-400 text-sm">{t('dashboard.loading')}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100">{t('dashboard.title')}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {user
              ? t('dashboard.welcomeUser', { displayName: profile?.display_name || user.email || '' })
              : t('dashboard.guestNotice')}
          </p>
        </div>
        <button
          id="btn-refresh-dashboard"
          onClick={() => loadData(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-orange-400 dark:hover:border-orange-500 hover:text-orange-600 transition-colors disabled:opacity-50 text-sm font-semibold shadow-sm"
        >
          <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
          {t('dashboard.refresh')}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {[
          { label: t('dashboard.totalSessions'), value: stats.totalSessions, icon: <Clock size={24} />, gradient: 'from-blue-600 to-indigo-700' },
          { label: t('dashboard.bestWpm'), value: stats.bestWpm, icon: <Award size={24} />, gradient: 'from-emerald-600 to-teal-700' },
          { label: t('dashboard.avgWpm'), value: stats.averageWpm, icon: <TrendingUp size={24} />, gradient: 'from-violet-600 to-purple-700' },
          { label: t('dashboard.avgAccuracy'), value: `${stats.averageAccuracy}%`, icon: <Target size={24} />, gradient: 'from-orange-500 to-amber-600' },
        ].map((card) => (
          <div key={card.label} className={`bg-gradient-to-br ${card.gradient} text-white rounded-2xl shadow-md p-5 flex flex-col justify-between`}>
            <div className="flex items-center justify-between mb-3 opacity-90">
              <span className="text-xs font-semibold">{card.label}</span>
              {card.icon}
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-black">{card.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Language Breakdown */}
      {sessions.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Globe size={18} className="text-orange-500" />
            {t('dashboard.sessionsByLang')}
          </h3>
          <div className="flex gap-4 flex-wrap">
            {Object.entries(byLanguage).map(([code, count]) => {
              const lang = getLangLabel(code, isTamilUi);
              const pct = Math.round((count / sessions.length) * 100);
              return (
                <div key={code} className="flex-1 min-w-[140px] bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-700 dark:text-slate-200 text-sm">{lang.flag} {lang.name}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{t('dashboard.sessionsCount', { count })}</span>
                  </div>
                  <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{pct}%</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Guest nudge */}
      {!user && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border-l-4 border-amber-500 p-4 rounded-r-xl">
          <p className="text-amber-900 dark:text-amber-200 text-xs sm:text-sm">
            {t('dashboard.guestNudge')}
          </p>
        </div>
      )}

      {/* Session History Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6">{t('dashboard.recentSessions')}</h3>

        {sessions.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <div className="text-5xl">⌨️</div>
            <p className="text-base text-slate-600 dark:text-slate-300 font-semibold">{t('dashboard.noSessions')}</p>
            <p className="text-xs text-slate-400">{t('dashboard.noSessionsSub')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 text-xs uppercase tracking-wider">
                  <th className="py-3 px-4 font-bold">{t('dashboard.colDate')}</th>
                  <th className="py-3 px-4 font-bold">{t('dashboard.colLang')}</th>
                  <th className="py-3 px-4 font-bold">{t('dashboard.colWpm')}</th>
                  <th className="py-3 px-4 font-bold">{t('dashboard.colAccuracy')}</th>
                  <th className="py-3 px-4 font-bold">{t('dashboard.colDuration')}</th>
                  <th className="py-3 px-4 font-bold">{t('dashboard.colMode')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sessions.map((session) => {
                  const lang = getLangLabel(session.language ?? '', isTamilUi);
                  return (
                    <tr key={session.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400 text-xs">
                        {session.created_at ? formatDate(session.created_at) : '—'}
                      </td>
                      <td className="py-3 px-4">
                        {lang ? (
                          <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">{lang.flag} {lang.name}</span>
                        ) : (
                          <span className="text-slate-400 text-xs">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`font-black text-base ${
                          session.wpm >= 30 ? 'text-emerald-600 dark:text-emerald-400' :
                          session.wpm >= 15 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'
                        }`}>
                          {session.wpm}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`font-bold ${
                          session.accuracy >= 95 ? 'text-emerald-600 dark:text-emerald-400' :
                          session.accuracy >= 80 ? 'text-amber-600 dark:text-amber-400' : 'text-rose-500 dark:text-rose-400'
                        }`}>
                          {session.accuracy}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400 text-xs">{session.duration_seconds}s</td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${
                          session.mode.includes('timed')
                            ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300'
                            : 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                        }`}>
                          {session.mode.replace(/_/g, ' ')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
