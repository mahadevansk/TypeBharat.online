import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  deleteUser,
  reauthenticateWithPopup,
  type User,
} from 'firebase/auth';
import { auth, createUserProfile, deleteUserAccountData } from '@shared/lib/firebase';

export type AuthUser = User;
export type SsoProvider = 'google';

function requireAuth() {
  if (!auth) {
    throw new Error('Firebase Auth is not configured. Add VITE_FIREBASE_* environment variables.');
  }
  return auth;
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const credential = await signInWithEmailAndPassword(requireAuth(), email, password);
  return credential.user;
}

export async function signUp(
  email: string,
  password: string,
  displayName?: string
): Promise<AuthUser> {
  const credential = await createUserWithEmailAndPassword(requireAuth(), email, password);
  if (displayName) {
    await updateProfile(credential.user, { displayName });
  }
  await createUserProfile(credential.user.uid, displayName).catch((err) => {
    console.warn('Failed to create user profile document', err);
  });
  return credential.user;
}

export async function signInWithProvider(_providerName: SsoProvider): Promise<AuthUser> {
  const provider = new GoogleAuthProvider();
  const credential = await signInWithPopup(requireAuth(), provider);
  await createUserProfile(credential.user.uid, credential.user.displayName ?? undefined).catch((err) => {
    console.warn('Failed to create user profile document', err);
  });
  return credential.user;
}

export async function signOut(): Promise<void> {
  if (!auth) return;
  await firebaseSignOut(auth);
}

/** Permanently deletes the signed-in user's data and Firebase Auth account. */
export async function deleteAccount(): Promise<void> {
  const currentUser = requireAuth().currentUser;
  if (!currentUser) {
    throw new Error('No signed-in user found.');
  }

  const isGoogleUser = currentUser.providerData.some((p) => p.providerId === 'google.com');
  const lastSignInMs = currentUser.metadata.lastSignInTime
    ? Date.parse(currentUser.metadata.lastSignInTime)
    : 0;
  // Reauthenticate proactively if session is older than 4 minutes to avoid deleting data before auth fails
  if (isGoogleUser && Date.now() - lastSignInMs > 4 * 60 * 1000) {
    await reauthenticateWithPopup(currentUser, new GoogleAuthProvider());
  }

  await deleteUserAccountData(currentUser.uid);

  try {
    await deleteUser(currentUser);
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === 'auth/requires-recent-login') {
      if (isGoogleUser) {
        await reauthenticateWithPopup(currentUser, new GoogleAuthProvider());
        await deleteUser(currentUser);
        return;
      }
      throw new Error('Please sign out and sign back in before deleting your account.');
    }
    throw err;
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  if (!auth) return null;
  await auth.authStateReady();
  return auth.currentUser;
}

export function onAuthStateChange(
  callback: (user: AuthUser | null) => void
): { unsubscribe: () => void } {
  if (!auth) {
    return { unsubscribe: () => {} };
  }
  const unsubscribe = onAuthStateChanged(auth, callback);
  return { unsubscribe };
}
