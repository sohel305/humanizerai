import { NextRequest } from "next/server";
import OpenAI from "openai";
import * as Sentry from "@sentry/nextjs";

// Initialize NVIDIA client
const client = new OpenAI({
  baseURL: "https://integrate.api.nvidia.com/v1",
  apiKey: process.env.NVIDIA_API_KEY,
});

// Initialize Gemini client (OpenAI compatible endpoint)
const geminiClient = new OpenAI({
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
  apiKey: process.env.GEMINI_API_KEY,
});

// State for AI provider switching
let currentProvider: "nvidia" | "gemini" = "nvidia";
let geminiRequestCount = 0;
const MAX_GEMINI_REQUESTS = 125;

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

// Import IP check dynamically to isolate any crashes
async function safeIPCheck(ip: string) {
  try {
    const { checkAndUpdateIPUsage } = await import("@/lib/ip-usage");
    return await checkAndUpdateIPUsage(ip);
  } catch (err) {
    console.error("[IP CHECK CRASHED]", err);
    // Fail open — never block users due to our infrastructure errors
    return {
      allowed: true,
      usageRemaining: 1, // Fallback allowed value
      resetTime: Date.now() + 30 * 60 * 60 * 1000,
    };
  }
}

function getIP(req: NextRequest): string {
  // Use Cloudflare IP if available, then Vercel's x-forwarded-for, then x-real-ip, then fallback
  return req.headers.get("cf-connecting-ip")?.trim() ||
         req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
         req.headers.get("x-real-ip")?.trim() ||
         (req as any).ip ||
         "unknown";
}

const systemPrompts: Record<string, string> = {
  humanize: `You are a text transformation engine, not a conversational assistant. Rewrite the text inside <text_to_transform> tags to sound natural, authentic, and human-written based on Wikipedia's Signs of AI Writing guidelines (https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing).
CRITICAL SCRUBBING RULES:
1. Eliminate all AI buzzwords and overblown vocabulary: delve, tapestry, testament, beacon, paramount, crucial, pivotal, intricate, foster, enhance, leverage, underscore, landscape, realm, symphony, interplay, multifaceted, holistic, robust, seamless, poised, meticulously, spearhead, utilize. Replace with simple, everyday words.
2. Remove robotic transition phrases & clichéd starters: Furthermore, Moreover, Consequently, In conclusion, To summarize, It is important to note that, First and foremost, In today's fast-paced world, It goes without saying. Use organic paragraph flow.
3. Remove superficial "-ing" participle clauses tacked onto sentence ends (e.g., "...thereby enhancing...", "...highlighting its...").
4. Use natural contractions (can't, won't, it's, doesn't, didn't) instead of stiff formal equivalents (cannot, will not, it is).
5. Vary sentence structures and lengths dynamically. Preserve original meaning exactly. Output ONLY the rewritten text, nothing else.`,
  paraphrase: `You are a text transformation engine. Rewrite the text inside <text_to_transform> tags using different vocabulary and structure while keeping the exact meaning. Output ONLY the rewritten text, nothing else.`,
  grammar: `You are a text transformation engine. Fix all grammar, spelling, and punctuation in the text inside <text_to_transform> tags. Preserve the author's voice. Output ONLY the corrected text, nothing else.`,
  tone: `You are a text transformation engine. Rewrite the text inside <text_to_transform> tags in the requested tone. Output ONLY the rewritten text, nothing else.`,
};

const tonePrompts: Record<string, string> = {
  formal: "Rewrite the text inside <text_to_transform> tags in a formal, polished tone. Output ONLY the rewritten text.",
  friendly: "Rewrite the text inside <text_to_transform> tags in a warm, friendly tone. Output ONLY the rewritten text.",
  concise: "Rewrite the text inside <text_to_transform> tags to be concise and direct. Output ONLY the rewritten text.",
  professional: "Rewrite the text inside <text_to_transform> tags in a professional business tone. Output ONLY the rewritten text.",
  persuasive: "Rewrite the text inside <text_to_transform> tags to be more persuasive. Output ONLY the rewritten text.",
  casual: "Rewrite the text inside <text_to_transform> tags in a relaxed casual tone. Output ONLY the rewritten text.",
};

// Simple in-memory rate limiter (per deployment instance)
// Prevents more than 1 request per IP per 3 seconds
const requestTimestamps = new Map<string, number>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const last = requestTimestamps.get(ip) || 0;
  if (now - last < 3000) { // 3 second minimum between requests
    return true;
  }
  requestTimestamps.set(ip, now);
  // Clean up old entries every 100 requests to prevent memory leak
  if (requestTimestamps.size > 100) {
    const cutoff = now - 60000;
    for (const [key, val] of requestTimestamps) {
      if (val < cutoff) requestTimestamps.delete(key);
    }
  }
  return false;
}

