-- ============================================
-- Schema V4: LinkedIn-style Profile System
-- Run this in Supabase SQL Editor
-- ============================================

-- Add new profile columns
ALTER TABLE public.Profiles ADD COLUMN IF NOT EXISTS headline text;
ALTER TABLE public.Profiles ADD COLUMN IF NOT EXISTS avatar_url text;
ALTER TABLE public.Profiles ADD COLUMN IF NOT EXISTS cover_url text;
ALTER TABLE public.Profiles ADD COLUMN IF NOT EXISTS experience jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.Profiles ADD COLUMN IF NOT EXISTS education jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.Profiles ADD COLUMN IF NOT EXISTS certificates jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.Profiles ADD COLUMN IF NOT EXISTS social_links jsonb DEFAULT '{}'::jsonb;
