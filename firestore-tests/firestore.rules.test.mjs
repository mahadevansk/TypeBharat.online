import { before, after, beforeEach, describe, it } from 'node:test';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from '@firebase/rules-unit-testing';
import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  writeBatch,
  setLogLevel,
} from 'firebase/firestore';

const __dirname = dirname(fileURLToPath(import.meta.url));
const RULES_PATH = resolve(__dirname, '..', 'firestore.rules');
const PROJECT_ID = 'demo-typebharat-rules-test';

let testEnv;

const validSession = (userId, overrides = {}) => ({
  user_id: userId,
  wpm: 42,
  accuracy: 96,
  duration_seconds: 60,
  mode: 'speed_test_timed',
  language: 'ta',
  created_at: '2026-12-26T11:25:00.123Z',
  ...overrides,
});

const validProfile = (userId, overrides = {}) => ({
  id: userId,
  display_name: 'Arun Kumar',
  total_sessions: 0,
  best_wpm: 0,
  average_wpm: 0,
  created_at: '2026-12-26T11:25:00.123Z',
  updated_at: '2026-12-26T11:25:00.123Z',
  ...overrides,
});

before(async () => {
  setLogLevel('error');
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync(RULES_PATH, 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

after(async () => {
  if (testEnv) await testEnv.cleanup();
});

describe('Unauthenticated (guest) access', () => {
  it('denies reading guest/anonymous sessions by anonymous_id', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'typing_sessions', 'guest-1'), {
        anonymous_id: 'anon_123_abc',
        wpm: 25,
        accuracy: 90,
        text_typed: 'அ',
        duration_seconds: 30,
        mode: 'lesson',
        language: 'ta',
        created_at: '2026-12-26T11:25:00.123Z',
      });
    });

    const unauthDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(unauthDb, 'typing_sessions', 'guest-1')));
    await assertFails(
      getDocs(query(collection(unauthDb, 'typing_sessions'), where('anonymous_id', '==', 'anon_123_abc')))
    );
  });

  it('denies creating, updating, or deleting typing_sessions unauthenticated', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'typing_sessions', 's1'), validSession('alice'));
    });

    const unauthDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(
      addDoc(collection(unauthDb, 'typing_sessions'), {
        anonymous_id: 'anon_999_xyz',
        wpm: 20,
        accuracy: 85,
        text_typed: 'தமிழ்',
        duration_seconds: 45,
        mode: 'speed_test',
        language: 'ta',
        created_at: '2026-12-26T11:25:00.123Z',
      })
    );
    await assertFails(updateDoc(doc(unauthDb, 'typing_sessions', 's1'), { wpm: 99 }));
    await assertFails(deleteDoc(doc(unauthDb, 'typing_sessions', 's1')));
  });

  it('denies reading, listing, creating, updating, or deleting user_profiles unauthenticated', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'user_profiles', 'alice'), validProfile('alice'));
    });

    const unauthDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(unauthDb, 'user_profiles', 'alice')));
    await assertFails(getDocs(collection(unauthDb, 'user_profiles')));
    await assertFails(setDoc(doc(unauthDb, 'user_profiles', 'anon'), validProfile('anon')));
    await assertFails(updateDoc(doc(unauthDb, 'user_profiles', 'alice'), { best_wpm: 150 }));
    await assertFails(deleteDoc(doc(unauthDb, 'user_profiles', 'alice')));
  });
});

