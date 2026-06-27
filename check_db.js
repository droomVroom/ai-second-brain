const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

try {
  // Read .env.local manually
  const envPath = path.join(__dirname, '.env.local');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  // Extract Supabase credentials
  const urlLine = envContent.split('\n').find(line => line.startsWith('NEXT_PUBLIC_SUPABASE_URL='));
  const keyLine = envContent.split('\n').find(line => line.startsWith('SUPABASE_SERVICE_ROLE_KEY='));
  
  if (!urlLine || !keyLine) {
    throw new Error('Supabase credentials not found in .env.local');
  }

  const supabaseUrl = urlLine.split('=')[1].trim();
  const supabaseKey = keyLine.split('=')[1].trim();

  const supabase = createClient(supabaseUrl, supabaseKey);

  async function check() {
    console.log('1. Checking connection & "documents" table...');
    const { data: docs, error: docError } = await supabase
      .from('documents')
      .select('*');

    if (docError) {
      console.error('Error fetching documents:', docError.message);
      return;
    }

    console.log(`Success! Found ${docs.length} documents in database.`);
    docs.forEach(doc => {
      console.log(`- ID: ${doc.id}, Name: ${doc.name}, Created At: ${doc.created_at}`);
    });

    console.log('\n2. Checking "document_chunks" table...');
    const { data: chunks, error: chunkError, count } = await supabase
      .from('document_chunks')
      .select('*', { count: 'exact', head: true });

    if (chunkError) {
      console.error('Error fetching chunks:', chunkError.message);
      return;
    }

    console.log(`Success! Found ${count} total chunks in database.`);

    if (docs.length > 0) {
      console.log('\n3. Testing "match_chunks" RPC function with a dummy 768-dimension vector...');
      const dummyVector = new Array(768).fill(0).map(() => Math.random() - 0.5);
      
      const { data: matches, error: rpcError } = await supabase.rpc('match_chunks', {
        query_embedding: dummyVector,
        match_threshold: 0.0, // Low threshold to force matches
        match_count: 3
      });

      if (rpcError) {
        console.error('Error executing match_chunks RPC:', rpcError.message);
      } else {
        console.log(`Success! RPC match_chunks returned ${matches.length} matching chunks.`);
        matches.forEach((m, idx) => {
          console.log(`Match ${idx + 1}: Sim: ${(m.similarity * 100).toFixed(1)}%, Content length: ${m.content.length}`);
        });
      }
    }
  }

  check().catch(console.error);

} catch (err) {
  console.error('Failed to run db check:', err.message);
}
