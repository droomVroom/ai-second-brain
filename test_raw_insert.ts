import fs from 'fs';
import path from 'path';

// 1. Manually load environment variables from .env.local before importing any libs
const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
envContent.split('\n').forEach(line => {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
    const parts = trimmed.split('=');
    const key = parts[0].trim();
    const value = parts.slice(1).join('=').trim();
    process.env[key] = value;
  }
});

async function run() {
  try {
    // 2. Dynamically import after env is loaded
    const { supabaseAdmin } = await import('./lib/supabase');

    console.log('1. Creating a dummy document...');
    const { data: doc, error: docErr } = await supabaseAdmin
      .from('documents')
      .insert({ name: 'Insert Test.txt', type: 'text/plain', size: 100 })
      .select()
      .single();

    if (docErr || !doc) {
      throw new Error(`Failed to create doc: ${docErr?.message}`);
    }
    console.log(`Created document ID: ${doc.id}`);

    console.log('\n2. Attempting raw insert of a chunk with .select()...');
    const dummyEmbedding = new Array(768).fill(0.1); // 768 dimensions
    const { data: chunk, error: chunkErr } = await supabaseAdmin
      .from('document_chunks')
      .insert({
        document_id: doc.id,
        content: 'This is a test chunk.',
        embedding: dummyEmbedding
      })
      .select();

    if (chunkErr) {
      console.error('Insert Error details:', JSON.stringify(chunkErr, null, 2));
    } else {
      console.log('Insert Success! Returned data:', JSON.stringify(chunk, null, 2));
    }

    // Cleanup
    console.log('\n3. Cleaning up...');
    await supabaseAdmin.from('documents').delete().eq('id', doc.id);
    console.log('Cleanup complete!');

  } catch (err: unknown) {
    console.error('Crash error:', err instanceof Error ? err.message : String(err));
  }
}

run();
