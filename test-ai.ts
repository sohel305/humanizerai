import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const nvidiaClient = new OpenAI({
  baseURL: "https://integrate.api.nvidia.com/v1",
  apiKey: process.env.NVIDIA_API_KEY,
});

const geminiClient = new OpenAI({
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
  apiKey: process.env.GEMINI_API_KEY,
});

async function test() {
  console.log("Testing NVIDIA API...");
  try {
    const res = await nvidiaClient.chat.completions.create({
      model: "deepseek-ai/deepseek-v3.1-terminus",
      messages: [{ role: "user", content: "hello" }],
    });
    console.log("NVIDIA Success!");
  } catch (err: any) {
    console.error("NVIDIA Error:", err.message);
  }

  console.log("Testing Gemini API...");
  try {
    const res2 = await geminiClient.chat.completions.create({
      model: "gemini-1.5-flash",
      messages: [{ role: "user", content: "hello" }],
    });
    console.log("Gemini Success!");
  } catch (err: any) {
    console.error("Gemini Error:", err.message);
  }
}

test();
