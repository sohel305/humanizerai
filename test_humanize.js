const http = require('http');
const https = require('https');

const data = JSON.stringify({
  text: "Hello, this is a robotic sounding text that needs to be humanized. It is very formal and lacks any personality or emotion.",
  mode: "humanize"
});

const hostname = process.env.TEST_HOST || 'localhost';
const port = process.env.TEST_PORT || (hostname === 'localhost' ? 3000 : 443);
const useHttps = port === 443 || process.env.USE_HTTPS === 'true' || (hostname !== 'localhost' && hostname !== '127.0.0.1');

const options = {
  hostname: hostname,
  port: port,
  path: '/api/humanize',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};

const startTime = Date.now();
console.log(`Sending request to ${useHttps ? 'https' : 'http'}://${hostname}:${port}/api/humanize...`);

// Select appropriate transport protocol (prefer HTTPS for secure communication)
const transport = useHttps ? https : http;
const req = transport.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  const ttfb = Date.now() - startTime;
  console.log(`Time to First Byte: ${ttfb}ms`);

  let responseBody = "";

  res.on('data', (chunk) => {
    responseBody += chunk.toString();
  });

  res.on('end', () => {
    const totalTime = Date.now() - startTime;
    console.log(`Total Time: ${totalTime}ms`);
    if (res.statusCode !== 200) {
       console.log(`Response Error: ${responseBody}`);
    }
    if (totalTime > 40000) {
      console.error("WARNING: Taking longer than 40 seconds!");
    } else {
      console.log("SUCCESS: Finished under 40 seconds.");
    }
  });
});

req.on('error', (e) => {
  console.error(`Problem with request: ${e.message}`);
});

req.write(data);
req.end();
