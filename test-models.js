const dotenv = require("dotenv");
dotenv.config({ path: ".env.local" });

async function listModels() {
  const res = await fetch("https://integrate.api.nvidia.com/v1/models", {
    headers: { "Authorization": `Bearer ${process.env.NVIDIA_API_KEY}` }
  });
  const data = await res.json();
  const ds = data.data.filter(m => m.id.includes("deepseek"));
  console.log("Deepseek models on NVIDIA:", ds.map(m => m.id));
}
listModels();
