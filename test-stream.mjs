/**
 * Test Vertex AI streaming response format
 */

import { execSync } from 'child_process';

const ACCESS_TOKEN = execSync(
  'gcloud auth print-access-token',
  { encoding: 'utf-8' }
).trim();

const endpoint = `https://us-central1-aiplatform.googleapis.com/v1/projects/bantay-puso/locations/us-central1/publishers/google/models/gemini-2.5-flash:streamGenerateContent?alt=sse`;

const response = await fetch(endpoint, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    contents: [{ role: 'user', parts: [{ text: 'Say hello in Tagalog' }] }],
    systemInstruction: {
      parts: [{ text: 'You are Bantay Puso, a Filipino health companion.' }],
    },
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 100,
    },
  }),
});

console.log(`Status: ${response.status}`);
console.log(`Content-Type: ${response.headers.get('content-type')}`);
console.log(`\nRaw response:\n`);

const reader = response.body.getReader();
const decoder = new TextDecoder();
let fullText = '';

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  const chunk = decoder.decode(value, { stream: true });
  fullText += chunk;
  process.stdout.write(chunk);
}

console.log(`\n\n=== Full response length: ${fullText.length} bytes ===`);