describe('Authenticated owner access', () => {
  it('allows creating, querying, reading, and deleting own typing_sessions (incl. batch delete)', async () => {
    const aliceDb = testEnv.authenticatedContext('alice').firestore();

    const ref1 = await assertSucceeds(
      addDoc(collection(aliceDb, 'typing_sessions'), validSession('alice'))
    );
    const ref2 = await assertSucceeds(
      addDoc(
        collection(aliceDb, 'typing_sessions'),
        validSession('alice', { mode: 'lesson', language: 'hi', wpm: 0, accuracy: 0, duration_seconds: 1 })
      )
    );

    await assertSucceeds(getDoc(ref1));
    await assertSucceeds(
      getDocs(
        query(
          collection(aliceDb, 'typing_sessions'),
          where('user_id', '==', 'alice'),
          orderBy('created_at', 'desc'),
          limit(20)
        )
      )
    );

    // Mirrors deleteUserAccountData() batch deletion without a query limit
    const snap = await assertSucceeds(
      getDocs(query(collection(aliceDb, 'typing_sessions'), where('user_id', '==', 'alice')))
    );
    const batch = writeBatch(aliceDb);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await assertSucceeds(batch.commit());
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const s = await getDoc(doc(ctx.firestore(), 'typing_sessions', ref2.id));
      if (s.exists()) throw new Error('Expected session to be deleted');
    });
  });

  it('allows getting non-existent own profile, creating it once (with/without display_name), and deleting it', async () => {
    const aliceDb = testEnv.authenticatedContext('alice').firestore();
    const bobDb = testEnv.authenticatedContext('bob').firestore();

    await assertSucceeds(getDoc(doc(aliceDb, 'user_profiles', 'alice')));
    await assertSucceeds(setDoc(doc(aliceDb, 'user_profiles', 'alice'), validProfile('alice')));
    await assertSucceeds(getDoc(doc(aliceDb, 'user_profiles', 'alice')));
    await assertSucceeds(deleteDoc(doc(aliceDb, 'user_profiles', 'alice')));

    const noName = validProfile('bob');
    delete noName.display_name;
    await assertSucceeds(setDoc(doc(bobDb, 'user_profiles', 'bob'), noName));
  });

  it('denies updating own typing_sessions or user_profiles and listing user_profiles', async () => {
    const aliceDb = testEnv.authenticatedContext('alice').firestore();
    const sessionRef = await assertSucceeds(
      addDoc(collection(aliceDb, 'typing_sessions'), validSession('alice'))
    );
    await assertSucceeds(setDoc(doc(aliceDb, 'user_profiles', 'alice'), validProfile('alice')));

    await assertFails(updateDoc(sessionRef, { wpm: 200 }));
    await assertFails(updateDoc(doc(aliceDb, 'user_profiles', 'alice'), { best_wpm: 200 }));
    await assertFails(updateDoc(doc(aliceDb, 'user_profiles', 'alice'), { role: 'admin' }));
    await assertFails(getDocs(collection(aliceDb, 'user_profiles')));
  });
});

describe('Cross-user isolation', () => {
  it('denies reading, querying, creating, updating, or deleting another user data', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'typing_sessions', 'alice-s1'), validSession('alice'));
      await setDoc(doc(ctx.firestore(), 'user_profiles', 'alice'), validProfile('alice'));
    });

    const bobDb = testEnv.authenticatedContext('bob').firestore();

    await assertFails(getDoc(doc(bobDb, 'typing_sessions', 'alice-s1')));
    await assertFails(
      getDocs(query(collection(bobDb, 'typing_sessions'), where('user_id', '==', 'alice')))
    );
    await assertFails(getDocs(collection(bobDb, 'typing_sessions')));
    await assertFails(addDoc(collection(bobDb, 'typing_sessions'), validSession('alice')));
    await assertFails(updateDoc(doc(bobDb, 'typing_sessions', 'alice-s1'), { wpm: 10 }));
    await assertFails(deleteDoc(doc(bobDb, 'typing_sessions', 'alice-s1')));

    await assertFails(getDoc(doc(bobDb, 'user_profiles', 'alice')));
    await assertFails(setDoc(doc(bobDb, 'user_profiles', 'alice'), validProfile('alice')));
    await assertFails(updateDoc(doc(bobDb, 'user_profiles', 'alice'), { display_name: 'Hacked' }));
    await assertFails(deleteDoc(doc(bobDb, 'user_profiles', 'alice')));
  });
});

