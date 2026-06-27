import fs from 'fs';
import path from 'path';

// 1. Manually load environment variables from .env.local before importing any libs
const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
console.log('--- envContent lines ---');
envContent.split('\n').forEach(line => {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
    const parts = trimmed.split('=');
    const key = parts[0].trim();
    const value = parts.slice(1).join('=').trim();
    process.env[key] = value;
    console.log(`Loaded: ${key} = ${value ? '***' : 'EMPTY'}`);
  }
});
console.log('------------------------\n');

async function run() {
  try {
    // 2. Dynamically import RAG logic AFTER loading environment variables
    const { uploadAndIndexDocument } = await import('./lib/rag');
    const { supabaseAdmin } = await import('./lib/supabase');

    console.log('Starting pipeline test with text snippet...');
    const text = 'This is a sample sentence to test the chunking and embedding pipeline. We want to verify that vector chunks are successfully inserted into Supabase.';
    
    // Call the actual upload and index logic
    const doc = await uploadAndIndexDocument(
      'Pipeline Test Fixed.txt',
      'text/plain',
      text.length,
      text,
      '00000000-0000-0000-0000-000000000000' // dummy user UUID
    );

    console.log(`\nDocument indexed with ID: ${doc.id}`);

    // Fetch inserted chunks using correct Supabase syntax
    const { data: chunks, error } = await supabaseAdmin
      .from('document_chunks')
      .select('*')
      .eq('document_id', doc.id);

    if (error) {
      throw error;
    }

    console.log(`Number of chunks found in DB: ${chunks.length}`);
    if (chunks.length > 0) {
      console.log('Vector length of first chunk:', chunks[0].embedding.length);
    }

    // Cleanup
    await supabaseAdmin.from('documents').delete().eq('id', doc.id);
    console.log('Cleanup successful.');

  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error('\nPIPELINE TEST FAILED:', errMsg);
    if (err instanceof Error && err.stack) {
      console.error(err.stack);
    }
  }
}

run();
