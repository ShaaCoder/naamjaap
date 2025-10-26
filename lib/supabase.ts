import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  total_jaap_count: number;
  current_streak: number;
  longest_streak: number;
  last_jaap_date: string | null;
  chant_preference: string;
  custom_chant: string | null;
  created_at: string;
  updated_at: string;
};

export const POPULAR_CHANTS = [
  'Radhe Radhe',
  'Hare Krishna',
  'Om',
  'Ram',
  'Jai Shri Ram',
  'Om Namah Shivaya',
  'Hari Om',
  'Jai Mata Di',
  'Om Shanti',
  'Gayatri Mantra',
];

export type Goal = {
  id: string;
  user_id: string;
  target_count: number;
  current_count: number;
  target_date: string | null;
  completed: boolean;
  created_at: string;
  updated_at: string;
};

export type JaapSession = {
  id: string;
  user_id: string;
  count: number;
  duration_seconds: number;
  session_type: 'solo' | 'live';
  live_session_id: string | null;
  created_at: string;
};

export type LiveSession = {
  id: string;
  host_id: string;
  title: string;
  is_active: boolean;
  total_participants: number;
  total_jaaps: number;
  created_at: string;
  ended_at: string | null;
};

export type Achievement = {
  id: string;
  user_id: string;
  badge_type: string;
  earned_at: string;
};

export type GlobalFeedItem = {
  id: string;
  user_id: string;
  action_type: string;
  message: string;
  count: number | null;
  created_at: string;
};
