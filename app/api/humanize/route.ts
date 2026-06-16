import { NextResponse } from 'next/server';
import * as Sentry from "@sentry/nextjs";

export async function POST(req: Request) {
  try {
    const { inputText, mode } = await req.json();

    if (!inputText) {
      return NextResponse.json({ error: 'Input text is required' }, { status: 400 });
    }

    const words = inputText.trim() === '' ? 0 : inputText.trim().split(/\s+/).length;
    if (words > 270) {
      return NextResponse.json({ error: 'Word limit exceeded for free tier (270 words max)' }, { status: 403 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is not configured in the environment variables' }, { status: 500 });
    }

    const systemPrompts: Record<string, string> = {
      humanize: "You are an expert text humanizer. Rewrite the following AI-generated text to sound completely natural and human-written. Vary sentence lengths (mix short and long). Use contractions naturally (it's, don't, I've). Remove robotic patterns like 'It is worth noting that', 'In conclusion', 'Furthermore'. Add natural imperfections and human voice. Preserve the original meaning 100%. Return only the rewritten text, nothing else.",
      paraphrase: "Rewrite the following text in your own words. Maintain the original meaning but use completely different phrasing, structure, and vocabulary. Make it sound fresh and natural. Return only the rewritten text, nothing else.",
      grammar: "Fix all grammar, spelling, punctuation, and sentence structure errors in the following text. Preserve the author's voice and meaning. Return only the corrected text, nothing else.",
      tone: "Rewrite the following text in a professional yet conversational tone — confident, clear, and engaging. Remove overly formal or robotic language. Return only the rewritten text, nothing else."
    };

    const prompt = systemPrompts[mode || 'humanize'] || systemPrompts['humanize'];

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: prompt }]
        },
        contents: [
          { parts: [{ text: inputText }] }
        ],
        generationConfig: {
          maxOutputTokens: 4096,
          temperature: 0.7
        }
      })
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error('Gemini API Error details:', errorText);
        throw new Error(`API call to Gemini failed: \${errorText}`);
    }

    const data = await response.json();
    const outputText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!outputText) {
        throw new Error('Unexpected response format from Gemini');
    }

    return NextResponse.json({ output: outputText });
  } catch (error: any) {
    console.error('Error in humanize API route:', error);
    Sentry.captureException(error, {
      tags: {
        route: "api/humanize",
        action: "gemini_api_call",
      },
      extra: {
        mode: "extracted from request if available",
        wordCount: "extracted from request if available",
      },
    });
    return NextResponse.json({ error: error.message || 'Failed to process request' }, { status: 500 });
  }
}
