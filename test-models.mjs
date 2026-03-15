#!/usr/bin/env node
/**
 * Test different Gemini model versions
 */

import { execSync } from 'child_process';

const PROJECT_ID = 'bantay-puso';
const LOCATION = 'us-central1';

const MODELS_TO_TEST = [
  'gemini-2.0-flash',
  'gemini-2.0-flash-001',
  'gemini-1.5-flash',
  'gemini-1.5-flash-001',
  'gemini-1.5-flash-002',
  'gemini-1.5-pro',
  'gemini-1.5-pro-001',
  'gemini-1.5-pro-002',
  'gemini-pro',
];

console.log('🔍 Testing different Gemini model versions...\n');

try {
  const accessToken = execSync('gcloud auth application-default print-access-token', {
    encoding: 'utf-8'
  }).trim();

  for (const model of MODELS_TO_TEST) {
    const endpoint = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT_ID}/locations/${LOCATION}/publishers/google/models/${model}:generateContent`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          role: 'user',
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
      console.log(`   🎉 WORKING MODEL FOUND: ${model}`);
      const data = await response.json();
      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        console.log(`   Response: "${data.candidates[0].content.parts[0].text}"`);
      }
    }
  }

} catch (error) {
  console.error('Error:', error.message);
}
