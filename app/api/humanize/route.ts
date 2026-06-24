import { NextRequest } from "next/server";
import OpenAI from "openai";
import * as Sentry from "@sentry/nextjs";

// Initialize NVIDIA client
const client = new OpenAI({
  baseURL: "https://integrate.api.nvidia.com/v1",
  apiKey: process.env.NVIDIA_API_KEY,
});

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
  const forwarded = req.headers.get("x-forwarded-for");
  const realIP = req.headers.get("x-real-ip");
  if (forwarded) return forwarded.split(",")[0].trim();
  if (realIP) return realIP.trim();
  return "unknown";
}

const systemPrompts: Record<string, string> = {
  humanize: `You are a text transformation engine, not a conversational assistant. Rewrite the text inside <text_to_transform> tags to sound natural and human-written. Vary sentence lengths, use contractions, remove robotic patterns. Preserve meaning exactly. Output ONLY the rewritten text, nothing else.`,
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

export async function POST(req: NextRequest) {
  console.log("[1/8] Route started");

  try {
    // Parse body
    let body: any;
    try {
      body = await req.json();
      console.log("[2/8] Body parsed. Mode:", body?.mode);
    } catch (parseErr) {
      console.error("[CRASH at 2/8] Body parse failed:", parseErr);
      return Response.json({ error: "Invalid request body" }, { status: 400 });
    }

    const { text, mode, tone } = body;

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return Response.json({ error: "Text is required." }, { status: 400 });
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
    if (!isAdmin && wordCount > 270) {
      return Response.json(
        { error: `Text exceeds 270 word limit. You have ${wordCount} words.` },
        { status: 400 }
      );
    }

    // IP rate limit check (skip for admin and logged-in users)
    let ipCheck = { allowed: true, usageRemaining: isLoggedIn ? 7 : 4, resetTime: Date.now() + 30 * 60 * 60 * 1000 };
    if (!isAdmin && !isLoggedIn) {
      console.log("[5/8] Checking IP rate limit...");
      const ip = getIP(req);
      ipCheck = await safeIPCheck(ip);
      console.log("[5/8] IP check result - allowed:", ipCheck.allowed, "remaining:", ipCheck.usageRemaining);
      if (!ipCheck.allowed) {
        const hoursLeft = Math.ceil((ipCheck.resetTime - Date.now()) / (60 * 60 * 1000));
        return Response.json(
          {
            error: `You've used all free uses. Try again in ${hoursLeft} hour(s) or create a free account for more uses.`,
            resetTime: new Date(ipCheck.resetTime).toISOString(),
            usageRemaining: 0,
            showLoginPrompt: true,  // Signal frontend to show login/register popup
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

    // Call NVIDIA API
    console.log("[7/8] Calling NVIDIA API...");
    let stream: any;
    try {
      stream = await client.chat.completions.create({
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
      console.log("[7/8] NVIDIA stream created successfully");
    } catch (nvidiaErr: any) {
      console.error("[CRASH at 7/8] NVIDIA API call failed:");
      console.error("  Status:", nvidiaErr?.status);
      console.error("  Message:", nvidiaErr?.message);
      console.error("  Error:", JSON.stringify(nvidiaErr?.error || {}));
      Sentry.captureException(nvidiaErr, {
        tags: { route: "api/humanize", step: "nvidia_call" },
        extra: { status: nvidiaErr?.status, message: nvidiaErr?.message },
      });
      // Return a more helpful error message based on the actual error
      const errMsg = nvidiaErr?.status === 401
        ? "API authentication failed. Contact support."
        : nvidiaErr?.status === 404
        ? "AI model not found. Contact support."
        : nvidiaErr?.status === 429
        ? "AI service is busy. Please try again in a moment."
        : "AI service temporarily unavailable. Please try again.";
      return Response.json({ error: errMsg }, { status: 503 });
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
