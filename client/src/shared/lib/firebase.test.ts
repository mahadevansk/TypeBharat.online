import { describe, it, expect, beforeEach, vi } from 'vitest';

const { mockAddDoc, mockGetDocs, mockDeleteDoc, mockBatchDelete, mockBatchCommit, mockAuth } =
  vi.hoisted(() => ({
    mockAddDoc: vi.fn(),
    mockGetDocs: vi.fn(),
    mockDeleteDoc: vi.fn(),
    mockBatchDelete: vi.fn(),
    mockBatchCommit: vi.fn(),
    mockAuth: {
      currentUser: null as { uid: string } | null,
    },
  }));

vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({})),
  getApps: vi.fn(() => [{}]),
  getApp: vi.fn(() => ({})),
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => mockAuth),
}));

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
  collection: vi.fn((_db, name) => ({ name })),
  addDoc: mockAddDoc,
  query: vi.fn((...args) => ({ args })),
  where: vi.fn((...args) => ({ args })),
  orderBy: vi.fn((...args) => ({ args })),
  limit: vi.fn((n) => ({ n })),
  getDocs: mockGetDocs,
  doc: vi.fn((_db, col, id) => ({ col, id })),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
  deleteDoc: mockDeleteDoc,
  writeBatch: vi.fn(() => ({
    delete: mockBatchDelete,
    commit: mockBatchCommit,
  })),
}));

function createStorageMock() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
}

vi.stubGlobal('localStorage', createStorageMock());
vi.stubEnv('VITE_FIREBASE_API_KEY', 'test-api-key');
vi.stubEnv('VITE_FIREBASE_PROJECT_ID', 'test-project');

import {
  saveTypingSession,
  getUserSessions,
  deleteUserAccountData,
  getAnonymousId,
} from './firebase';

