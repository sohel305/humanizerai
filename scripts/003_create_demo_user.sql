-- Script to create demo user for free tier testing
-- This creates a demo account that users can use without signing up

-- Note: Demo user email must be unique, so we use a special pattern
-- In production, you would create this user via your auth system
-- For now, this is a placeholder showing the structure

-- The demo user will have:
-- Email: demo@texthumanizer.app
-- Subscription tier: free
-- Word limit: 400 words/use

-- This script is informational. The demo user should be created via:
-- 1. Your Supabase auth dashboard, OR
-- 2. A server action that creates a demo session

-- Sample profile creation (after auth user is created):
-- INSERT INTO public.profiles (id, email, plan, uses_remaining, created_at)
-- VALUES (
--   'demo-user-id-from-auth',
--   'demo@texthumanizer.app',
--   'free',
--   10,
--   CURRENT_TIMESTAMP
-- )
-- ON CONFLICT (id) DO NOTHING;
