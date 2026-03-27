-- ============================================
-- Schema V3: Real-time Chat System
-- Run this in Supabase SQL Editor
-- ============================================

-- Chat Sessions
CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id uuid REFERENCES public.Tasks(id) on delete cascade,
  student_id uuid NOT NULL REFERENCES public.Profiles(id) on delete cascade,
  expert_id uuid NOT NULL REFERENCES public.Profiles(id) on delete cascade,
  skill_name text NOT NULL,
  credits decimal(10,2) NOT NULL DEFAULT 1.0,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  proof_link text,
  created_at timestamp with time zone default timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own chat sessions"
  ON public.chat_sessions FOR SELECT
  USING ( auth.uid() = student_id OR auth.uid() = expert_id );

CREATE POLICY "Users can create chat sessions"
  ON public.chat_sessions FOR INSERT
  WITH CHECK ( auth.uid() = student_id OR auth.uid() = expert_id );

CREATE POLICY "Users can update their own chat sessions"
  ON public.chat_sessions FOR UPDATE
  USING ( auth.uid() = student_id OR auth.uid() = expert_id );

-- Chat Messages
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id uuid NOT NULL REFERENCES public.chat_sessions(id) on delete cascade,
  sender_id uuid REFERENCES public.Profiles(id) on delete set null,
  sender_role text NOT NULL CHECK (sender_role IN ('student', 'expert', 'ai')),
  content text NOT NULL,
  created_at timestamp with time zone default timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Chat participants can view messages"
  ON public.chat_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.chat_sessions cs
      WHERE cs.id = session_id
      AND (auth.uid() = cs.student_id OR auth.uid() = cs.expert_id)
    )
  );

CREATE POLICY "Chat participants can send messages"
  ON public.chat_messages FOR INSERT
  WITH CHECK (
    sender_role = 'ai' OR
    EXISTS (
      SELECT 1 FROM public.chat_sessions cs
      WHERE cs.id = session_id
      AND (auth.uid() = cs.student_id OR auth.uid() = cs.expert_id)
    )
  );

-- Enable Realtime on chat_messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
