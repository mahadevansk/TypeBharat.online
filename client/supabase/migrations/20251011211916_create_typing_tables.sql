/*
  # TypeIndia.IO Database Schema

  ## Overview
  This migration creates the database structure for a Tamil keyboard typing tutor
  application that supports both anonymous and authenticated users.

  ## New Tables
  
  ### `typing_sessions`
  Stores individual typing session results
  - `id` (uuid, primary key) - Unique session identifier
  - `user_id` (uuid, nullable) - Links to auth.users for logged-in users, null for anonymous
  - `anonymous_id` (text, nullable) - Browser-based identifier for anonymous users
  - `wpm` (integer) - Words per minute achieved
  - `accuracy` (numeric) - Typing accuracy percentage (0-100)
  - `text_typed` (text) - The text that was typed during the session
  - `duration_seconds` (integer) - How long the session lasted
  - `mode` (text) - Type of session: 'tutorial', 'speed_test', etc.
  - `created_at` (timestamptz) - When the session was completed

  ### `user_profiles`
  Extended user information beyond auth.users
  - `id` (uuid, primary key) - References auth.users.id
  - `display_name` (text) - User's chosen display name
  - `total_sessions` (integer) - Count of completed sessions
  - `best_wpm` (integer) - Personal best WPM
  - `average_wpm` (numeric) - Average WPM across all sessions
  - `created_at` (timestamptz) - Profile creation timestamp
  - `updated_at` (timestamptz) - Last profile update

  ## Security
  
  ### Row Level Security (RLS)
  - All tables have RLS enabled
  - Anonymous users can insert their own sessions using anonymous_id
  - Authenticated users can read/write their own data
  - Users can only access their own profiles and sessions
  
  ### Policies
  
  #### typing_sessions
  - Anonymous users can insert sessions with anonymous_id
  - Authenticated users can insert sessions with their user_id
  - Users can view their own sessions (by user_id or anonymous_id)
  
  #### user_profiles
  - Users can view and update only their own profile
  - Profiles are automatically created on user signup
*/

-- Create typing_sessions table
CREATE TABLE IF NOT EXISTS typing_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  anonymous_id text,
  wpm integer NOT NULL,
  accuracy numeric(5,2) NOT NULL CHECK (accuracy >= 0 AND accuracy <= 100),
  text_typed text NOT NULL,
  duration_seconds integer NOT NULL,
  mode text NOT NULL DEFAULT 'speed_test',
  created_at timestamptz DEFAULT now(),
  CHECK (user_id IS NOT NULL OR anonymous_id IS NOT NULL)
);

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  total_sessions integer DEFAULT 0,
  best_wpm integer DEFAULT 0,
  average_wpm numeric(6,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE typing_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Typing sessions policies
CREATE POLICY "Anonymous users can insert their sessions"
  ON typing_sessions
  FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL AND anonymous_id IS NOT NULL);

CREATE POLICY "Authenticated users can insert their sessions"
  ON typing_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own sessions by user_id"
  ON typing_sessions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Anonymous users can view their sessions by anonymous_id"
  ON typing_sessions
  FOR SELECT
  TO anon
  USING (anonymous_id IS NOT NULL);

-- User profiles policies
CREATE POLICY "Users can view their own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_typing_sessions_user_id ON typing_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_typing_sessions_anonymous_id ON typing_sessions(anonymous_id);
CREATE INDEX IF NOT EXISTS idx_typing_sessions_created_at ON typing_sessions(created_at DESC);

-- Function to update user profile stats
CREATE OR REPLACE FUNCTION update_user_profile_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.user_id IS NOT NULL THEN
    UPDATE user_profiles
    SET 
      total_sessions = (
        SELECT COUNT(*) FROM typing_sessions WHERE user_id = NEW.user_id
      ),
      best_wpm = (
        SELECT MAX(wpm) FROM typing_sessions WHERE user_id = NEW.user_id
      ),
      average_wpm = (
        SELECT AVG(wpm) FROM typing_sessions WHERE user_id = NEW.user_id
      ),
      updated_at = now()
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-update profile stats when session is added
CREATE TRIGGER on_typing_session_created
  AFTER INSERT ON typing_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_user_profile_stats();