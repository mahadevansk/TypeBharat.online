import { useState, useEffect, useCallback } from 'react';
import { NavLink, Outlet, createBrowserRouter, RouterProvider, useLocation } from 'react-router-dom';
import { BookOpen, Keyboard, BarChart3, LogIn, LogOut, Home, Moon, Sun, Menu, X, Quote, Sparkles } from 'lucide-react';
import { Providers } from './providers';
import { appRouteChildren } from './routes';
import { RouteErrorBoundary } from '@shared/components/RouteErrorBoundary';
import AuthModal from '@features/auth/components/AuthModal';
import { useAuth } from '@features/auth/hooks/useAuth';
import { useTranslation } from '@shared/i18n';
import { TypingLanguageSelector } from '@features/keyboard/components/TypingLanguageSelector';
import { SiteLanguageSelector } from '@shared/components/SiteLanguageSelector';
import { SoundSettingsControl } from '@shared/components/SoundSettingsControl';

// ─── Theme Management ────────────────────────────────────────────────────────

function useTheme() {
  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem('tb_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('tb_theme', isDark ? 'dark' : 'light');
    } catch {
      /* ignore storage error */
    }
  }, [isDark]);

  const toggle = useCallback(() => setIsDark(prev => !prev), []);
  return { isDark, toggle };
}

// ─── TypeBharat Logo ─────────────────────────────────────────────────────────

function TypeBharatLogo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="2" y="4" width="28" height="24" rx="5" fill="currentColor" className="text-slate-800 dark:text-slate-200" />
      <rect x="3.5" y="5.5" width="25" height="21" rx="4" fill="currentColor" className="text-slate-700 dark:text-slate-300" />
      <rect x="7" y="8" width="18" height="16" rx="3" className="fill-white dark:fill-slate-800" />
      <text x="16" y="21" textAnchor="middle" fontFamily="Noto Sans Tamil, sans-serif" fontWeight="700" fontSize="12" className="fill-brand">அ</text>
    </svg>
  );
}

// ─── Shell Layout ─────────────────────────────────────────────────────────────
// Shared header + nav rendered for every route.
// Children render inside <Outlet />.

