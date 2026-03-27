-- ============================================
-- Schema V9: Direct Swap Requests (REFINED)
-- Run this in Supabase SQL Editor
-- ============================================

DROP TABLE IF EXISTS public.Swaps CASCADE;

CREATE TABLE public.Swaps (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  learner_id uuid NOT NULL REFERENCES public.Profiles(id) on delete cascade,
  expert_id uuid NOT NULL REFERENCES public.Profiles(id) on delete cascade,
  skill_name text NOT NULL DEFAULT 'Swap Session',
  goal text NOT NULL,
  status text NOT NULL CHECK (status IN ('pending', 'accepted', 'completed', 'rejected', 'cancelled')),
  transaction_id uuid REFERENCES public.Wallet_Transactions(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security
ALTER TABLE public.Swaps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can see swaps they are involved in" ON public.Swaps;
CREATE POLICY "Users can see swaps they are involved in"
  ON public.Swaps FOR SELECT
  USING ( auth.uid() = learner_id OR auth.uid() = expert_id );

DROP POLICY IF EXISTS "Learners can create swap requests" ON public.Swaps;
CREATE POLICY "Learners can create swap requests"
  ON public.Swaps FOR INSERT
  WITH CHECK ( auth.uid() = learner_id );

DROP POLICY IF EXISTS "Experts can update swap status" ON public.Swaps;
CREATE POLICY "Experts can update swap status"
  ON public.Swaps FOR UPDATE
  USING ( auth.uid() = expert_id );