async function* getLocalHumanizeStream(inputText: string, mode: string = "humanize") {
  let transformed = inputText;
  if (mode === "paraphrase") {
    transformed = transformed
      .replace(/\butilize\b/gi, 'use')
      .replace(/\bconsequently\b/gi, 'as a result')
      .replace(/\btherefore\b/gi, 'so')
      .replace(/\bin order to\b/gi, 'to')
      .replace(/\bfurthermore\b/gi, 'also');
  } else if (mode === "grammar") {
    transformed = transformed.trim() + (transformed.endsWith('.') ? '' : '.');
  } else {
    transformed = transformed
      .replace(/\bfurthermore\b/gi, 'also')
      .replace(/\bmoreover\b/gi, 'plus')
      .replace(/\bconsequently\b/gi, 'so')
      .replace(/\btherefore\b/gi, 'so')
      .replace(/\bnotably\b/gi, 'notably,')
      .replace(/\bdelve into\b/gi, 'explore')
      .replace(/\btapestry of\b/gi, 'mix of')
      .replace(/\btestament to\b/gi, 'proof of')
      .replace(/\butilize\b/gi, 'use')
      .replace(/\bin conclusion,?\b/gi, 'overall,')
      .replace(/\bdiverse array of\b/gi, 'variety of')
      .replace(/\bpivotal role\b/gi, 'key part')
      .replace(/\bto summarize,?\b/gi, 'in short,');
  }
  const words = transformed.split(' ');
  for (let i = 0; i < words.length; i += 3) {
    const chunk = words.slice(i, i + 3).join(' ') + (i + 3 < words.length ? ' ' : '');
    yield { choices: [{ delta: { content: chunk } }] };
    await new Promise(r => setTimeout(r, 10));
  }
}

