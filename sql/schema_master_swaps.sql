-- ============================================
-- MASTER SWAPS SCHEMA (Failsafe)
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. Create the table
CREATE TABLE IF NOT EXISTS public.swaps (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  learner_id uuid NOT NULL REFERENCES public.profiles(id),
  expert_id uuid NOT NULL REFERENCES public.profiles(id),
  skill_name text NOT NULL DEFAULT 'Skill Session',
  goal text NOT NULL,
  status text NOT NULL DEFAULT 'pending', -- pending, accepted, rejected, completed
  is_seen boolean DEFAULT false,
  transaction_id uuid,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable RLS
ALTER TABLE public.swaps ENABLE ROW LEVEL SECURITY;

-- 3. DROP Existing Policies to fix shadowing
DROP POLICY IF EXISTS "Users can see swaps they are involved in" ON public.swaps;
DROP POLICY IF EXISTS "Users can update swaps they are involved in" ON public.swaps;

-- 4. Create Clean Policies
CREATE POLICY "Users can see swaps they are involved in"
ON public.swaps FOR SELECT
USING ( auth.uid() = learner_id OR auth.uid() = expert_id );

CREATE POLICY "Users can update swaps they are involved in"
ON public.swaps FOR UPDATE
USING ( auth.uid() = learner_id OR auth.uid() = expert_id );

-- 5. Enable Realtime
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END $$;

ALTER PUBLICATION supabase_realtime ADD TABLE public.swaps;
