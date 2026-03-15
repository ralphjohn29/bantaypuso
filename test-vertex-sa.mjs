#!/usr/bin/env node
/**
 * Test Vertex AI with Service Account credentials
 */

import { execSync } from 'child_process';

const PROJECT_ID = 'bantay-puso';
const LOCATION = 'us-central1';

console.log('🔍 Testing Vertex AI with Service Account...\n');

// Set the environment variable for this process
process.env.GOOGLE_APPLICATION_CREDENTIALS = '.gcp/service-account.json';

const MODELS_TO_TEST = [
  'gemini-2.0-flash',
  'gemini-2.0-flash-001',
  'gemini-1.5-flash',
  'gemini-1.5-flash-002',
  'gemini-1.5-pro',
  'gemini-1.5-pro-002',
];

try {
  // Get access token using service account
  console.log('Getting access token from service account...');
  const accessToken = execSync(
    'gcloud auth print-access-token --credential-file-override=.gcp/service-account.json',
    { encoding: 'utf-8' }
  ).trim();
  console.log('✅ Token obtained\n');

  for (const model of MODELS_TO_TEST) {
    const endpoint = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT_ID}/locations/${LOCATION}/publishers/google/models/${model}:generateContent`;

    process.stdout.write(`Testing ${model}... `);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [{ text: 'Say "Hello!" in one word.' }]
        }],
        generationConfig: {
          maxOutputTokens: 10,
        },
      }),
    });

    if (response.status === 200) {
      console.log('✅ WORKING!');
      const data = await response.json();
      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        console.log(`\n🎉 Response: ${data.candidates[0].content.parts[0].text}`);
      }
      console.log(`\n✅ Model ${model} is ready to use!`);
      process.exit(0);
    } else {
      console.log(`❌ ${response.status}`);
      const error = await response.text();
      const errorJson = JSON.parse(error);
      if (errorJson.error?.message) {
        console.log(`   ${errorJson.error.message.substring(0, 100)}`);
      }
    }
  }

  console.log('\n⚠️  No models worked. Checking service account permissions...');

} catch (error) {
  console.error('Error:', error.message);
}
