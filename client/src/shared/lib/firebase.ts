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

let inMemoryAnonymousId: string | null = null;

export const getAnonymousId = (): string => {
  try {
    let anonymousId = localStorage.getItem('anonymous_id');
    if (!anonymousId) {
      anonymousId =
        inMemoryAnonymousId ??
        `anon_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
      inMemoryAnonymousId = anonymousId;
      localStorage.setItem('anonymous_id', anonymousId);
    } else {
      inMemoryAnonymousId = anonymousId;
    }
    return anonymousId;
  } catch {
    if (!inMemoryAnonymousId) {
      inMemoryAnonymousId = `anon_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
    }
    return inMemoryAnonymousId;
  }
};

export const sanitizeSession = (session: TypingSession): TypingSession => {
  const wpm = Math.max(0, Math.min(300, Math.round(Number(session.wpm) || 0)));
  const accuracy = Math.max(0, Math.min(100, Math.round(Number(session.accuracy) || 0)));
  const duration_seconds = Math.max(1, Math.min(7200, Math.round(Number(session.duration_seconds) || 1)));
  const mode = ['tutorial', 'speed_test', 'speed_test_timed', 'lesson'].includes(session.mode)
    ? session.mode
    : 'speed_test';

  return {
    wpm,
    accuracy,
    duration_seconds,
    mode,
    language: session.language || 'ta',
  };
};

const LOCAL_SESSIONS_KEY = 'typebharat_local_sessions';
const LOCAL_SESSIONS_KEY_LEGACY = 'typeindia_local_sessions';

const isValidCachedSession = (entry: unknown): entry is Record<string, unknown> => {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return false;
  const r = entry as Record<string, unknown>;
  return (
    typeof r.wpm === 'number' &&
    typeof r.accuracy === 'number' &&
    typeof r.duration_seconds === 'number' &&
    typeof r.mode === 'string'
  );
};

// Reads cached sessions, drops malformed entries, and scrubs legacy text_typed back to storage.
// Historical text_typed fields on existing Firestore documents are not retroactively modified.
const readLocalSessions = (key = LOCAL_SESSIONS_KEY): TypingSession[] => {
  try {
    const raw = key === LOCAL_SESSIONS_KEY
      ? readWithFallback(LOCAL_SESSIONS_KEY, LOCAL_SESSIONS_KEY_LEGACY)
      : localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    let needsRewrite = false;
    const cleaned: TypingSession[] = [];
    for (const entry of parsed) {
      if (!isValidCachedSession(entry)) {
        needsRewrite = true;
        continue;
      }
      if ('text_typed' in entry) {
        needsRewrite = true;
        const rest = { ...entry };
        delete rest.text_typed;
        cleaned.push(rest as unknown as TypingSession);
      } else {
        cleaned.push(entry as unknown as TypingSession);
      }
    }

    if (needsRewrite) {
      const writeTarget =
        key === LOCAL_SESSIONS_KEY && localStorage.getItem(LOCAL_SESSIONS_KEY) === null
          ? LOCAL_SESSIONS_KEY_LEGACY
          : key;
      writeLocalSessions(cleaned, writeTarget);
    }

    // When both keys exist, also scrub legacy typeindia_local_sessions so text_typed is not retained there
    if (
      key === LOCAL_SESSIONS_KEY &&
      localStorage.getItem(LOCAL_SESSIONS_KEY) !== null &&
      localStorage.getItem(LOCAL_SESSIONS_KEY_LEGACY) !== null
    ) {
      readLocalSessions(LOCAL_SESSIONS_KEY_LEGACY);
    }

    return cleaned;
  } catch {
    return [];
  }
};

const writeLocalSessions = (sessions: TypingSession[], key = LOCAL_SESSIONS_KEY): void => {
  try {
    if (sessions.length === 0) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(sessions.slice(0, 50)));
    }
  } catch (e) {
    console.warn('Failed to write local session backup', e);
  }
};

const matchesCurrentOwner = (
  session: TypingSession,
  userId: string | null,
  anonymousId: string | null
): boolean => (userId ? session.user_id === userId : Boolean(anonymousId && session.anonymous_id === anonymousId));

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
  const existing = readLocalSessions();
  existing.unshift(sessionData);
  writeLocalSessions(existing);

  // Guests remain local-only; Firestore rules require an authenticated owner
  if (!user || !db) {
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

const isSameSession = (a: TypingSession, b: TypingSession): boolean =>
  Boolean(a.id && b.id && a.id === b.id) ||
  (a.created_at === b.created_at &&
    a.mode === b.mode &&
    a.wpm === b.wpm &&
    a.accuracy === b.accuracy &&
    a.duration_seconds === b.duration_seconds);

export const getUserSessions = async (limitCount = 10): Promise<TypingSession[]> => {
  const user = auth?.currentUser ?? null;
  const userId = user?.uid ?? null;
  const anonymousId = user ? null : getAnonymousId();
  const localOwned = readLocalSessions().filter((s) =>
    matchesCurrentOwner(s, userId, anonymousId)
  );

  if (user && db) {
    try {
      const sessionsRef = collection(db, 'typing_sessions');
      const q = query(
        sessionsRef,
        where('user_id', '==', user.uid),
        orderBy('created_at', 'desc'),
        firestoreLimit(limitCount)
      );

      const snapshot = await getDocs(q);
      const remoteSessions = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<TypingSession, 'id'>),
      }));

      // Include offline-saved local sessions not yet present in remote results
      const unsyncedLocal = localOwned.filter(
        (local) => !remoteSessions.some((remote) => isSameSession(local, remote))
      );
      return [...unsyncedLocal, ...remoteSessions]
        .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
        .slice(0, limitCount);
    } catch (err) {
      console.warn('Failed to query remote sessions, using local backup', err);
    }
  }

  return localOwned.slice(0, limitCount);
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

  // Guard local cleanup so storage errors cannot abort Auth deletion after cloud cleanup
  try {
    for (const key of [LOCAL_SESSIONS_KEY, LOCAL_SESSIONS_KEY_LEGACY]) {
      if (localStorage.getItem(key) !== null) {
        writeLocalSessions(
          readLocalSessions(key).filter((s) => s.user_id !== userId),
          key
        );
      }
    }
  } catch (err) {
    console.warn('Failed to clean local session cache during account deletion', err);
  }
};
