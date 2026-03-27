-- ============================================
-- Schema V12: Add is_seen to Swaps
-- ============================================

ALTER TABLE public.swaps ADD COLUMN IF NOT EXISTS is_seen boolean DEFAULT false;
