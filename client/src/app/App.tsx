import { useState } from 'react';
import { BookOpen, Keyboard, BarChart3, LogIn } from 'lucide-react';
import { Providers } from './providers';
import TutorialPage from '@pages/TutorialPage';
import SpeedTestPage from '@pages/SpeedTestPage';
import Dashboard from '@features/progress/components/Dashboard';
import AuthModal from '@features/auth/components/AuthModal';

type Tab = 'tutorial' | 'speedtest' | 'dashboard';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('tutorial');
  const [showAuthModal, setShowAuthModal] = useState(false);

  return (
    <Providers>
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
        <header className="bg-white shadow-sm border-b border-orange-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                  <Keyboard size={18} className="text-white" />
                </div>
                <span className="text-xl font-bold text-gray-800">TypeIndia</span>
                <span className="text-sm text-orange-600 font-medium">.io</span>
              </div>

              <nav className="flex items-center gap-1">
                <button
                  id="tab-tutorial"
                  onClick={() => setActiveTab('tutorial')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === 'tutorial'
                      ? 'bg-orange-100 text-orange-700'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  <BookOpen size={18} />
                  Tutorial
                </button>
                <button
                  id="tab-speedtest"
                  onClick={() => setActiveTab('speedtest')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === 'speedtest'
                      ? 'bg-orange-100 text-orange-700'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  <Keyboard size={18} />
                  Speed Test
                </button>
                <button
                  id="tab-dashboard"
                  onClick={() => setActiveTab('dashboard')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === 'dashboard'
                      ? 'bg-orange-100 text-orange-700'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  <BarChart3 size={18} />
                  Dashboard
                </button>
                <button
                  id="btn-login"
                  onClick={() => setShowAuthModal(true)}
                  className="flex items-center gap-2 px-4 py-2 ml-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors"
                >
                  <LogIn size={18} />
                  Sign In
                </button>
              </nav>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'tutorial' && <TutorialPage />}
          {activeTab === 'speedtest' && <SpeedTestPage />}
          {activeTab === 'dashboard' && <Dashboard />}
        </main>

        {showAuthModal && (
          <AuthModal onClose={() => setShowAuthModal(false)} />
        )}
      </div>
    </Providers>
  );
}
