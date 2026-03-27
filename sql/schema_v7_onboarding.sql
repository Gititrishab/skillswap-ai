-- ============================================
-- Schema V7: Categorized Onboarding
-- Run this in Supabase SQL Editor
-- ============================================

-- Create a user_role enum if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('learner', 'expert', 'both');
    END IF;
END $$;

-- Add new profile columns
ALTER TABLE public.Profiles 
ADD COLUMN IF NOT EXISTS primary_category text CHECK (primary_category IN ('technical', 'non-technical', 'soft-skills')),
ADD COLUMN IF NOT EXISTS user_role user_role;

-- Update existing profiles to a default if necessary (optional)
-- UPDATE public.Profiles SET primary_category = 'technical' WHERE primary_category IS NULL;
