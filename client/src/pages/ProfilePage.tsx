import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, BarChart3, LogOut, Mail, Shield, Trash2 } from 'lucide-react';
import { useAuth } from '@features/auth/hooks/useAuth';
import { UserAvatar } from '@features/auth/components/UserMenu';
import { useTranslation } from '@shared/i18n';

export default function ProfilePage() {
  const { user, isLoading, signOut, deleteAccount } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
        Loading profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div
        className="max-w-lg mx-auto my-12 p-8 rounded-2xl border text-center"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <h1 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          Sign in required
        </h1>
        <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
          Please sign in to view your profile or manage your account.
        </p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2 text-sm px-5 py-2.5 no-underline">
          Back to Home
        </Link>
      </div>
    );
  }

  const providerLabel = user.providerData.some((p) => p.providerId === 'google.com')
    ? 'Google'
    : 'Email & Password';

  const handleDeleteAccount = async () => {
    setDeleteError(null);
    setIsDeleting(true);
    try {
      await deleteAccount();
      navigate('/');
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete account.');
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-4">
      <div
        className="p-6 sm:p-8 rounded-2xl border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <UserAvatar
            photoURL={user.photoURL}
            displayName={user.displayName}
            email={user.email}
            sizeClass="w-20 h-20 text-2xl"
          />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold truncate" style={{ color: 'var(--text-primary)' }}>
              {user.displayName || 'TypeBharat User'}
            </h1>
            {user.email && (
              <p className="flex items-center gap-2 text-sm mt-1 truncate" style={{ color: 'var(--text-muted)' }}>
                <Mail size={14} className="shrink-0" />
                <span className="truncate">{user.email}</span>
              </p>
            )}
            <p className="flex items-center gap-2 text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
              <Shield size={13} className="shrink-0" />
              <span>Signed in with {providerLabel}</span>
            </p>
          </div>
        </div>

        <div
          className="mt-6 pt-5 border-t flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <Link
            to="/dashboard"
            className="btn-ghost text-sm inline-flex items-center gap-2 no-underline"
          >
            <BarChart3 size={16} />
            <span>{t('nav.dashboard')}</span>
          </Link>

          <button
            type="button"
            onClick={() => signOut().then(() => navigate('/'))}
            className="btn-ghost text-sm inline-flex items-center gap-2"
          >
            <LogOut size={16} />
            <span>{t('nav.signOut')}</span>
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div
        className="p-6 sm:p-8 rounded-2xl border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'color-mix(in srgb, #ef4444 35%, var(--border-default))',
        }}
      >
        <div className="flex items-start gap-3">
          <AlertTriangle size={20} className="text-red-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h2 className="text-base font-semibold text-red-600 dark:text-red-400">
              Delete My Account
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              Permanently delete your TypeBharat account, profile, and saved typing sessions. This action cannot be undone.
            </p>

            {deleteError && (
              <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">
                {deleteError}
              </p>
            )}

            {!confirmingDelete ? (
              <button
                id="btn-delete-account"
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors"
              >
                <Trash2 size={15} />
                <span>Delete My Account</span>
              </button>
            ) : (
              <div className="mt-4 p-4 rounded-xl border bg-red-50/60 dark:bg-red-950/20 border-red-200 dark:border-red-900/50 space-y-3">
                <p className="text-sm font-medium text-red-700 dark:text-red-300">
                  Are you sure you want to permanently delete your account?
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    id="btn-confirm-delete-account"
                    type="button"
                    disabled={isDeleting}
                    onClick={handleDeleteAccount}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 transition-colors"
                  >
                    <Trash2 size={15} />
                    <span>{isDeleting ? 'Deleting...' : 'Yes, Delete My Account'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => {
                      setConfirmingDelete(false);
                      setDeleteError(null);
                    }}
                    className="btn-ghost text-sm px-4 py-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
