const dotenv = require("dotenv");
dotenv.config({ path: ".env.local" });

async function testGemini() {
  const url = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
  console.log("Testing Gemini:", url);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GEMINI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gemini-1.5-flash",
        messages: [{ role: "user", content: "hello" }]
      })
    });
    console.log("Gemini status:", res.status);
    const text = await res.text();
    console.log("Gemini body:", text.slice(0, 100));
  } catch (e) {
    console.log("Gemini fetch error:", e.message);
  }
}

async function testNvidia() {
  const url = "https://integrate.api.nvidia.com/v1/chat/completions";
  console.log("Testing Nvidia:", url);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.NVIDIA_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "deepseek-ai/deepseek-r1",
        messages: [{ role: "user", content: "hello" }]
      })
    });
    console.log("Nvidia status:", res.status);
    const text = await res.text();
    console.log("Nvidia body:", text.slice(0, 100));
  } catch (e) {
    console.log("Nvidia fetch error:", e.message);
  }
}

testGemini().then(testNvidia);
