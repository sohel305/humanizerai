const OpenAI = require("openai").default;
const dotenv = require("dotenv");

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
      model: "deepseek-ai/deepseek-v4-flash",
      messages: [{ role: "user", content: "hello" }],
    });
    console.log("NVIDIA Success! " + res.choices[0].message.content.substring(0, 50));
  } catch (err) {
    console.error("NVIDIA Error:", err.message);
  }

  console.log("Testing Gemini API...");
  try {
    const res2 = await geminiClient.chat.completions.create({
      model: "gemini-2.5-flash",
      messages: [{ role: "user", content: "hello" }],
    });
    console.log("Gemini Success! " + res2.choices[0].message.content.substring(0, 50));
  } catch (err) {
    console.error("Gemini Error:", err.message);
  }
}

test();
