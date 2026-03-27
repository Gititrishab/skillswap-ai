-- ============================================
-- Schema V13: Fix Swaps Foreign Keys
-- ============================================

ALTER TABLE public.swaps 
  DROP CONSTRAINT IF EXISTS swaps_learner_id_fkey,
  DROP CONSTRAINT IF EXISTS swaps_expert_id_fkey;

ALTER TABLE public.swaps
  ADD CONSTRAINT swaps_learner_id_fkey 
  FOREIGN KEY (learner_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE public.swaps
  ADD CONSTRAINT swaps_expert_id_fkey 
  FOREIGN KEY (expert_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
