const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

try {
  // Read .env.local manually
  const envPath = path.join(__dirname, '.env.local');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  // Extract GEMINI_API_KEY
  const apiKeyLine = envContent.split('\n').find(line => line.startsWith('GEMINI_API_KEY='));
  if (!apiKeyLine) {
    throw new Error('GEMINI_API_KEY line not found in .env.local');
  }
  const apiKey = apiKeyLine.split('=')[1].trim();

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is empty in .env.local');
  }

  const ai = new GoogleGenAI({ apiKey });

  async function listModels() {
    console.log('Calling models.list()...');
    const response = await ai.models.list();
    console.log('\n--- Full Response Object ---');
    console.log(JSON.stringify(response, null, 2));
    console.log('-----------------------------');
  }

  listModels().catch(console.error);

} catch (err) {
  console.error('Failed to run model list script:', err.message);
}
