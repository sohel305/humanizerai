const https = require('https');

const data = JSON.stringify({
  model: "meta/llama-3.3-70b-instruct",
  messages: [{role: "user", content: "Hello"}],
  max_tokens: 100
});

const options = {
  hostname: 'integrate.api.nvidia.com',
  path: '/v1/chat/completions',
  method: 'POST',
  headers: {
    'Authorization': 'Bearer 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',
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};

const req = https.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  res.on('data', (d) => process.stdout.write(d));
});
req.on('error', (e) => console.error(e));
req.write(data);
req.end();
