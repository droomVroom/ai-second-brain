import fs from 'fs';
import path from 'path';

// 1. Load env variables before importing modules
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
    const { getEmbedding } = await import('./lib/embeddings');
    const { supabaseAdmin } = await import('./lib/supabase');

    console.log('1. Generating embedding for "Hello World"...');
    const vector = await getEmbedding('Hello World');
    console.log('Success! Vector size:', vector.length);

    console.log('\n2. Creating dummy doc...');
    const { data: doc, error: docErr } = await supabaseAdmin
      .from('documents')
      .insert({ name: 'Direct Test.txt', type: 'text/plain', size: 10 })
      .select()
      .single();

    if (docErr || !doc) {
      throw new Error(`Doc creation failed: ${docErr?.message}`);
    }
    console.log('Doc ID:', doc.id);

    console.log('\n3. Inserting chunk...');
    const { data: chunk, error } = await supabaseAdmin
      .from('document_chunks')
      .insert({
        document_id: doc.id,
        content: 'Hello World',
        embedding: vector
      })
      .select();

    if (error) {
      console.error('Insert error:', error.message);
    } else {
      console.log('Success! Inserted chunk:', JSON.stringify(chunk, null, 2));
    }

    // cleanup
    await supabaseAdmin.from('documents').delete().eq('id', doc.id);
    console.log('Cleanup successful.');

  } catch (err: unknown) {
    console.error('CRASH:', err instanceof Error ? err.message : String(err));
  }
}
run();
