-- ============================================
-- Schema V16: Allow Signaling Messages
-- ============================================

ALTER TABLE public.chat_messages 
DROP CONSTRAINT IF EXISTS chat_messages_sender_role_check;

ALTER TABLE public.chat_messages 
ADD CONSTRAINT chat_messages_sender_role_check 
CHECK (sender_role IN ('student', 'expert', 'ai', 'signal'));
