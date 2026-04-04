# Supabase Setup Guide

To fully enable the backend features (user accounts, tracking usage, API keys, etc.), you must connect this repository to a [Supabase](https://supabase.com/) project. The app is currently crashing on pages because it's missing these values.

## 1. Get Your Environment Variables
After creating a new project in Supabase:
1. Go to **Project Settings -> API**
2. Find the **Project URL** and the **`anon` `public` API Key**
3. Open your `.env.local` file and replace the dummy values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key
```

## 2. Enable Authentication
1. Go to **Authentication -> Providers**
2. Ensure **Email** is enabled (and configure OAuth like Google if desired).
3. The app expects native Supabase Auth methods.

## 3. Create the Database Schema
The app requires a few specific tables to work correctly. In your Supabase dashboard, go to the **SQL Editor** and run the following queries to generate the tables:

```sql
-- 1. Profiles Table (Tracks subscriptions and limits)
CREATE TABLE profiles (
    id UUID REFERENCES auth.users(id) NOT NULL PRIMARY KEY,
    subscription_tier TEXT DEFAULT 'free',
    words_used_this_month INTEGER DEFAULT 0,
    monthly_reset_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    subscription_end_date TIMESTAMP WITH TIME ZONE
);

-- 2. Usage Logs Table (Tracks granular text generation history)
CREATE TABLE usage_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    feature TEXT,
    input_words INTEGER,
    output_words INTEGER,
    total_words_consumed INTEGER,
    date_for_monthly_tracking TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Monthly Usage Archive (Stores historical quota resets)
CREATE TABLE monthly_usage (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    month_year TEXT,
    words_used INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. API Keys (For developer programmatic access)
CREATE TABLE api_keys (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    key TEXT NOT NULL,
    name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Ad Impressions & Clicks (Only needed if using the free-tier ad system)
CREATE TABLE ad_impressions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    placement_type TEXT,
    ad_type TEXT DEFAULT 'meta',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE ad_clicks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    placement_type TEXT,
    ad_type TEXT DEFAULT 'meta',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 4. Setup RLS (Row Level Security)
Because `usage_logs` and `profiles` are fetched directly from the client and server components, ensure RLS is correctly configured via the Supabase Dashboard -> Authentication -> Policies so that users can only read/write their own data (`user_id = auth.uid()`).