describe('Role / admin claims and unmatched collections', () => {
  it('prevents client-supplied role/isAdmin fields and grants no unpermitted admin bypass', async () => {
    const aliceDb = testEnv.authenticatedContext('alice').firestore();
    await assertFails(
      setDoc(doc(aliceDb, 'user_profiles', 'alice'), validProfile('alice', { role: 'admin' }))
    );
    await assertFails(
      setDoc(doc(aliceDb, 'user_profiles', 'alice'), validProfile('alice', { isAdmin: true }))
    );
    await assertFails(
      addDoc(collection(aliceDb, 'typing_sessions'), validSession('alice', { isAdmin: true }))
    );

    // No admin operations exist in the app yet, so even custom-claim admin tokens stay least-privilege
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'user_profiles', 'alice'), validProfile('alice'));
    });
    const adminDb = testEnv.authenticatedContext('ops', { admin: true }).firestore();
    await assertFails(getDoc(doc(adminDb, 'user_profiles', 'alice')));
    await assertFails(deleteDoc(doc(adminDb, 'user_profiles', 'alice')));
    await assertFails(setDoc(doc(adminDb, 'admin_config', 'settings'), { maintenance: true }));
  });

  it('denies access to all unmatched collections (lessons, feedback, settings, subcollections)', async () => {
    const unauthDb = testEnv.unauthenticatedContext().firestore();
    const aliceDb = testEnv.authenticatedContext('alice').firestore();

    for (const path of ['lessons/lesson-1', 'feedback/f1', 'keyboard_configs/ta', 'user_profiles/alice/secrets/s1']) {
      await assertFails(getDoc(doc(unauthDb, path)));
      await assertFails(setDoc(doc(unauthDb, path), { data: 'test' }));
      await assertFails(getDoc(doc(aliceDb, path)));
      await assertFails(setDoc(doc(aliceDb, path), { data: 'test' }));
    }
  });
});

describe('Schema and type validation', () => {
  it('rejects invalid typing_sessions payloads', async () => {
    const aliceDb = testEnv.authenticatedContext('alice').firestore();
    const badSessions = [
      validSession('alice', { wpm: 301 }),
      validSession('alice', { wpm: -1 }),
      validSession('alice', { wpm: '42' }),
      validSession('alice', { wpm: 42.5 }),
      validSession('alice', { accuracy: 101 }),
      validSession('alice', { accuracy: -1 }),
      validSession('alice', { duration_seconds: 0 }),
      validSession('alice', { duration_seconds: 7201 }),
      validSession('alice', { text_typed: 'unneeded' }),
      validSession('alice', { mode: 'hacked_mode' }),
      validSession('alice', { language: 'zz' }),
      validSession('alice', { created_at: 'not-a-date' }),
      validSession('alice', { anonymous_id: 'anon_123' }),
      validSession('alice', { extra: 'nope' }),
    ];

    for (const payload of badSessions) {
      await assertFails(addDoc(collection(aliceDb, 'typing_sessions'), payload));
    }

    const missingField = validSession('alice');
    delete missingField.mode;
    await assertFails(addDoc(collection(aliceDb, 'typing_sessions'), missingField));
  });

  it('rejects invalid user_profiles payloads', async () => {
    const aliceDb = testEnv.authenticatedContext('alice').firestore();
    const badProfiles = [
      validProfile('alice', { id: 'bob' }),
      validProfile('alice', { total_sessions: 99 }),
      validProfile('alice', { best_wpm: 150 }),
      validProfile('alice', { average_wpm: 120 }),
      validProfile('alice', { display_name: '' }),
      validProfile('alice', { display_name: 'x'.repeat(121) }),
      validProfile('alice', { display_name: 123 }),
      validProfile('alice', { created_at: '2026-12-26' }),
      validProfile('alice', { updated_at: 12345 }),
      validProfile('alice', { extra: 'nope' }),
    ];

    for (const payload of badProfiles) {
      await assertFails(setDoc(doc(aliceDb, 'user_profiles', 'alice'), payload));
    }
  });
});
