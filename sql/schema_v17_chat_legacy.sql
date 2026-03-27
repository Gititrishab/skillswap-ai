-- ============================================
-- Schema V17: Support Legacy Tasks in Chat
-- ============================================

ALTER TABLE public.chat_sessions ADD COLUMN IF NOT EXISTS task_id uuid;
