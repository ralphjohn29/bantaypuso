import { VertexAI } from '@google-cloud/vertexai';

const vertex_ai = new VertexAI({
  project: 'bantay-puso',
  location: 'us-central1',
});

const model = vertex_ai.getGenerativeModel({
  model: 'gemini-2.0-flash-001',
});

async function main() {
  try {
    console.log('Testing Vertex AI connection...');
    const result = await model.generateContent('Say hello in Tagalog');
    console.log('SUCCESS! Response:');
    console.log(JSON.stringify(result.response, null, 2));
  } catch (error) {
    console.error('ERROR:', error.message);
    console.error('Details:', error);
  }
}

main();
