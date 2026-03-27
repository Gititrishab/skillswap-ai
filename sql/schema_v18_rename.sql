-- ============================================
-- Schema V18: Standardize Task Table Name
-- ============================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'Tasks') THEN
    ALTER TABLE public."Tasks" RENAME TO tasks;
  END IF;
END $$;

-- Fix the profile table name if necessary
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'Profiles') THEN
    ALTER TABLE public."Profiles" RENAME TO profiles;
  END IF;
END $$;
