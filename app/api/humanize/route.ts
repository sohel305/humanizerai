import { NextRequest } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { RateLimiterService } from "@/services/rate-limiter.service";
import { HumanizerService } from "@/services/humanizer.service";

const rateLimiterService = new RateLimiterService();
const humanizerService = new HumanizerService();

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function getIP(req: NextRequest): string {
  return req.headers.get("cf-connecting-ip")?.trim() ||
         req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
         req.headers.get("x-real-ip")?.trim() ||
         (req as any).ip ||
         "unknown";
}

export async function POST(req: NextRequest) {
  console.log("[1/8] Thin controller started");
  const ip = getIP(req);
  
  if (rateLimiterService.isInMemoryRateLimited(ip)) {
    return Response.json(
      { error: "Too many requests. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const MAX_BODY_SIZE = 10000;
    let body: any;
    try {
      const bodyText = await req.text();
      if (bodyText.length > MAX_BODY_SIZE) {
        return Response.json({ error: "Request too large" }, { status: 413 });
      }
      body = JSON.parse(bodyText);
    } catch (parseErr) {
      return Response.json({ error: "Invalid request body" }, { status: 400 });
    }

    const { text, mode = "humanize", tone } = body;

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return Response.json({ error: "Text is required." }, { status: 400 });
    }

    const validModes = ["humanize", "paraphrase", "grammar", "tone"];
    if (mode && !validModes.includes(mode)) {
      return Response.json({ error: "Invalid mode parameter." }, { status: 400 });
    }

    const validTones = ["formal", "friendly", "concise", "professional", "persuasive", "casual"];
    if (mode === "tone" && (!tone || !validTones.includes(tone))) {
      return Response.json({ error: "Invalid tone parameter." }, { status: 400 });
    }

    // Check admin status
    let isAdmin = false;
    let isLoggedIn = false;
    let userId: string | undefined = undefined;
    const authHeader = req.headers.get("authorization");

    try {
      if (authHeader && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        const { createClient } = await import("@supabase/supabase-js");
        const adminClient = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.SUPABASE_SERVICE_ROLE_KEY!
        );
        const token = authHeader.replace("Bearer ", "");
        const { data: { user } } = await adminClient.auth.getUser(token);
        if (user) {
          isLoggedIn = true;
          userId = user.id;
          const { data: profile } = await adminClient
            .from("profiles")
            .select("is_admin, unlimited_access")
            .eq("id", user.id)
            .single();
          isAdmin = !!(profile?.is_admin && profile?.unlimited_access);
        }
      }
    } catch (adminErr) {
      console.error("Admin check failed:", adminErr);
    }

    const wordCount = countWords(text);
    if (!isAdmin && wordCount > 109) {
      return Response.json(
        { error: `Text exceeds 109 word limit. You have ${wordCount} words.` },
        { status: 400 }
      );
    }

    // Check quotas
    let ipCheck = { allowed: true, usageRemaining: 7, resetTime: Date.now() + 30 * 60 * 60 * 1000 };
    
    if (!isAdmin) {
      const trackingId = isLoggedIn ? `user-${req.headers.get("authorization")?.replace("Bearer ", "")}` : ip;
      const maxUses = isLoggedIn ? 7 : 4;
      
      ipCheck = await rateLimiterService.checkAndUpdateIPUsage(trackingId, maxUses);
      
      if (!ipCheck.allowed) {
        return Response.json(
          {
            error: isLoggedIn 
              ? `You have used all the free uses. Join the waitlist for unlimited access.`
              : `You've used all 4 free uses. Sign in to get 4 more free uses.`,
            resetTime: new Date(ipCheck.resetTime).toISOString(),
            usageRemaining: 0,
            showLoginPrompt: !isLoggedIn,
            showWaitlistPrompt: isLoggedIn,
          },
          { status: 429 }
        );
      }
    }

    // Call Humanizer Service
    const stream = humanizerService.humanizeStream(text, mode, tone, userId);

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (chunk.content) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: chunk.content })}\n\n`)
              );
            }
          }
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                done: true,
                usageRemaining: isAdmin ? 999 : (isLoggedIn ? 7 : ipCheck.usageRemaining),
                resetTime: new Date(ipCheck.resetTime).toISOString(),
              })}\n\n`
            )
          );
        } catch (streamErr) {
          console.error("Stream execution failed:", streamErr);
          Sentry.captureException(streamErr, {
            tags: { route: "api/humanize", step: "streaming" },
          });
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: "Stream interrupted" })}\n\n`)
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });

  } catch (err: any) {
    console.error("Unhandled API error:", err);
    Sentry.captureException(err, { tags: { route: "api/humanize", step: "unhandled" } });
    return Response.json({ error: "Failed to process request" }, { status: 500 });
  }
}
