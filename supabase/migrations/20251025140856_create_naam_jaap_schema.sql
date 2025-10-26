/*
  # Naam Jaap Application Database Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, primary key, references auth.users)
      - `email` (text)
      - `full_name` (text)
      - `avatar_url` (text)
      - `total_jaap_count` (integer, default 0)
      - `current_streak` (integer, default 0)
      - `longest_streak` (integer, default 0)
      - `last_jaap_date` (date)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `goals`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `target_count` (integer)
      - `current_count` (integer, default 0)
      - `target_date` (date)
      - `completed` (boolean, default false)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `jaap_sessions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `count` (integer)
      - `duration_seconds` (integer)
      - `session_type` (text) - 'solo' or 'live'
      - `live_session_id` (uuid, nullable)
      - `created_at` (timestamptz)
    
    - `live_sessions`
      - `id` (uuid, primary key)
      - `host_id` (uuid, references profiles)
      - `title` (text)
      - `is_active` (boolean, default true)
      - `total_participants` (integer, default 0)
      - `total_jaaps` (integer, default 0)
      - `created_at` (timestamptz)
      - `ended_at` (timestamptz, nullable)
    
    - `achievements`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `badge_type` (text) - 'first_jaap', 'streak_7', 'streak_30', 'count_1000', etc.
      - `earned_at` (timestamptz)
    
    - `global_feed`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `action_type` (text) - 'jaap_milestone', 'streak_milestone', 'achievement'
      - `message` (text)
      - `count` (integer, nullable)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Public read access for leaderboard and global feed
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  avatar_url text,
  total_jaap_count integer DEFAULT 0 NOT NULL,
  current_streak integer DEFAULT 0 NOT NULL,
  longest_streak integer DEFAULT 0 NOT NULL,
  last_jaap_date date,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create goals table
CREATE TABLE IF NOT EXISTS goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_count integer NOT NULL,
  current_count integer DEFAULT 0 NOT NULL,
  target_date date,
  completed boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own goals"
  ON goals FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own goals"
  ON goals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own goals"
  ON goals FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own goals"
  ON goals FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create jaap_sessions table
CREATE TABLE IF NOT EXISTS jaap_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  count integer NOT NULL,
  duration_seconds integer NOT NULL,
  session_type text DEFAULT 'solo' NOT NULL,
  live_session_id uuid,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE jaap_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sessions"
  ON jaap_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions"
  ON jaap_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create live_sessions table
CREATE TABLE IF NOT EXISTS live_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  total_participants integer DEFAULT 0 NOT NULL,
  total_jaaps integer DEFAULT 0 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  ended_at timestamptz
);

ALTER TABLE live_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active live sessions"
  ON live_sessions FOR SELECT
  TO authenticated
  USING (is_active = true OR auth.uid() = host_id);

CREATE POLICY "Users can create live sessions"
  ON live_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = host_id);

CREATE POLICY "Hosts can update own live sessions"
  ON live_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = host_id)
  WITH CHECK (auth.uid() = host_id);

-- Create achievements table
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  badge_type text NOT NULL,
  earned_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(user_id, badge_type)
);

ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all achievements"
  ON achievements FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own achievements"
  ON achievements FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create global_feed table
CREATE TABLE IF NOT EXISTS global_feed (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action_type text NOT NULL,
  message text NOT NULL,
  count integer,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE global_feed ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view global feed"
  ON global_feed FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert to global feed"
  ON global_feed FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_profiles_total_jaap_count ON profiles(total_jaap_count DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_current_streak ON profiles(current_streak DESC);
CREATE INDEX IF NOT EXISTS idx_jaap_sessions_user_id ON jaap_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_jaap_sessions_created_at ON jaap_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_global_feed_created_at ON global_feed(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_live_sessions_is_active ON live_sessions(is_active);

-- Create function to update profile updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_goals_updated_at BEFORE UPDATE ON goals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();