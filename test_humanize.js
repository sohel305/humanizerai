const data = JSON.stringify({
  text: "Hello, this is a robotic sounding text that needs to be humanized. It is very formal and lacks any personality or emotion.",
  mode: "humanize"
});

const hostname = process.env.TEST_HOST || 'localhost';
const port = process.env.TEST_PORT || (hostname === 'localhost' ? 3000 : 443);
const useHttps = port === 443 || process.env.USE_HTTPS === 'true' || (hostname !== 'localhost' && hostname !== '127.0.0.1');
const url = `${useHttps ? 'https' : 'http'}://${hostname}:${port}/api/humanize`;

async function runTest() {
  const startTime = Date.now();
  console.log(`Sending request to ${url}...`);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: data
    });

    console.log(`STATUS: ${res.status}`);
    const ttfb = Date.now() - startTime;
    console.log(`Time to First Byte: ${ttfb}ms`);

    const responseBody = await res.text();
    const totalTime = Date.now() - startTime;
    console.log(`Total Time: ${totalTime}ms`);

    if (!res.ok) {
      console.log(`Response Error: ${responseBody}`);
    }

    if (totalTime > 40000) {
      console.error("WARNING: Taking longer than 40 seconds!");
    } else {
      console.log("SUCCESS: Finished under 40 seconds.");
    }
  } catch (e) {
    console.error(`Problem with request: ${e.message}`);
  }
}

runTest();
