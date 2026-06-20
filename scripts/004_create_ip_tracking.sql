-- Create IP tracking table for free tier usages
CREATE TABLE IF NOT EXISTS public.ip_usages (
  ip_address TEXT PRIMARY KEY,
  uses_count INTEGER DEFAULT 0,
  last_reset_time TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.ip_usages ENABLE ROW LEVEL SECURITY;

-- Allow anon and authenticated to select and insert/update based on IP
CREATE POLICY "Enable read access for all users" ON public.ip_usages
    FOR SELECT USING (true);

CREATE POLICY "Enable insert for all users" ON public.ip_usages
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update for all users" ON public.ip_usages
    FOR UPDATE USING (true);
