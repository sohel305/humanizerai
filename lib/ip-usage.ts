import { getSupabaseAdmin } from "./supabase-client";

export async function checkAndUpdateIPUsage(ip: string) {
  const now = new Date();
  const thirtyHoursAgo = new Date(now.getTime() - 30 * 60 * 60 * 1000);

  try {
    // Get current IP usage record
    const { data, error } = await getSupabaseAdmin()
      .from("ip_usage")
      .select("*")
      .eq("ip_address", ip)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 = no rows found, which is okay
      throw error;
    }

    let usageCount = 4;
    let canUse = true;

    if (data) {
      // IP record exists
      const firstUseTime = new Date(data.first_use_timestamp);

      if (firstUseTime < thirtyHoursAgo) {
        // 30+ hours have passed, reset the quota
        await getSupabaseAdmin()
          .from("ip_usage")
          .update({
            usage_count: 3, // User just used 1, so 3 remaining
            first_use_timestamp: now,
            last_use_timestamp: now,
            updated_at: now,
          })
          .eq("ip_address", ip);

        usageCount = 3;
      } else {
        // Still within 30-hour window
        if (data.usage_count <= 0) {
          canUse = false;
          usageCount = 0;
        } else {
          // Decrement usage count
          const newCount = data.usage_count - 1;
          await getSupabaseAdmin()
            .from("ip_usage")
            .update({
              usage_count: newCount,
              last_use_timestamp: now,
              updated_at: now,
            })
            .eq("ip_address", ip);

          usageCount = newCount;
        }
      }
    } else {
      // First time this IP is using the tool
      // Create new record with 3 remaining (user just used 1)
      await getSupabaseAdmin().from("ip_usage").insert({
        ip_address: ip,
        usage_count: 3,
        first_use_timestamp: now,
        last_use_timestamp: now,
      });

      usageCount = 3;
    }

    return {
      allowed: canUse,
      usageRemaining: usageCount,
      resetTime: data
        ? new Date(data.first_use_timestamp).getTime() + 30 * 60 * 60 * 1000
        : now.getTime() + 30 * 60 * 60 * 1000,
    };
  } catch (error) {
    console.error("IP usage check error:", error);
    // On error, allow the request (fail open, not closed)
    return {
      allowed: true,
      usageRemaining: 4,
      resetTime: new Date().getTime() + 30 * 60 * 60 * 1000,
    };
  }
}

export function getClientIP(request: Request): string {
  // Get IP from headers (handles proxies like Vercel)
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";
  return ip;
}
