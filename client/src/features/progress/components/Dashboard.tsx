import { useEffect, useState } from 'react';
import { TrendingUp, Target, Award, Clock } from 'lucide-react';
import { getUserSessions, getUserProfile, TypingSession, UserProfile } from '@shared/lib/supabase';

export default function Dashboard() {
  // TODO (commit 7): replace with useAuth() from unified AuthContext
  const user = null;
  const [sessions, setSessions] = useState<TypingSession[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sessionsData, profileData] = await Promise.all([
        getUserSessions(10),
        user ? getUserProfile() : null,
      ]);
      setSessions(sessionsData || []);
      setProfile(profileData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    totalSessions: sessions.length,
    bestWpm: Math.max(...sessions.map(s => s.wpm), 0),
    averageWpm: sessions.length > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.wpm, 0) / sessions.length)
      : 0,
    averageAccuracy: sessions.length > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.accuracy, 0) / sessions.length)
      : 0,
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-xl text-gray-600">Loading your stats...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Your Progress</h2>
        <p className="text-gray-600">
          {user ? `Welcome back, ${user.email}!` : 'Track your typing progress'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <Clock size={28} />
            <span className="text-sm font-medium opacity-90">Total Sessions</span>
          </div>
          <div className="text-4xl font-bold">{stats.totalSessions}</div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <Award size={28} />
            <span className="text-sm font-medium opacity-90">Best WPM</span>
          </div>
          <div className="text-4xl font-bold">{stats.bestWpm}</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp size={28} />
            <span className="text-sm font-medium opacity-90">Average WPM</span>
          </div>
          <div className="text-4xl font-bold">{stats.averageWpm}</div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <Target size={28} />
            <span className="text-sm font-medium opacity-90">Avg Accuracy</span>
          </div>
          <div className="text-4xl font-bold">{stats.averageAccuracy}%</div>
        </div>
      </div>

      {!user && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 rounded-r-lg">
          <p className="text-yellow-800">
            💡 <strong>Tip:</strong> Sign in to save your progress permanently and track your improvement over time!
          </p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg p-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-6">Recent Sessions</h3>

        {sessions.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg mb-2">No sessions yet!</p>
            <p>Take a speed test to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">WPM</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Accuracy</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Duration</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Mode</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((session) => (
                  <tr key={session.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-600">
                      {session.created_at ? formatDate(session.created_at) : 'N/A'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-green-600">{session.wpm}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`font-semibold ${
                        session.accuracy >= 90 ? 'text-green-600' :
                        session.accuracy >= 70 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {session.accuracy}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{session.duration_seconds}s</td>
                    <td className="py-3 px-4">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm capitalize">
                        {session.mode.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