function Shell() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { isDark, toggle: toggleTheme } = useTheme();
  const { user, signOut } = useAuth();
  const { t } = useTranslation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link ${isActive ? 'nav-link-active' : ''}`;

  const navItems = [
    { to: '/', label: t('nav.home'), icon: <Home size={17} />, end: true, key: 'home' },
    { to: '/vision', label: t('nav.vision'), icon: <Quote size={17} />, key: 'vision' },
    { to: '/tutorial', label: t('nav.tutorial'), icon: <BookOpen size={17} />, key: 'tutorial' },
    { to: '/kids', label: t('nav.kids'), icon: <Sparkles size={17} />, key: 'kids' },
    { to: '/speed-test', label: t('nav.speedTest'), icon: <Keyboard size={17} />, key: 'speedtest' },
    { to: '/dashboard', label: t('nav.dashboard'), icon: <BarChart3 size={17} />, key: 'dashboard' },
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* ── Header ── */}
      <header
        className="sticky top-0 z-40 backdrop-blur-md border-b"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 85%, transparent)',
          borderColor: 'var(--border-default)',
        }}
      >
        <div className="w-full px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-4 h-14">
            {/* Logo */}
            <NavLink to="/" className="flex items-center gap-2 no-underline shrink-0">
              <TypeBharatLogo className="w-7 h-7" />
              <div className="flex items-baseline gap-0.5">
                <span className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  Type
                </span>
                <span className="text-lg font-bold" style={{ color: 'var(--brand-primary)' }}>
                  Bharat
                </span>
              </div>
            </NavLink>

            {/* Desktop Nav */}
            <nav className="hidden xl:flex items-center gap-1 min-w-0 overflow-x-auto">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  id={`nav-${item.key}`}
                  to={item.to}
                  end={item.end}
                  className={navLinkClass}
                >
                  {item.icon}
                  <span className="font-script">{item.label}</span>
                </NavLink>
              ))}
            </nav>

            {/* Right controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Typing Language Selector */}
              <TypingLanguageSelector />

              {/* Site Interface Language Selector */}
              <SiteLanguageSelector />

              {/* Keyboard Sound Settings Control */}
              <SoundSettingsControl />

              {/* Theme toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="btn-ghost p-2"
                aria-label={isDark ? t('nav.themeLight') : t('nav.themeDark')}
              >
                {isDark ? <Sun size={17} /> : <Moon size={17} />}
              </button>

              {/* Auth button */}
              {user ? (
                <button
                  id="btn-signout"
                  onClick={() => signOut()}
                  className="hidden sm:flex btn-ghost text-sm whitespace-nowrap"
                >
                  <LogOut size={16} />
                  <span>{t('nav.signOut')}</span>
                </button>
              ) : (
                <button
                  id="btn-login"
                  onClick={() => setShowAuthModal(true)}
                  className="btn-primary text-sm py-2 px-3 sm:px-4 whitespace-nowrap"
                >
                  <LogIn size={16} />
                  <span className="hidden sm:inline">{t('nav.signIn')}</span>
                </button>
              )}

              {/* Mobile / Tablet menu toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                className="xl:hidden btn-ghost p-2"
                aria-expanded={mobileMenuOpen}
                aria-label={t('nav.menuToggle')}
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Nav */}
          {mobileMenuOpen && (
            <nav className="xl:hidden py-3 border-t flex flex-col gap-1 max-h-[calc(100vh-3.5rem)] overflow-y-auto" style={{ borderColor: 'var(--border-default)' }}>
              <div className="px-2 py-2 flex flex-col sm:flex-row gap-2 border-b mb-1" style={{ borderColor: 'var(--border-default)' }}>
                <TypingLanguageSelector isMobile />
                <SiteLanguageSelector isMobile />
              </div>
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={navLinkClass}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.icon}
                  <span className="font-script">{item.label}</span>
                </NavLink>
              ))}
              {user && (
                <button
                  onClick={() => { signOut(); setMobileMenuOpen(false); }}
                  className="nav-link text-left"
                >
                  <LogOut size={17} />
                  <span>{t('nav.signOut')}</span>
                </button>
              )}
            </nav>
          )}
        </div>
      </header>

      {/* ── Main ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>

      {/* ── Footer ── */}
      <footer
        className="border-t py-8 mt-auto"
        style={{
          borderColor: 'var(--border-default)',
          backgroundColor: 'var(--bg-surface-secondary)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <TypeBharatLogo className="w-5 h-5" />
              <div>
                <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  TypeBharat
                </span>
                <span className="text-xs ml-2 font-script" style={{ color: 'var(--text-muted)' }}>
                  {t('footer.tagline')}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-xs" style={{ color: 'var(--text-muted)' }}>
              <NavLink to="/vision" className="hover:underline" style={{ color: 'var(--text-muted)' }}>
                {t('footer.vision')}
              </NavLink>
              <NavLink to="/tutorial" className="hover:underline" style={{ color: 'var(--text-muted)' }}>
                {t('footer.tutorial')}
              </NavLink>
              <NavLink to="/kids" className="hover:underline" style={{ color: 'var(--text-muted)' }}>
                {t('footer.kids')}
              </NavLink>
              <NavLink to="/speed-test" className="hover:underline" style={{ color: 'var(--text-muted)' }}>
                {t('footer.speedTest')}
              </NavLink>
              <NavLink to="/dashboard" className="hover:underline" style={{ color: 'var(--text-muted)' }}>
                {t('footer.dashboard')}
              </NavLink>
              <NavLink to="/privacy" className="hover:underline" style={{ color: 'var(--text-muted)' }}>
                {t('footer.privacy')}
              </NavLink>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t text-center text-xs" style={{ borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}>
            <p>
              {t('footer.subtitle')}
            </p>
            <p className="mt-1">
              {t('footer.copyright', { year: new Date().getFullYear() })}
            </p>
          </div>
        </div>
      </footer>

      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}
    </div>
  );
}

// ─── Router ───────────────────────────────────────────────────────────────────

const router = createBrowserRouter([
  {
    path: '/',
    element: <Shell />,
    errorElement: <RouteErrorBoundary />,
    children: appRouteChildren,
  },
]);

// ─── App entry point ─────────────────────────────────────────────────────────

export default function App() {
  return (
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  );
}
