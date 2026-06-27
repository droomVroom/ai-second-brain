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

  const ai = new GoogleGenAI({ apiKey });

  async function test() {
    console.log('Requesting embedding for "Hello World" using gemini-embedding-001 and outputDimensionality: 768...');
    const response = await ai.models.embedContent({
      model: 'gemini-embedding-001',
      contents: 'Hello World',
      config: {
        outputDimensionality: 768,
      }
    });

    if (response.embeddings && response.embeddings[0] && response.embeddings[0].values) {
      console.log('Success! Vector size:', response.embeddings[0].values.length);
    } else {
      console.log('Failed, response:', response);
    }
  }

  test().catch(console.error);

} catch (err) {
  console.error('Failed to run test:', err.message);
}
