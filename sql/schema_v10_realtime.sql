-- ============================================
-- Schema V10: Enable Realtime (Failsafe Version)
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. Enable for 'swaps' table
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'swaps') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables 
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'swaps'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.swaps;
    END IF;
  END IF;
END $$;

-- 2. Enable for 'chat_sessions' table
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'chat_sessions') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables 
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'chat_sessions'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_sessions;
    END IF;
  END IF;
END $$;

-- 3. Enable for 'chat_messages' (usually handled but being safe)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'chat_messages') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables 
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'chat_messages'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
    END IF;
  END IF;
END $$;
