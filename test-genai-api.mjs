#!/usr/bin/env node
/**
 * Test Gemini API using generativelanguage.googleapis.com (not Vertex AI)
 */

import { execSync } from 'child_process';

const PROJECT_ID = 'bantay-puso';
const LOCATION = 'us-central1';

console.log('🔍 Testing Generative Language API (not Vertex AI)...\n');

const MODELS_TO_TEST = [
  'gemini-2.0-flash',
  'gemini-2.0-flash-001',
  'gemini-1.5-flash',
  'gemini-1.5-flash-latest',
  'gemini-1.5-pro',
  'gemini-1.5-pro-latest',
];

try {
  const accessToken = execSync('gcloud auth application-default print-access-token', {
    encoding: 'utf-8'
  }).trim();

  // Method 1: Try generativelanguage.googleapis.com with OAuth
  console.log('Method 1: Generative Language API with OAuth token\n');

  for (const model of MODELS_TO_TEST) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: 'Say hi' }]
        }],
        generationConfig: {
          maxOutputTokens: 10,
        },
      }),
    });

    const status = response.status;
    const icon = status === 200 ? '✅' : '❌';
    console.log(`${icon} ${model}: ${status}`);

    if (status === 200) {
      console.log(`   🎉 WORKING!`);
      const data = await response.json();
      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        console.log(`   Response: "${data.candidates[0].content.parts[0].text}"`);
      }
      break;
    } else if (status !== 404) {
      const error = await response.text();
      console.log(`   Error: ${error.substring(0, 100)}...`);
    }
  }

} catch (error) {
  console.error('Error:', error.message);
}
