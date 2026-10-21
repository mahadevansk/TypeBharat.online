import { useEffect, useState, useCallback } from 'react';
import { TrendingUp, Target, Award, Clock, RefreshCw, Globe } from 'lucide-react';
import { getUserSessions, getUserProfile, TypingSession, UserProfile } from '@shared/lib/supabase';
import { useAuth } from '@features/auth/hooks/useAuth';

// Language code → display name + flag
const LANG_LABELS: Record<string, { name: string; flag: string }> = {
  ta: { name: 'Tamil', flag: '🇮🇳' },
  hi: { name: 'Hindi', flag: '🇮🇳' },
  kn: { name: 'Kannada', flag: '🇮🇳' },
};

export default function Dashboard() {
  const { user } = useAuth();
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
    new Date(ds).toLocaleDateString('en-IN', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <div className="text-gray-500">Loading your progress…</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Your Progress</h1>
          <p className="text-gray-500 mt-1">
            {user ? `Welcome back, ${profile?.display_name || user.email}` : 'Tracking as guest (sign in to persist across devices)'}
          </p>
        </div>
        <button
          id="btn-refresh-dashboard"
          onClick={() => loadData(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:border-orange-300 hover:text-orange-600 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: 'Total Sessions', value: stats.totalSessions, icon: <Clock size={26} />, gradient: 'from-blue-500 to-blue-600' },
          { label: 'Best WPM', value: stats.bestWpm, icon: <Award size={26} />, gradient: 'from-green-500 to-emerald-600' },
          { label: 'Average WPM', value: stats.averageWpm, icon: <TrendingUp size={26} />, gradient: 'from-purple-500 to-violet-600' },
          { label: 'Avg Accuracy', value: `${stats.averageAccuracy}%`, icon: <Target size={26} />, gradient: 'from-orange-500 to-red-500' },
        ].map((card) => (
          <div key={card.label} className={`bg-gradient-to-br ${card.gradient} text-white rounded-2xl shadow-lg p-6`}>
            <div className="flex items-center gap-3 mb-3 opacity-90">
              {card.icon}
              <span className="text-sm font-semibold">{card.label}</span>
            </div>
            <div className="text-4xl font-bold">{card.value}</div>
          </div>
        ))}
      </div>

      {/* Language Breakdown */}
      {sessions.length > 0 && (
        <div className="bg-white rounded-2xl shadow border border-gray-100 p-6">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Globe size={20} className="text-orange-500" />
            Sessions by Language
          </h3>
          <div className="flex gap-4 flex-wrap">
            {Object.entries(byLanguage).map(([code, count]) => {
              const lang = LANG_LABELS[code] ?? { name: code.toUpperCase(), flag: '🌐' };
              const pct = Math.round((count / sessions.length) * 100);
              return (
                <div key={code} className="flex-1 min-w-[140px] bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-700">{lang.flag} {lang.name}</span>
                    <span className="text-sm text-gray-500">{count} sessions</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-orange-400 to-red-500 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-xs text-gray-400 mt-1">{pct}%</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Guest nudge */}
      {!user && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-5 rounded-r-xl">
          <p className="text-amber-800 text-sm">
            💡 <strong>Sign in</strong> to save your progress permanently and track improvement across devices.
            Guest sessions are stored only in this browser.
          </p>
        </div>
      )}

      {/* Session History Table */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Recent Sessions</h3>

        {sessions.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <div className="text-5xl">⌨️</div>
            <p className="text-lg text-gray-500">No sessions yet</p>
            <p className="text-sm text-gray-400">Complete a speed test to see your results here</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-100">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-500 uppercase tracking-wide">Language</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-500 uppercase tracking-wide">WPM</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-500 uppercase tracking-wide">Accuracy</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-500 uppercase tracking-wide">Duration</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-500 uppercase tracking-wide">Mode</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {sessions.map((session) => {
                  const lang = LANG_LABELS[session.language ?? ''] ?? null;
                  return (
                    <tr key={session.id} className="hover:bg-orange-50/40 transition-colors">
                      <td className="py-3 px-4 text-gray-500 text-sm">
                        {session.created_at ? formatDate(session.created_at) : '—'}
                      </td>
                      <td className="py-3 px-4">
                        {lang ? (
                          <span className="text-sm font-medium text-gray-700">{lang.flag} {lang.name}</span>
                        ) : (
                          <span className="text-sm text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`font-bold text-lg ${
                          session.wpm >= 30 ? 'text-green-600' :
                          session.wpm >= 15 ? 'text-yellow-600' : 'text-gray-500'
                        }`}>
                          {session.wpm}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`font-semibold ${
                          session.accuracy >= 95 ? 'text-green-600' :
                          session.accuracy >= 80 ? 'text-yellow-600' : 'text-red-500'
                        }`}>
                          {session.accuracy}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-500 text-sm">{session.duration_seconds}s</td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                          session.mode.includes('timed')
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-blue-100 text-blue-700'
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
