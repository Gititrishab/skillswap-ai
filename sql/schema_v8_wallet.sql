-- ============================================
-- Schema V8: User Wallet & Transactions System
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. Update Profiles table
ALTER TABLE public.Profiles 
ADD COLUMN IF NOT EXISTS pending_balance decimal(10,2) DEFAULT 0.00;

-- 2. Create Wallet_Transactions table
CREATE TABLE IF NOT EXISTS public.Wallet_Transactions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.Profiles(id) on delete cascade,
  amount decimal(10,2) NOT NULL,
  type text NOT NULL CHECK (type IN ('swap_pay', 'swap_earn', 'refund', 'top_up')),
  status text NOT NULL CHECK (status IN ('completed', 'pending', 'cancelled')),
  description text,
  related_swap_id uuid, 
  created_at timestamp with time zone default timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security for Transactions
ALTER TABLE public.Wallet_Transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can only see their own wallet transactions" ON public.Wallet_Transactions;
CREATE POLICY "Users can only see their own wallet transactions"
  ON public.Wallet_Transactions FOR SELECT
  USING ( auth.uid() = user_id );

-- 3. Atomic RPC for initiating a swap
DROP FUNCTION IF EXISTS initiate_swap_rpc(uuid, uuid, text);
CREATE OR REPLACE FUNCTION initiate_swap_rpc(p_learner_id uuid, p_expert_id uuid, p_description text)
RETURNS uuid AS $$
DECLARE
    new_txn_id uuid;
    current_bal decimal;
BEGIN
    -- Check balance
    SELECT time_balance INTO current_bal FROM public.Profiles WHERE id = p_learner_id;
    IF current_bal < 1.0 THEN
        RAISE EXCEPTION 'Insufficient balance';
    END IF;

    -- Deduct from balance, add to pending
    UPDATE public.Profiles 
    SET time_balance = time_balance - 1.0,
        pending_balance = pending_balance + 1.0
    WHERE id = p_learner_id;

    -- Create transaction record for learner
    INSERT INTO public.Wallet_Transactions (user_id, amount, type, status, description)
    VALUES (p_learner_id, -1.0, 'swap_pay', 'pending', p_description)
    RETURNING id INTO new_txn_id;

    RETURN new_txn_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Atomic RPC for completing a swap
DROP FUNCTION IF EXISTS complete_swap_rpc(uuid, uuid, uuid);
CREATE OR REPLACE FUNCTION complete_swap_rpc(p_txn_id uuid, p_learner_id uuid, p_expert_id uuid)
RETURNS void AS $$
BEGIN
    -- Subtract from learner's pending
    UPDATE public.Profiles 
    SET pending_balance = pending_balance - 1.0
    WHERE id = p_learner_id;

    -- Add to expert's balance
    UPDATE public.Profiles 
    SET time_balance = time_balance + 1.0
    WHERE id = p_expert_id;

    -- Update learner's transaction leg
    UPDATE public.Wallet_Transactions 
    SET status = 'completed'
    WHERE id = p_txn_id;

    -- Create expert's transaction leg
    INSERT INTO public.Wallet_Transactions (user_id, amount, type, status, description)
    VALUES (p_expert_id, 1.0, 'swap_earn', 'completed', 'Earned from swap completion');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