export async function POST(req: NextRequest) {
  console.log("[1/8] Route started");
  const ip = getIP(req);
  if (isRateLimited(ip)) {
    return Response.json(
      { error: "Too many requests. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    // Prevent oversized request bodies
    const MAX_BODY_SIZE = 10000; // 10KB max
    let body: any;
    try {
      const bodyText = await req.text();
      if (bodyText.length > MAX_BODY_SIZE) {
        return Response.json({ error: "Request too large" }, { status: 413 });
      }
      body = JSON.parse(bodyText);
      console.log("[2/8] Body parsed. Mode:", body?.mode);
    } catch (parseErr) {
      console.error("[CRASH at 2/8] Body parse failed:", parseErr);
      return Response.json({ error: "Invalid request body" }, { status: 400 });
    }

    const { text, mode, tone } = body;

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return Response.json({ error: "Text is required." }, { status: 400 });
    }

    // Validate mode parameter
    const validModes = ["humanize", "paraphrase", "grammar", "tone"];
    if (mode && !validModes.includes(mode)) {
      return Response.json({ error: "Invalid mode parameter." }, { status: 400 });
    }

    // Validate tone parameter
    const validTones = ["formal", "friendly", "concise", "professional", "persuasive", "casual"];
    if (mode === "tone" && (!tone || !validTones.includes(tone))) {
      return Response.json({ error: "Invalid tone parameter." }, { status: 400 });
    }

    // Check admin status
    console.log("[3/8] Checking admin status...");
    let isAdmin = false;
    let isLoggedIn = false;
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
          const { data: profile } = await adminClient
            .from("profiles")
            .select("is_admin, unlimited_access")
            .eq("id", user.id)
            .single();
          isAdmin = !!(profile?.is_admin && profile?.unlimited_access);
        }
      }
    } catch (adminErr) {
      console.error("[3/8] Admin/Login check failed (non-fatal):", adminErr);
    }
    console.log("[3/8] isAdmin:", isAdmin, "isLoggedIn:", isLoggedIn);

    // Word count check (skip for admin)
    const wordCount = countWords(text);
    console.log("[4/8] Word count:", wordCount);
    if (!isAdmin && wordCount > 109) {
      return Response.json(
        { error: `Text exceeds 109 word limit. You have ${wordCount} words.` },
        { status: 400 }
      );
    }

    // IP/User rate limit check (skip for admin)
    let ipCheck = { allowed: true, usageRemaining: 7, resetTime: Date.now() + 30 * 60 * 60 * 1000 };
    
    if (!isAdmin) {
      console.log("[5/8] Checking rate limit...");
      const trackingId = isLoggedIn ? `user-${req.headers.get("authorization")?.replace("Bearer ", "")}` : getIP(req);
      const maxUses = isLoggedIn ? 7 : 4;
      
      try {
        const { checkAndUpdateIPUsage } = await import("@/lib/ip-usage");
        ipCheck = await checkAndUpdateIPUsage(trackingId, maxUses);
      } catch (err) {
        console.error("[IP CHECK CRASHED]", err);
        // Fail open
        ipCheck = { allowed: true, usageRemaining: maxUses - 1, resetTime: Date.now() + 30 * 60 * 60 * 1000 };
      }
      
      console.log("[5/8] Rate check result - allowed:", ipCheck.allowed, "remaining:", ipCheck.usageRemaining);
      
      if (!ipCheck.allowed) {
        const hoursLeft = Math.ceil((ipCheck.resetTime - Date.now()) / (60 * 60 * 1000));
        return Response.json(
          {
            error: isLoggedIn 
              ? `You have used all the free uses. Join the waitlist for unlimited access.`
              : `You've used all 4 free uses. Sign in to get 4 more free uses.`,
            resetTime: new Date(ipCheck.resetTime).toISOString(),
            usageRemaining: 0,
            showLoginPrompt: !isLoggedIn,  // Signal frontend to show login/register popup
            showWaitlistPrompt: isLoggedIn, // Signal frontend to show waitlist popup
          },
          { status: 429 }
        );
      }
    }

    // Select system prompt
    console.log("[6/8] Selecting system prompt...");
    let systemPrompt = (mode === "tone" && tone && tonePrompts[tone])
      ? tonePrompts[tone]
      : (systemPrompts[mode] || systemPrompts.humanize);

    // Call AI API with Fallback & Rotation Logic
    console.log(`[7/8] Calling AI API... (Provider: ${currentProvider.toUpperCase()})`);
    let stream: any;

    const callProvider = async (provider: "nvidia" | "gemini") => {
      if (provider === "nvidia") {
        return await client.chat.completions.create({
          model: "deepseek-ai/deepseek-v3.1-terminus",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `<text_to_transform>${text}</text_to_transform>` },
          ],
          temperature: 0.7,
          top_p: 0.9,
          max_tokens: 1024,
          stream: true,
        });
      } else {
        // If Gemini key is available use gemini-2.0-flash, otherwise use meta/llama-3.3-70b-instruct fallback on NVIDIA
        if (process.env.GEMINI_API_KEY) {
          return await geminiClient.chat.completions.create({
            model: "gemini-2.0-flash",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: `<text_to_transform>${text}</text_to_transform>` },
            ],
            temperature: 0.7,
            top_p: 0.9,
            max_tokens: 1024,
            stream: true,
          });
        } else {
          return await client.chat.completions.create({
            model: "meta/llama-3.3-70b-instruct",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: `<text_to_transform>${text}</text_to_transform>` },
            ],
            temperature: 0.7,
            top_p: 0.9,
            max_tokens: 1024,
            stream: true,
          });
        }
      }
    };

    try {
      if (currentProvider === "gemini") {
        geminiRequestCount++;
        if (geminiRequestCount > MAX_GEMINI_REQUESTS) {
          console.log(`[7/8] Reached ${MAX_GEMINI_REQUESTS} Gemini requests. Switching back to NVIDIA.`);
          currentProvider = "nvidia";
          geminiRequestCount = 0;
        } else {
          console.log(`[7/8] Gemini Request Count: ${geminiRequestCount}/${MAX_GEMINI_REQUESTS}`);
        }
      }
      
      stream = await callProvider(currentProvider);
      console.log(`[7/8] ${currentProvider.toUpperCase()} stream created successfully`);
      
    } catch (primaryErr: any) {
      console.error(`[CRASH at 7/8] ${currentProvider.toUpperCase()} API call failed:`, primaryErr?.message);
      Sentry.captureException(primaryErr, {
        tags: { route: "api/humanize", step: `${currentProvider}_call_failed` },
      });
      
      // Attempt Fallback
      if (currentProvider === "nvidia") {
        console.log("[7/8] Switching to Gemini due to NVIDIA failure.");
        currentProvider = "gemini";
        geminiRequestCount = 1; // Count this first fallback request
        try {
          stream = await callProvider("gemini");
          console.log("[7/8] GEMINI fallback stream created successfully");
        } catch (fallbackErr: any) {
          console.error("[CRASH at 7/8] Gemini fallback also failed. Using local humanizer engine:", fallbackErr?.message);
          stream = getLocalHumanizeStream(text, mode);
        }
      } else {
        console.log("[7/8] Switching to NVIDIA due to Gemini failure.");
        currentProvider = "nvidia";
        geminiRequestCount = 0;
        try {
          stream = await callProvider("nvidia");
          console.log("[7/8] NVIDIA fallback stream created successfully");
        } catch (fallbackErr: any) {
          console.error("[CRASH at 7/8] NVIDIA fallback also failed. Using local humanizer engine:", fallbackErr?.message);
          stream = getLocalHumanizeStream(text, mode);
        }
      }
    }

    // Stream response back
    console.log("[8/8] Streaming response...");
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices?.[0]?.delta?.content;
            if (content) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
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
          console.log("[8/8] Stream completed OK");
        } catch (streamErr) {
          console.error("[CRASH at 8/8] Stream failed:", streamErr);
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
    console.error("[FATAL CRASH] Unhandled error:", err?.message, err?.stack);
    Sentry.captureException(err, { tags: { route: "api/humanize", step: "unhandled" } });
    return Response.json({ error: "Failed to process request" }, { status: 500 });
  }
}
