-- Clean up existing tables to allow re-running this script during development
DROP TABLE IF EXISTS public.Knowledge_Graph CASCADE;
DROP TABLE IF EXISTS public.Transactions CASCADE;
DROP TABLE IF EXISTS public.Skills CASCADE;
DROP TABLE IF EXISTS public.Profiles CASCADE;

-- Profiles Table
CREATE TABLE public.Profiles (
  id uuid NOT NULL REFERENCES auth.users on delete cascade,
  full_name text,
  bio text,
  time_balance decimal(10,2) DEFAULT 1.0,
  skill_level integer CHECK (skill_level >= 1 AND skill_level <= 5),
  PRIMARY KEY (id)
);

ALTER TABLE public.Profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone."
  ON public.Profiles FOR SELECT
  USING ( true );

CREATE POLICY "Users can insert their own profile."
  ON public.Profiles FOR INSERT
  WITH CHECK ( auth.uid() = id );

CREATE POLICY "Users can update own profile."
  ON public.Profiles FOR UPDATE
  USING ( auth.uid() = id );

-- Skills Table
CREATE TABLE public.Skills (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.Profiles(id) on delete cascade,
  name text NOT NULL,
  category text NOT NULL,
  is_verified boolean DEFAULT false
);

ALTER TABLE public.Skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Skills are viewable by everyone."
  ON public.Skills FOR SELECT
  USING ( true );

CREATE POLICY "Users can manage their own skills."
  ON public.Skills FOR ALL
  USING ( auth.uid() = user_id );

-- Transactions Table
CREATE TABLE public.Transactions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id uuid REFERENCES public.Profiles(id) on delete set null,
  receiver_id uuid NOT NULL REFERENCES public.Profiles(id) on delete cascade,
  amount decimal(10,2) NOT NULL,
  status text NOT NULL CHECK (status IN ('pending', 'completed', 'disputed')),
  task_description text NOT NULL,
  created_at timestamp with time zone default timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.Transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own transactions"
  ON public.Transactions FOR SELECT
  USING ( auth.uid() = sender_id OR auth.uid() = receiver_id );

CREATE POLICY "Users can create transactions"
  ON public.Transactions FOR INSERT
  WITH CHECK ( auth.uid() = sender_id OR auth.uid() = receiver_id );

-- Knowledge_Graph Table
CREATE TABLE public.Knowledge_Graph (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  topic_a text NOT NULL,
  topic_b text NOT NULL,
  relationship_type text NOT NULL
);

-- The "Cold Start" Bank Trigger
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.Profiles (id, full_name, time_balance)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', 1.0);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if trigger exists before creating
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
