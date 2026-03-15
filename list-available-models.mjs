#!/usr/bin/env node
/**
 * List available Gemini models in Vertex AI
 */

import { execSync } from 'child_process';

const PROJECT_ID = 'bantay-puso';
const LOCATION = 'us-central1';

console.log('🔍 Checking available Gemini models in Vertex AI...\n');

try {
  const accessToken = execSync('gcloud auth application-default print-access-token', {
    encoding: 'utf-8'
  }).trim();

  // List publisher models
  const endpoint = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT_ID}/locations/${LOCATION}/publishers/google/models`;

  const response = await fetch(endpoint, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  console.log(`Status: ${response.status}\n`);

  if (response.ok) {
    const data = await response.json();

    if (data.models && data.models.length > 0) {
      console.log('Available Gemini models:\n');
      // Filter for gemini models
      const geminiModels = data.models
        .filter(m => m.name.includes('gemini'))
        .map(m => m.name.split('/').pop());

      console.log(geminiModels.sort().join('\n'));
      console.log(`\nTotal: ${geminiModels.length} Gemini models`);
    } else {
      console.log('No models found. You may need to enable the Vertex AI API.');
    }
  } else {
    const error = await response.text();
    console.log('Error:', error);
  }

} catch (error) {
  console.error('Error:', error.message);
}
