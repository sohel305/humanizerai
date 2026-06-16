-- Drop old tables that are no longer needed
DROP TABLE IF EXISTS public.ad_clicks CASCADE;
DROP TABLE IF EXISTS public.ad_impressions CASCADE;
DROP TABLE IF EXISTS public.subscription_events CASCADE;
DROP TABLE IF EXISTS public.monthly_usage CASCADE;
DROP TABLE IF EXISTS public.usage_logs CASCADE;
DROP TABLE IF EXISTS public.api_keys CASCADE;

-- We also need to alter profiles to match the new schema exactly.
-- For simplicity in a migration script, we add missing columns and drop unused ones.
ALTER TABLE public.profiles 
  DROP COLUMN IF EXISTS subscription_tier CASCADE,
  DROP COLUMN IF EXISTS subscription_end_date CASCADE,
  DROP COLUMN IF EXISTS full_name CASCADE,
  ADD COLUMN IF NOT EXISTS plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'business')),
  ADD COLUMN IF NOT EXISTS words_per_use INTEGER DEFAULT 400,
  ADD COLUMN IF NOT EXISTS total_humanizations INTEGER DEFAULT 0;

-- Ensure uses_remaining exists
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS uses_remaining INTEGER DEFAULT 10;

-- Create humanizations table
CREATE TABLE IF NOT EXISTS public.humanizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id TEXT,
  mode TEXT NOT NULL CHECK (mode IN ('humanize', 'paraphrase', 'grammar', 'tone')),
  word_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.humanizations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "humanizations_select_own" ON public.humanizations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "humanizations_insert_own" ON public.humanizations FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL CHECK (plan IN ('pro', 'business')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired')),
  razorpay_subscription_id TEXT,
  razorpay_payment_id TEXT,
  amount INTEGER,
  started_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "subscriptions_select_own" ON public.subscriptions FOR SELECT USING (auth.uid() = user_id);

-- Create admin_users table
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed default admin user
INSERT INTO public.admin_users (email, password_hash) 
VALUES ('sohelbanadar420@gmail.com', '$2a$12$K8M9z6Xl02sW2S3hK.vJ.OJ03x4K0qg8XbWw4Y9HhQ8R8q0R0R0R') 
ON CONFLICT (email) DO NOTHING;

-- Create site_settings table
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed default settings
INSERT INTO public.site_settings (key, value) VALUES 
  ('free_uses_limit', '10'),
  ('free_words_per_use', '400'),
  ('pro_plan_price', '299'),
  ('business_plan_price', '799'),
  ('maintenance_mode', 'false')
ON CONFLICT (key) DO NOTHING;
