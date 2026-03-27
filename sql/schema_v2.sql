-- ============================================
-- Schema V2: Tasks + Skill Verification
-- Run this in Supabase SQL Editor
-- ============================================

-- Add proof column to Skills table for verification
ALTER TABLE public.Skills ADD COLUMN IF NOT EXISTS proof text;
ALTER TABLE public.Skills ADD COLUMN IF NOT EXISTS description text;

-- Tasks Table (Marketplace)
CREATE TABLE IF NOT EXISTS public.Tasks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  poster_id uuid NOT NULL REFERENCES public.Profiles(id) on delete cascade,
  title text NOT NULL,
  description text NOT NULL,
  skill_required text NOT NULL,
  credits_offered decimal(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'assigned', 'completed', 'cancelled')),
  assigned_to uuid REFERENCES public.Profiles(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.Tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tasks are viewable by everyone."
  ON public.Tasks FOR SELECT
  USING ( true );

CREATE POLICY "Users can create their own tasks."
  ON public.Tasks FOR INSERT
  WITH CHECK ( auth.uid() = poster_id );

CREATE POLICY "Users can update their own tasks."
  ON public.Tasks FOR UPDATE
  USING ( auth.uid() = poster_id OR auth.uid() = assigned_to );

-- Add update policy for transactions (for completing)
CREATE POLICY "Users can update their own transactions"
  ON public.Transactions FOR UPDATE
  USING ( auth.uid() = sender_id OR auth.uid() = receiver_id );
