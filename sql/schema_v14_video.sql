-- ============================================
-- Schema V14: Video Metadata for Swaps
-- ============================================

ALTER TABLE public.swaps 
ADD COLUMN IF NOT EXISTS video_used boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS total_video_minutes integer DEFAULT 0;
