import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  orderBy,
  limit as firestoreLimit,
  getDocs,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import { readWithFallback } from './localStorageMigration';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export { app, auth, db, isFirebaseConfigured };

export interface TypingSession {
  id?: string;
  user_id?: string;
  anonymous_id?: string;
  wpm: number;
  accuracy: number;
  text_typed: string;
  duration_seconds: number;
  mode: string;
  /** ISO 639-1 code of the typed language e.g. 'ta', 'hi', 'kn' */
  language?: string;
  created_at?: string;
}

export interface UserProfile {
  id: string;
  display_name?: string;
  total_sessions: number;
  best_wpm: number;
  average_wpm: number;
  created_at?: string;
  updated_at?: string;
}

export const getAnonymousId = (): string => {
  let anonymousId = localStorage.getItem('anonymous_id');
  if (!anonymousId) {
    anonymousId = `anon_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
    localStorage.setItem('anonymous_id', anonymousId);
  }
  return anonymousId;
};

export const sanitizeSession = (session: TypingSession): TypingSession => {
  const wpm = Math.max(0, Math.min(300, Math.round(Number(session.wpm) || 0)));
  const accuracy = Math.max(0, Math.min(100, Math.round(Number(session.accuracy) || 0)));
  const duration_seconds = Math.max(1, Math.min(7200, Math.round(Number(session.duration_seconds) || 1)));
  const text_typed = (session.text_typed || '').slice(0, 5000);
  const mode = ['tutorial', 'speed_test', 'speed_test_timed', 'lesson'].includes(session.mode)
    ? session.mode
    : 'speed_test';

  return {
    ...session,
    wpm,
    accuracy,
    duration_seconds,
    text_typed,
    mode,
    language: session.language || 'ta',
  };
};

export const saveTypingSession = async (session: TypingSession): Promise<TypingSession> => {
  const sanitized = sanitizeSession(session);
  const user = auth?.currentUser ?? null;
  const now = new Date().toISOString();

  const sessionData: TypingSession = {
    ...sanitized,
    ...(user ? { user_id: user.uid } : { anonymous_id: getAnonymousId() }),
    created_at: now,
  };

  // Always backup to localStorage for reliable offline/guest access
  try {
    const raw = localStorage.getItem('typebharat_local_sessions') ?? localStorage.getItem('typeindia_local_sessions');
    const existing = raw ? JSON.parse(raw) : [];
    existing.unshift(sessionData);
    localStorage.setItem('typebharat_local_sessions', JSON.stringify(existing.slice(0, 50)));
  } catch (e) {
    console.warn('Failed to write local session backup', e);
  }

  if (!db) {
    return sessionData;
  }

  try {
    const docRef = await addDoc(collection(db, 'typing_sessions'), sessionData);
    return { ...sessionData, id: docRef.id };
  } catch (error) {
    console.warn('Firebase remote save failed; session preserved in local backup', error);
    return sessionData;
  }
};

export const getUserSessions = async (limitCount = 10): Promise<TypingSession[]> => {
  const user = auth?.currentUser ?? null;

  if (db) {
    try {
      const sessionsRef = collection(db, 'typing_sessions');
      const q = user
        ? query(
            sessionsRef,
            where('user_id', '==', user.uid),
            orderBy('created_at', 'desc'),
            firestoreLimit(limitCount)
          )
        : query(
            sessionsRef,
            where('anonymous_id', '==', getAnonymousId()),
            orderBy('created_at', 'desc'),
            firestoreLimit(limitCount)
          );

      const snapshot = await getDocs(q);
      const remoteSessions = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<TypingSession, 'id'>),
      }));
      if (remoteSessions.length > 0) return remoteSessions;
    } catch (err) {
      console.warn('Failed to query remote sessions, using local backup', err);
    }
  }

  try {
    const raw = readWithFallback('typebharat_local_sessions', 'typeindia_local_sessions');
    if (raw) return JSON.parse(raw).slice(0, limitCount);
  } catch {
    // ignore
  }
  return [];
};

export const getUserProfile = async (): Promise<UserProfile | null> => {
  const user = auth?.currentUser;
  if (!db || !user) return null;

  const snap = await getDoc(doc(db, 'user_profiles', user.uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<UserProfile, 'id'>) };
};

export const createUserProfile = async (
  userId: string,
  displayName?: string
): Promise<UserProfile | null> => {
  if (!db) return null;

  const profileRef = doc(db, 'user_profiles', userId);
  const existing = await getDoc(profileRef);
  if (existing.exists()) {
    return { id: existing.id, ...(existing.data() as Omit<UserProfile, 'id'>) };
  }

  const now = new Date().toISOString();
  const profile: UserProfile = {
    id: userId,
    ...(displayName ? { display_name: displayName } : {}),
    total_sessions: 0,
    best_wpm: 0,
    average_wpm: 0,
    created_at: now,
    updated_at: now,
  };

  await setDoc(profileRef, profile);
  return profile;
};

/** Deletes the user's Firestore profile, typing sessions, and local session cache. */
export const deleteUserAccountData = async (userId: string): Promise<void> => {
  if (db) {
    const sessionsSnap = await getDocs(
      query(collection(db, 'typing_sessions'), where('user_id', '==', userId))
    );
    // Firestore batches allow up to 500 operations
    for (let i = 0; i < sessionsSnap.docs.length; i += 450) {
      const batch = writeBatch(db);
      sessionsSnap.docs.slice(i, i + 450).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
    await deleteDoc(doc(db, 'user_profiles', userId));
  }

  localStorage.removeItem('typebharat_local_sessions');
  localStorage.removeItem('typeindia_local_sessions');
};
