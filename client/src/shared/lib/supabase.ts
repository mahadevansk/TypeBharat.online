import { createClient } from '@supabase/supabase-js';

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

export const saveTypingSession = async (session: TypingSession) => {
  const { data: { user } } = await supabase.auth.getUser();

  const sessionData: TypingSession = {
    ...session,
    user_id: user?.id,
    anonymous_id: user ? undefined : getAnonymousId(),
  };

  const { data, error } = await supabase
    .from('typing_sessions')
    .insert(sessionData)
    .select()
    .single();

  if (error) throw error;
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

  const { data, error } = await query;
  if (error) throw error;
  return data;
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
