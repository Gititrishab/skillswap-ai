-- ============================================================
-- V6: Categorized Onboarding & Filtering
-- Run this in Supabase SQL Editor
-- ============================================================

-- 1) Add primary_category to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS primary_category text
  CHECK (primary_category IN ('technical', 'non-technical', 'soft-skills'));

-- 2) Add user_role to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS user_role text DEFAULT 'both'
  CHECK (user_role IN ('learner', 'expert', 'both'));

-- 3) Add onboarding_complete flag (false until user picks a category)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS onboarding_complete boolean DEFAULT false;
