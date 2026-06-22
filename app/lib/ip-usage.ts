import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const MAX_USES = 4;
const WINDOW_HOURS = 30;
const WINDOW_MS = WINDOW_HOURS * 60 * 60 * 1000;

export function getClientIP(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIP = request.headers.get("x-real-ip");
  if (forwarded) return forwarded.split(",")[0].trim();
  if (realIP) return realIP.trim();
  return "unknown";
}

export async function checkAndUpdateIPUsage(ip: string): Promise<{
  allowed: boolean;
  usageRemaining: number;
  resetTime: number;
}> {
  const now = Date.now();
  const resetTime = now + WINDOW_MS;

  if (!ip || ip === "unknown") {
    console.warn("IP is unknown — allowing request (fail open)");
    return { allowed: true, usageRemaining: MAX_USES - 1, resetTime };
  }

  try {
    // Fetch existing record for this IP
    const { data, error } = await supabaseAdmin
      .from("ip_usage")
      .select("*")
      .eq("ip_address", ip)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 = no rows found, which is fine
      console.error("Supabase fetch error:", error.message);
      return { allowed: true, usageRemaining: MAX_USES - 1, resetTime };
    }

    if (!data) {
      // FIRST TIME this IP has visited — create a record
      const firstUse = new Date(now).toISOString();
      const { error: insertError } = await supabaseAdmin
        .from("ip_usage")
        .insert({
          ip_address: ip,
          usage_count: MAX_USES - 1,       // They just used 1
          first_use_timestamp: firstUse,
          last_use_timestamp: firstUse,
          updated_at: firstUse,
        });

      if (insertError) {
        console.error("Supabase insert error:", insertError.message);
      }

      return {
        allowed: true,
        usageRemaining: MAX_USES - 1,
        resetTime: now + WINDOW_MS,
      };
    }

    // EXISTING RECORD — check if 30-hour window has expired
    const firstUseTime = new Date(data.first_use_timestamp).getTime();
    const windowExpired = now - firstUseTime >= WINDOW_MS;

    if (windowExpired) {
      // 30 hours have passed — RESET their quota
      console.log(`IP ${ip.substring(0,8)}... window expired, resetting quota`);
      const newTimestamp = new Date(now).toISOString();
      const { error: updateError } = await supabaseAdmin
        .from("ip_usage")
        .update({
          usage_count: MAX_USES - 1,       // They just used 1 of the new window
          first_use_timestamp: newTimestamp, // RESET the window start
          last_use_timestamp: newTimestamp,
          updated_at: newTimestamp,
        })
        .eq("ip_address", ip);

      if (updateError) {
        console.error("Supabase reset error:", updateError.message);
      }

      return {
        allowed: true,
        usageRemaining: MAX_USES - 1,
        resetTime: now + WINDOW_MS,
      };
    }

    // WITHIN 30-HOUR WINDOW — check remaining uses
    const remaining = data.usage_count;

    if (remaining <= 0) {
      // Blocked — no uses left in this window
      const windowResetTime = firstUseTime + WINDOW_MS;
      const hoursLeft = Math.ceil((windowResetTime - now) / (60 * 60 * 1000));
      console.log(`IP ${ip.substring(0,8)}... blocked. Resets in ${hoursLeft}h`);
      return {
        allowed: false,
        usageRemaining: 0,
        resetTime: windowResetTime,
      };
    }

    // ALLOWED — decrement their remaining uses
    const newRemaining = remaining - 1;
    const { error: updateError } = await supabaseAdmin
      .from("ip_usage")
      .update({
        usage_count: newRemaining,
        last_use_timestamp: new Date(now).toISOString(),
        updated_at: new Date(now).toISOString(),
      })
      .eq("ip_address", ip);

    if (updateError) {
      console.error("Supabase decrement error:", updateError.message);
    }

    return {
      allowed: true,
      usageRemaining: newRemaining,
      resetTime: firstUseTime + WINDOW_MS,
    };

  } catch (error) {
    console.error("checkAndUpdateIPUsage crashed:", error);
    // FAIL OPEN — never block users due to our own infrastructure errors
    return { allowed: true, usageRemaining: MAX_USES - 1, resetTime };
  }
}
