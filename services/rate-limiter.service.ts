import { createClient } from '@supabase/supabase-js';

export class RateLimiterService {
  private static requestTimestamps = new Map<string, number>();
  private supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  private readonly WINDOW_MS = 30 * 60 * 60 * 1000;

  isInMemoryRateLimited(ip: string): boolean {
    const now = Date.now();
    const last = RateLimiterService.requestTimestamps.get(ip) || 0;
    if (now - last < 3000) {
      return true;
    }
    RateLimiterService.requestTimestamps.set(ip, now);

    if (RateLimiterService.requestTimestamps.size > 100) {
      const cutoff = now - 60000;
      for (const [key, val] of RateLimiterService.requestTimestamps) {
        if (val < cutoff) RateLimiterService.requestTimestamps.delete(key);
      }
    }
    return false;
  }

  async checkAndUpdateIPUsage(ip: string, maxUses = 4): Promise<{
    allowed: boolean;
    usageRemaining: number;
    resetTime: number;
  }> {
    const now = Date.now();
    const defaultResetTime = now + this.WINDOW_MS;

    if (!ip || ip === 'unknown') {
      return { allowed: true, usageRemaining: maxUses - 1, resetTime: defaultResetTime };
    }

    try {
      const { data, error } = await this.supabaseAdmin
        .from('ip_usage')
        .select('*')
        .eq('ip_address', ip)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Supabase fetch error:', error.message);
        return { allowed: true, usageRemaining: maxUses - 1, resetTime: defaultResetTime };
      }

      if (!data) {
        const firstUse = new Date(now).toISOString();
        const { error: insertError } = await this.supabaseAdmin
          .from('ip_usage')
          .insert({
            ip_address: ip,
            usage_count: maxUses - 1,
            first_use_timestamp: firstUse,
            last_use_timestamp: firstUse,
            updated_at: firstUse,
          });

        if (insertError) {
          console.error('Supabase insert error:', insertError.message);
        }

        return {
          allowed: true,
          usageRemaining: maxUses - 1,
          resetTime: now + this.WINDOW_MS,
        };
      }

      const firstUseTime = new Date(data.first_use_timestamp).getTime();
      const windowExpired = now - firstUseTime >= this.WINDOW_MS;

      if (windowExpired) {
        const newTimestamp = new Date(now).toISOString();
        const { error: updateError } = await this.supabaseAdmin
          .from('ip_usage')
          .update({
            usage_count: maxUses - 1,
            first_use_timestamp: newTimestamp,
            last_use_timestamp: newTimestamp,
            updated_at: newTimestamp,
          })
          .eq('ip_address', ip);

        if (updateError) {
          console.error('Supabase reset error:', updateError.message);
        }

        return {
          allowed: true,
          usageRemaining: maxUses - 1,
          resetTime: now + this.WINDOW_MS,
        };
      }

      const remaining = data.usage_count;

      if (remaining <= 0) {
        return {
          allowed: false,
          usageRemaining: 0,
          resetTime: firstUseTime + this.WINDOW_MS,
        };
      }

      const newRemaining = remaining - 1;
      const { error: updateError } = await this.supabaseAdmin
        .from('ip_usage')
        .update({
          usage_count: newRemaining,
          last_use_timestamp: new Date(now).toISOString(),
          updated_at: new Date(now).toISOString(),
        })
        .eq('ip_address', ip);

      if (updateError) {
        console.error('Supabase decrement error:', updateError.message);
      }

      return {
        allowed: true,
        usageRemaining: newRemaining,
        resetTime: firstUseTime + this.WINDOW_MS,
      };
    } catch (err) {
      console.error('checkAndUpdateIPUsage crashed:', err);
      return { allowed: true, usageRemaining: maxUses - 1, resetTime: now + this.WINDOW_MS };
    }
  }
}
