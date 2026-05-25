import { useState } from 'react';
import { NavLink, Outlet, createBrowserRouter, RouterProvider } from 'react-router-dom';
import { BookOpen, Keyboard, BarChart3, LogIn, Home } from 'lucide-react';
import { Providers } from './providers';
import TutorialPage from '@pages/TutorialPage';
import SpeedTestPage from '@pages/SpeedTestPage';
import DashboardPage from '@pages/DashboardPage';
import HomePage from '@pages/HomePage';
import AuthModal from '@features/auth/components/AuthModal';

// ─── Shell Layout ─────────────────────────────────────────────────────────────
// Shared header + nav rendered for every route.
// Children render inside <Outlet />.

function Shell() {
  const [showAuthModal, setShowAuthModal] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
      isActive
        ? 'bg-orange-100 text-orange-700'
        : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
    }`;

  return (
    <Providers>
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
        <header className="bg-white shadow-sm border-b border-orange-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <NavLink to="/" className="flex items-center gap-3 no-underline">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                  <Keyboard size={18} className="text-white" />
                </div>
                <span className="text-xl font-bold text-gray-800">TypeIndia</span>
                <span className="text-sm text-orange-600 font-medium">.io</span>
              </NavLink>

              <nav className="flex items-center gap-1">
                <NavLink id="nav-home" to="/" end className={navLinkClass}>
                  <Home size={18} />
                  Home
                </NavLink>
                <NavLink id="nav-tutorial" to="/tutorial" className={navLinkClass}>
                  <BookOpen size={18} />
                  Tutorial
                </NavLink>
                <NavLink id="nav-speedtest" to="/speed-test" className={navLinkClass}>
                  <Keyboard size={18} />
                  Speed Test
                </NavLink>
                <NavLink id="nav-dashboard" to="/dashboard" className={navLinkClass}>
                  <BarChart3 size={18} />
                  Dashboard
                </NavLink>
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
          <Outlet />
        </main>

        {showAuthModal && (
          <AuthModal onClose={() => setShowAuthModal(false)} />
        )}
      </div>
    </Providers>
  );
}

// ─── Router ───────────────────────────────────────────────────────────────────

const router = createBrowserRouter([
  {
    path: '/',
    element: <Shell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'tutorial', element: <TutorialPage /> },
      { path: 'speed-test', element: <SpeedTestPage /> },
      { path: 'dashboard', element: <DashboardPage /> },
    ],
  },
]);

// ─── App entry point ─────────────────────────────────────────────────────────

export default function App() {
  return <RouterProvider router={router} />;
}
