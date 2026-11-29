import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, LogOut, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '@shared/i18n';

export function UserAvatar({
  photoURL,
  displayName,
  email,
  sizeClass = 'w-8 h-8 text-xs',
}: {
  photoURL?: string | null;
  displayName?: string | null;
  email?: string | null;
  sizeClass?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const label = displayName || email || 'User';
  const initial = label.trim().charAt(0).toUpperCase() || 'U';

  if (photoURL && !imgFailed) {
    return (
      <img
        src={photoURL}
        alt={label}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover border`}
        style={{ borderColor: 'var(--border-default)' }}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} rounded-full inline-flex items-center justify-center font-semibold text-white shrink-0`}
      style={{ backgroundColor: 'var(--brand-primary)' }}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}

export function UserMenu() {
  const { user, signOut } = useAuth();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!user) return null;

  return (
    <div className="relative" ref={menuRef}>
      <button
        id="btn-user-menu"
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-1.5 rounded-full p-1 pr-2 transition-colors hover:opacity-90"
        style={{
          backgroundColor: 'var(--bg-surface-secondary)',
          border: '1px solid var(--border-default)',
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={user.displayName || user.email || 'Account menu'}
      >
        <UserAvatar
          photoURL={user.photoURL}
          displayName={user.displayName}
          email={user.email}
          sizeClass="w-7 h-7 text-xs"
        />
        <ChevronDown
          size={14}
          className={`transition-transform ${open ? 'rotate-180' : ''}`}
          style={{ color: 'var(--text-muted)' }}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-xl border shadow-lg py-1.5 z-50"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div className="px-3.5 py-2.5 border-b" style={{ borderColor: 'var(--border-default)' }}>
            <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
              {user.displayName || 'TypeBharat User'}
            </p>
            {user.email && (
              <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {user.email}
              </p>
            )}
          </div>

          <Link
            to="/profile"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3.5 py-2 text-sm no-underline transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            style={{ color: 'var(--text-primary)' }}
          >
            <User size={16} style={{ color: 'var(--text-muted)' }} />
            <span>Profile</span>
          </Link>

          <button
            id="btn-signout"
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            style={{ color: 'var(--text-primary)' }}
          >
            <LogOut size={16} style={{ color: 'var(--text-muted)' }} />
            <span>{t('nav.signOut')}</span>
          </button>
        </div>
      )}
    </div>
  );
}
