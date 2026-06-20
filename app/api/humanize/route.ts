import { OpenAI } from "openai";
import { checkAndUpdateIPUsage, getClientIP } from "@/lib/ip-usage";

function countWords(text: string): number {
  return text.trim().split(/\s+/).length;
}

export async function POST(req: Request) {
  const client = new OpenAI({
    baseURL: "https://integrate.api.nvidia.com/v1",
    apiKey: process.env.NVIDIA_API_KEY,
  });

  try {
    const { text, mode, tone } = await req.json();

    // Validate inputs
    if (!text || typeof text !== "string") {
      return Response.json(
        { error: "Text is required" },
        { status: 400 }
      );
    }

    const wordCount = countWords(text);
    if (wordCount > 270) {
      return Response.json(
        { error: `Text exceeds 270 word limit. You have ${wordCount} words.` },
        { status: 400 }
      );
    }

    // Get user's IP and check rate limit
    const ip = getClientIP(req);
    const ipCheck = await checkAndUpdateIPUsage(ip);

    if (!ipCheck.allowed) {
      const resetTime = new Date(ipCheck.resetTime);
      const hoursRemaining = Math.ceil(
        (ipCheck.resetTime - new Date().getTime()) / (60 * 60 * 1000)
      );
      return Response.json(
        {
          error: `You've used all 4 free uses. Try again in ${hoursRemaining} hours.`,
          resetTime: resetTime.toISOString(),
        },
        { status: 429 }
      );
    }

    // System prompts for each mode
    const systemPrompts: Record<string, string> = {
      humanize:
        "Rewrite the following AI-generated text to sound completely natural and human-written. Vary sentence lengths, use contractions naturally, remove robotic patterns, and preserve the original meaning 100%. Return only the rewritten text, nothing else.",
      paraphrase:
        "Rewrite the following text in your own words. Maintain the original meaning but use completely different phrasing and vocabulary. Return only the rewritten text, nothing else.",
      grammar:
        "Fix all grammar, spelling, punctuation, and sentence structure errors in the following text. Preserve the author's voice and meaning. Return only the corrected text, nothing else.",
      tone: "Rewrite the following text in a professional yet conversational tone — confident, clear, and engaging. Remove overly formal or robotic language. Return only the rewritten text, nothing else.",
    };

        const toneSystemPrompts: Record<string, string> = {
      formal: "Rewrite this text in a formal, polished tone suitable for official communication.",
      friendly: "Rewrite this text in a warm, friendly, approachable tone.",
      concise: "Rewrite this text to be as concise and direct as possible, cutting all unnecessary words.",
      professional: "Rewrite this text in a professional, business-appropriate tone — confident and clear.",
      persuasive: "Rewrite this text to be more persuasive and compelling while staying truthful.",
      casual: "Rewrite this text in a relaxed, casual, conversational tone.",
    };

    const systemPrompt = mode === 'tone' && tone
      ? toneSystemPrompts[tone] || toneSystemPrompts.formal
      : systemPrompts[mode] || systemPrompts.humanize;

    // Call NVIDIA GLM-5.1 API with streaming
    const stream = await client.chat.completions.create({
      model: "meta/llama-3.1-70b-instruct",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: text,
        },
      ],
      temperature: 0.7,
      top_p: 0.9,
      max_tokens: 1024,
      stream: true,
    });

    // Stream response back to client
    const encoder = new TextEncoder();
    let fullResponse = "";

    const customReadable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (
              chunk.choices[0]?.delta?.content
            ) {
              const content = chunk.choices[0].delta.content;
              fullResponse += content;
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
              );
            }
          }

          // Send final response with usage info
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                done: true,
                usageRemaining: ipCheck.usageRemaining,
                resetTime: new Date(ipCheck.resetTime).toISOString(),
              })}\n\n`
            )
          );
        } catch (error) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: "Failed to generate text" })}\n\n`
            )
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(customReadable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("API error:", error);
    return Response.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}
