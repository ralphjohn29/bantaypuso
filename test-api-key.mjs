#!/usr/bin/env node
/**
 * Test Gemini API with API Key
 *
 * STEP 1: Get your API key from https://aistudio.google.com/apikey
 * STEP 2: Add it to .env.local as GEMINI_API_KEY=your_key_here
 * STEP 3: Run this script: node test-api-key.mjs
 */

import { readFileSync, existsSync } from 'fs';

// Read .env.local file
let API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY && existsSync('.env.local')) {
  const envContent = readFileSync('.env.local', 'utf-8');
  const match = envContent.match(/GEMINI_API_KEY=(.+)/);
  if (match) {
    API_KEY = match[1].trim();
  }
}

if (!API_KEY) {
  console.log('❌ GEMINI_API_KEY not found in environment');
  console.log('\n📋 Steps to get your API key:');
  console.log('1. Go to: https://aistudio.google.com/apikey');
  console.log('2. Click "Create API Key"');
  console.log('3. Copy the key and add to .env.local:');
  console.log('   GEMINI_API_KEY=your_key_here');
  console.log('4. Run this script again');
  process.exit(1);
}

console.log('🔍 Testing Gemini API with API Key...\n');

const MODELS_TO_TEST = [
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
];

async function testModel(model) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        parts: [{ text: 'Say "Hello from Bantay Puso!" in Tagalog.' }]
      }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 100,
      },
    }),
  });

  return { status: response.status, data: await response.json() };
}

async function main() {
  for (const model of MODELS_TO_TEST) {
    process.stdout.write(`Testing ${model}... `);

    try {
      const { status, data } = await testModel(model);

      if (status === 200) {
        console.log('✅ WORKING!');
        console.log('\n🎉 Response:\n');
        if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
          console.log(data.candidates[0].content.parts[0].text);
        }
        console.log(`\n✅ Model ${model} is ready to use!`);
        console.log('\n📝 Update your route.ts to use this model.');
        return;
      } else {
        console.log(`❌ ${status}`);
        if (data.error?.message) {
          console.log(`   ${data.error.message.substring(0, 80)}...`);
        }
      }
    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }
  }
}

main();