describe('firebase client session scoping & guest isolation', () => {
  beforeEach(() => {
    localStorage.clear();
    mockAuth.currentUser = null;
    vi.clearAllMocks();
    mockBatchCommit.mockResolvedValue(undefined);
    mockDeleteDoc.mockResolvedValue(undefined);
  });

  it('skips Firestore writes for guests and omits text_typed', async () => {
    const saved = await saveTypingSession({
      wpm: 45,
      accuracy: 96,
      duration_seconds: 60,
      mode: 'speed_test_timed',
      language: 'ta',
      ...({ text_typed: 'secret typed text' } as Record<string, unknown>),
    });

    expect(mockAddDoc).not.toHaveBeenCalled();
    expect(saved.anonymous_id).toBe(getAnonymousId());
    expect('text_typed' in saved).toBe(false);

    const cached = JSON.parse(localStorage.getItem('typebharat_local_sessions') ?? '[]');
    expect(cached).toHaveLength(1);
    expect('text_typed' in cached[0]).toBe(false);
  });

  it('skips Firestore reads for guests and scopes local sessions to current guest only', async () => {
    const currentAnon = getAnonymousId();
    localStorage.setItem(
      'typebharat_local_sessions',
      JSON.stringify([
        { anonymous_id: currentAnon, wpm: 30, accuracy: 90, duration_seconds: 30, mode: 'lesson', language: 'ta' },
        { anonymous_id: 'anon_other', wpm: 50, accuracy: 95, duration_seconds: 30, mode: 'lesson', language: 'ta' },
        { user_id: 'user-a', wpm: 70, accuracy: 98, duration_seconds: 60, mode: 'speed_test_timed', language: 'ta' },
      ])
    );

    const sessions = await getUserSessions(20);
    expect(mockGetDocs).not.toHaveBeenCalled();
    expect(sessions).toHaveLength(1);
    expect(sessions[0].anonymous_id).toBe(currentAnon);
  });

  it('scopes local fallback reads to the signed-in user only', async () => {
    mockAuth.currentUser = { uid: 'user-a' };
    mockGetDocs.mockRejectedValueOnce(new Error('offline'));

    localStorage.setItem(
      'typebharat_local_sessions',
      JSON.stringify([
        { user_id: 'user-a', wpm: 60, accuracy: 97, duration_seconds: 60, mode: 'speed_test_timed', language: 'ta' },
        { user_id: 'user-b', wpm: 80, accuracy: 99, duration_seconds: 60, mode: 'speed_test_timed', language: 'ta' },
        { anonymous_id: 'anon_123', wpm: 25, accuracy: 88, duration_seconds: 30, mode: 'lesson', language: 'ta' },
      ])
    );

    const sessions = await getUserSessions(20);
    expect(sessions).toHaveLength(1);
    expect(sessions[0].user_id).toBe('user-a');
  });

  it('deletes only the target user local sessions without clearing other users or guests', async () => {
    mockGetDocs.mockResolvedValueOnce({ docs: [] });

    localStorage.setItem(
      'typebharat_local_sessions',
      JSON.stringify([
        { user_id: 'user-a', wpm: 60, accuracy: 97, duration_seconds: 60, mode: 'speed_test_timed', language: 'ta' },
        { user_id: 'user-b', wpm: 80, accuracy: 99, duration_seconds: 60, mode: 'speed_test_timed', language: 'ta' },
        { anonymous_id: 'anon_123', wpm: 25, accuracy: 88, duration_seconds: 30, mode: 'lesson', language: 'ta' },
      ])
    );
    localStorage.setItem(
      'typeindia_local_sessions',
      JSON.stringify([
        { user_id: 'user-a', wpm: 40, accuracy: 92, duration_seconds: 30, mode: 'lesson', language: 'ta' },
      ])
    );

    await deleteUserAccountData('user-a');

    const remaining = JSON.parse(localStorage.getItem('typebharat_local_sessions') ?? '[]');
    expect(remaining).toHaveLength(2);
    expect(remaining.some((s: { user_id?: string }) => s.user_id === 'user-a')).toBe(false);
    expect(localStorage.getItem('typeindia_local_sessions')).toBeNull();
  });

  it('merges unsynced offline sessions with older remote sessions and strips legacy text_typed', async () => {
    mockAuth.currentUser = { uid: 'user-a' };
    mockGetDocs.mockResolvedValueOnce({
      docs: [
        {
          id: 'remote-1',
          data: () => ({
            user_id: 'user-a',
            wpm: 55,
            accuracy: 95,
            duration_seconds: 60,
            mode: 'speed_test_timed',
            language: 'ta',
            created_at: '2026-12-26T10:00:00.000Z',
          }),
        },
      ],
    });

    localStorage.setItem(
      'typebharat_local_sessions',
      JSON.stringify([
        {
          user_id: 'user-a',
          wpm: 62,
          accuracy: 97,
          duration_seconds: 60,
          mode: 'speed_test_timed',
          language: 'ta',
          text_typed: 'legacy cached text',
          created_at: '2026-12-26T11:00:00.000Z',
        },
        {
          // Duplicate of remote-1 in local backup — should be deduplicated
          user_id: 'user-a',
          wpm: 55,
          accuracy: 95,
          duration_seconds: 60,
          mode: 'speed_test_timed',
          language: 'ta',
          created_at: '2026-12-26T10:00:00.000Z',
        },
      ])
    );

    const sessions = await getUserSessions(20);
    expect(sessions).toHaveLength(2);
    expect(sessions[0].wpm).toBe(62);
    expect('text_typed' in sessions[0]).toBe(false);
    expect(sessions[1].id).toBe('remote-1');

    // Legacy text_typed is also scrubbed from localStorage on read
    const persisted = JSON.parse(localStorage.getItem('typebharat_local_sessions') ?? '[]');
    expect(persisted).toHaveLength(2);
    expect('text_typed' in persisted[0]).toBe(false);
  });

  it('scrubs legacy text_typed from both typebharat and typeindia keys when both exist', async () => {
    mockAuth.currentUser = null;
    const currentAnon = getAnonymousId();
    localStorage.setItem(
      'typebharat_local_sessions',
      JSON.stringify([
        {
          anonymous_id: currentAnon,
          wpm: 40,
          accuracy: 92,
          duration_seconds: 30,
          mode: 'lesson',
          language: 'ta',
          text_typed: 'new key typed text',
        },
      ])
    );
    localStorage.setItem(
      'typeindia_local_sessions',
      JSON.stringify([
        {
          anonymous_id: currentAnon,
          wpm: 35,
          accuracy: 90,
          duration_seconds: 30,
          mode: 'lesson',
          language: 'ta',
          text_typed: 'legacy key typed text',
        },
      ])
    );

    const sessions = await getUserSessions(20);
    expect(sessions).toHaveLength(1);
    expect('text_typed' in sessions[0]).toBe(false);

    const primary = JSON.parse(localStorage.getItem('typebharat_local_sessions') ?? '[]');
    const legacy = JSON.parse(localStorage.getItem('typeindia_local_sessions') ?? '[]');
    expect('text_typed' in primary[0]).toBe(false);
    expect('text_typed' in legacy[0]).toBe(false);
  });

  it('ignores malformed cached array entries and resolves cleanly when localStorage throws', async () => {
    mockAuth.currentUser = null;
    const currentAnon = getAnonymousId();
    localStorage.setItem(
      'typebharat_local_sessions',
      JSON.stringify([
        null,
        'corrupt',
        42,
        ['nested'],
        { anonymous_id: currentAnon, wpm: 'bad-type' },
        { anonymous_id: currentAnon, wpm: 48, accuracy: 94, duration_seconds: 30, mode: 'lesson', language: 'ta' },
      ])
    );

    const cleaned = await getUserSessions(20);
    expect(cleaned).toHaveLength(1);
    expect(cleaned[0].wpm).toBe(48);

    // Storage access throwing on guest read/save must not reject
    const getItemSpy = vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const setItemSpy = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    await expect(getUserSessions(20)).resolves.toEqual([]);
    await expect(
      saveTypingSession({ wpm: 30, accuracy: 90, duration_seconds: 20, mode: 'lesson', language: 'ta' })
    ).resolves.toMatchObject({ wpm: 30, mode: 'lesson' });

    getItemSpy.mockRestore();
    setItemSpy.mockRestore();
  });

  it('retains a previously read stored anonymous ID in memory when storage later throws', () => {
    localStorage.setItem('anonymous_id', 'anon_existing_123');
    expect(getAnonymousId()).toBe('anon_existing_123');

    const getItemSpy = vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    expect(getAnonymousId()).toBe('anon_existing_123');
    getItemSpy.mockRestore();
  });

  it('does not throw from deleteUserAccountData when localStorage throws', async () => {
    mockGetDocs.mockResolvedValueOnce({ docs: [] });
    const getItemSpy = vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    await expect(deleteUserAccountData('user-a')).resolves.toBeUndefined();
    getItemSpy.mockRestore();
  });
});
