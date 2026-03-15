/**
 * Test Vertex AI using the official Google Cloud Vertex AI SDK
 * This uses GOOGLE_APPLICATION_CREDENTIALS for authentication
 */

import { VertexAI } from '@google-cloud/vertexai';

// Set credentials
process.env.GOOGLE_APPLICATION_CREDENTIALS = '.gcp/service-account.json';

const PROJECT_ID = 'bantay-puso';
const LOCATION = 'us-central1';

console.log('🔍 Testing Vertex AI with official SDK...\n');

async function main() {
  // Initialize Vertex AI
  const vertexAI = new VertexAI({
    project: PROJECT_ID,
    location: LOCATION,
  });

  const models = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'];

  for (const modelName of models) {
    console.log(`Testing ${modelName}...`);

    try {
      const generativeModel = vertexAI.getGenerativeModel({
        model: modelName,
      });

      const request = {
        contents: [{ role: 'user', parts: [{ text: 'Say "Hello from Bantay Puso!" in Tagalog.' }] }],
      };

      const result = await generativeModel.generateContent(request);
      const response = result.response;
      const text = response.candidates?.[0]?.content?.parts?.[0]?.text;

      console.log(`✅ SUCCESS with ${modelName}!`);
      console.log(`Response: ${text}\n`);
      return;
    } catch (error) {
      console.log(`❌ Failed: ${error.message.substring(0, 100)}\n`);
    }
  }

  console.log('⚠️  No models worked. The project may need to enable Gemini in Vertex AI console.');
}

main().catch(console.error);
