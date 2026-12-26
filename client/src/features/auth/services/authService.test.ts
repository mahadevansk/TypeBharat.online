import { describe, it, expect, beforeEach, vi } from 'vitest';

const {
  mockAuth,
  mockDeleteUser,
  mockReauthenticateWithPopup,
  mockDeleteUserAccountData,
} = vi.hoisted(() => ({
  mockAuth: {
    currentUser: null as {
      uid: string;
      providerData: { providerId: string }[];
      metadata: { lastSignInTime?: string };
    } | null,
  },
  mockDeleteUser: vi.fn(),
  mockReauthenticateWithPopup: vi.fn(),
  mockDeleteUserAccountData: vi.fn(),
}));

vi.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  signInWithPopup: vi.fn(),
  GoogleAuthProvider: vi.fn(),
  signOut: vi.fn(),
  onAuthStateChanged: vi.fn(),
  updateProfile: vi.fn(),
  deleteUser: mockDeleteUser,
  reauthenticateWithPopup: mockReauthenticateWithPopup,
}));

vi.mock('@shared/lib/firebase', () => ({
  auth: mockAuth,
  createUserProfile: vi.fn(),
  deleteUserAccountData: mockDeleteUserAccountData,
}));

import { deleteAccount } from './authService';

describe('authService.deleteAccount reauthentication guard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDeleteUserAccountData.mockResolvedValue(undefined);
    mockDeleteUser.mockResolvedValue(undefined);
  });

  it('rejects stale email/password sessions before deleting stored user data', async () => {
    mockAuth.currentUser = {
      uid: 'email-user',
      providerData: [{ providerId: 'password' }],
      metadata: { lastSignInTime: new Date(Date.now() - 10 * 60 * 1000).toISOString() },
    };

    await expect(deleteAccount()).rejects.toThrow(/sign out and sign back in/i);
    expect(mockDeleteUserAccountData).not.toHaveBeenCalled();
    expect(mockDeleteUser).not.toHaveBeenCalled();
  });

  it('does not delete stored data if Google reauthentication fails or is cancelled', async () => {
    mockAuth.currentUser = {
      uid: 'google-user',
      providerData: [{ providerId: 'google.com' }],
      metadata: { lastSignInTime: new Date(Date.now() - 10 * 60 * 1000).toISOString() },
    };
    mockReauthenticateWithPopup.mockRejectedValueOnce(new Error('auth/popup-closed-by-user'));

    await expect(deleteAccount()).rejects.toThrow('auth/popup-closed-by-user');
    expect(mockDeleteUserAccountData).not.toHaveBeenCalled();
    expect(mockDeleteUser).not.toHaveBeenCalled();
  });

  it('deletes stored data and Auth user when session is recent', async () => {
    mockAuth.currentUser = {
      uid: 'fresh-user',
      providerData: [{ providerId: 'password' }],
      metadata: { lastSignInTime: new Date(Date.now() - 60 * 1000).toISOString() },
    };

    await deleteAccount();
    expect(mockDeleteUserAccountData).toHaveBeenCalledWith('fresh-user');
    expect(mockDeleteUser).toHaveBeenCalledWith(mockAuth.currentUser);
  });

  it('propagates late auth/requires-recent-login failure for email users', async () => {
    mockAuth.currentUser = {
      uid: 'email-user',
      providerData: [{ providerId: 'password' }],
      metadata: { lastSignInTime: new Date(Date.now() - 60 * 1000).toISOString() },
    };
    mockDeleteUser.mockRejectedValueOnce({ code: 'auth/requires-recent-login' });

    await expect(deleteAccount()).rejects.toThrow(/sign out and sign back in/i);
    expect(mockDeleteUserAccountData).toHaveBeenCalledWith('email-user');
  });
});
