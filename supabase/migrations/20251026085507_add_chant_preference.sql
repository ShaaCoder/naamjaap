/*
  # Add Chant Preference to Profiles

  1. Changes
    - Add `chant_preference` column to profiles table
    - Set default value to 'Radhe Radhe'
    - Add `custom_chant` column for user-defined mantras
  
  2. Notes
    - Users can select from popular chants or add their own
    - Default is 'Radhe Radhe' to maintain backward compatibility
*/

-- Add chant preference columns to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'chant_preference'
  ) THEN
    ALTER TABLE profiles ADD COLUMN chant_preference text DEFAULT 'Radhe Radhe' NOT NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'custom_chant'
  ) THEN
    ALTER TABLE profiles ADD COLUMN custom_chant text;
  END IF;
END $$;