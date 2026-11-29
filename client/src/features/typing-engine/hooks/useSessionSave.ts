import { useState, useCallback } from 'react';
import { saveTypingSession } from '@shared/lib/firebase';
import type { TypingSession } from '@shared/lib/firebase';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface UseSessionSaveReturn {
  saveStatus: SaveStatus;
  saveError: string | null;
  save: (session: Omit<TypingSession, 'id' | 'user_id' | 'anonymous_id' | 'created_at'>) => Promise<void>;
}

/**
 * useSessionSave — hook that wraps Supabase session persistence.
 *
 * Handles anonymous + authenticated users automatically via saveTypingSession().
 * Tracks save status for UI feedback (spinner, success tick, error message).
 *
 * Usage:
 *   const { save, saveStatus } = useSessionSave();
 *   await save({ wpm, accuracy, text_typed, duration_seconds, mode, language });
 */
export function useSessionSave(): UseSessionSaveReturn {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);

  const save = useCallback(
    async (
      session: Omit<TypingSession, 'id' | 'user_id' | 'anonymous_id' | 'created_at'>
    ) => {
      setSaveStatus('saving');
      setSaveError(null);
      try {
        await saveTypingSession(session);
        setSaveStatus('saved');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to save session';
        setSaveError(msg);
        setSaveStatus('error');
        console.error('[useSessionSave] Save failed:', err);
      }
    },
    []
  );

  return { saveStatus, saveError, save };
}
