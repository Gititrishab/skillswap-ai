-- ============================================
-- Schema V15: Link Chat to Swaps
-- ============================================

ALTER TABLE public.chat_sessions ADD COLUMN IF NOT EXISTS swap_id uuid REFERENCES public.swaps(id) ON DELETE CASCADE;
