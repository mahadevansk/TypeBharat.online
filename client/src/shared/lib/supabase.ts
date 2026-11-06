import { createClient } from '@supabase/supabase-js';
import { readWithFallback } from './localStorageMigration';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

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
    anonymousId = `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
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
    language: 'ta',
  };
};

export const saveTypingSession = async (session: TypingSession) => {
  const sanitized = sanitizeSession(session);
  const { data: { user } } = await supabase.auth.getUser();

  const sessionData: TypingSession = {
    ...sanitized,
    user_id: user?.id,
    anonymous_id: user ? undefined : getAnonymousId(),
  };

  // Also backup to localStorage for reliable offline/guest access
  try {
    const raw = localStorage.getItem('typebharat_local_sessions') ?? localStorage.getItem('typeindia_local_sessions');
    const existing = raw ? JSON.parse(raw) : [];
    existing.unshift({ ...sessionData, created_at: new Date().toISOString() });
    localStorage.setItem('typebharat_local_sessions', JSON.stringify(existing.slice(0, 50)));
  } catch (e) {
    console.warn('Failed to write local session backup', e);
  }

  const { data, error } = await supabase
    .from('typing_sessions')
    .insert(sessionData)
    .select()
    .single();

  if (error) {
    console.warn('Supabase remote save failed; session preserved in local backup', error);
    return sessionData;
  }
  return data;
};

export const getUserSessions = async (limit = 10) => {
  const { data: { user } } = await supabase.auth.getUser();

  let query = supabase
    .from('typing_sessions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (user) {
    query = query.eq('user_id', user.id);
  } else {
    query = query.eq('anonymous_id', getAnonymousId());
  }

  try {
    const { data, error } = await query;
    if (!error && data && data.length > 0) return data;
  } catch (err) {
    console.warn('Failed to query remote sessions, using local backup', err);
  }

  try {
    const raw = readWithFallback('typebharat_local_sessions', 'typeindia_local_sessions');
    if (raw) return JSON.parse(raw).slice(0, limit);
  } catch {
    // ignore
  }
  return [];
};

export const getUserProfile = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const createUserProfile = async (userId: string, displayName?: string) => {
  const { data, error } = await supabase
    .from('user_profiles')
    .insert({
      id: userId,
      display_name: displayName,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};
