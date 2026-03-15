#!/usr/bin/env node
/**
 * Test Vertex AI Gemini API connection
 * Run with: node test-vertex-api.mjs
 */

import { execSync } from 'child_process';

const PROJECT_ID = 'bantay-puso';
const LOCATION = 'us-central1';
const MODEL = 'gemini-2.0-flash';

console.log('🔍 Testing Vertex AI Gemini API connection...\n');
console.log(`Project: ${PROJECT_ID}`);
console.log(`Location: ${LOCATION}`);
console.log(`Model: ${MODEL}\n`);

try {
  // Get access token
  console.log('1️⃣ Getting GCP access token...');
  const accessToken = execSync('gcloud auth application-default print-access-token', {
    encoding: 'utf-8'
  }).trim();
  console.log('✅ Access token obtained\n');

  // Test the API
  console.log('2️⃣ Testing Gemini API...');
  const endpoint = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT_ID}/locations/${LOCATION}/publishers/google/models/${MODEL}:generateContent`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: [{ text: 'Say "Hello from Bantay Puso!" in Tagalog.' }]
      }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 100,
      },
    }),
  });

  console.log(`Status: ${response.status} ${response.statusText}`);

  if (!response.ok) {
    const errorText = await response.text();
    console.error('❌ API Error:', errorText);

    if (errorText.includes('was not found')) {
      console.log('\n⚠️  Model not found. Please ensure you have:');
      console.log('1. Enabled the model in Vertex AI Studio');
      console.log('2. Go to: https://console.cloud.google.com/vertex-ai/publishers/google/model-garden/gemini-2.0-flash');
      console.log('3. Click "Open in Vertex AI Studio" to enable the model');
    }
    process.exit(1);
  }

  const data = await response.json();
  console.log('\n✅ Success! Response:\n');

  if (data.candidates?.[0]?.content?.parts) {
    for (const part of data.candidates[0].content.parts) {
      if (part.text) {
        console.log(part.text);
      }
    }
  } else {
    console.log(JSON.stringify(data, null, 2));
  }

  console.log('\n🎉 Vertex AI Gemini API is working correctly!');

} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
