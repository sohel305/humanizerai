-- Script to create demo user for free tier testing
-- This creates a demo account that users can use without signing up

-- Note: Demo user email must be unique, so we use a special pattern
-- In production, you would create this user via your auth system
-- For now, this is a placeholder showing the structure

-- The demo user will have:
-- Email: demo@texthumanizer.app
-- Subscription tier: free
-- Word limit: 900 words/month

-- This script is informational. The demo user should be created via:
-- 1. Your Supabase auth dashboard, OR
-- 2. A server action that creates a demo session

-- Sample profile creation (after auth user is created):
-- INSERT INTO public.profiles (id, email, name, subscription_tier, words_limit_monthly, words_used_this_month, monthly_reset_date, created_at)
-- VALUES (
--   'demo-user-id-from-auth',
--   'demo@texthumanizer.app',
--   'Demo User',
--   'free',
--   900,
--   0,
--   CURRENT_DATE,
--   CURRENT_TIMESTAMP
-- )
-- ON CONFLICT (id) DO NOTHING;
