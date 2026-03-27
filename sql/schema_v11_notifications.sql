-- ============================================
-- Schema V11: Persistent Notifications Table
-- Run this in Supabase SQL Editor
-- ============================================

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.Profiles(id) on delete cascade,
  title text NOT NULL,
  message text NOT NULL,
  link text,
  is_read boolean DEFAULT false,
  created_at timestamp with time zone default timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can see their own notifications"
  ON public.notifications FOR SELECT
  USING ( auth.uid() = user_id );

CREATE POLICY "Users can update their own notifications"
  ON public.notifications FOR UPDATE
  USING ( auth.uid() = user_id );

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
