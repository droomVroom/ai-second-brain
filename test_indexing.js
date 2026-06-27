const { uploadAndIndexDocument, searchVectorStore } = require('./lib/rag');
const { supabaseAdmin } = require('./lib/supabase');

async function run() {
  try {
    console.log('1. Starting test document indexing...');
    const docName = 'Test Document.txt';
    const text = 'Next.js is a React framework for building full-stack web applications. You use React Components to build user interfaces, and Next.js for additional features and optimizations.';
    
    const doc = await uploadAndIndexDocument(docName, 'text/plain', text.length, text);
    console.log('Success! Created document record:', doc.id);

    console.log('\n2. Verifying chunks in the database...');
    const { data: chunks, error } = await supabaseAdmin
      .from('document_chunks')
      .eq('document_id', doc.id);

    if (error) {
      throw error;
    }

    console.log(`Success! Found ${chunks.length} chunks inserted for this document.`);
    if (chunks.length > 0) {
      console.log('Chunk sample content:', chunks[0].content);
      console.log('Chunk vector length:', chunks[0].embedding.length);
    }

    console.log('\n3. Testing vector query on "What is Next.js?"...');
    const matches = await searchVectorStore('What is Next.js?', 3, 0.1);
    console.log(`Success! Vector search returned ${matches.length} matches.`);
    matches.forEach((m, idx) => {
      console.log(`Match ${idx+1} [Sim: ${(m.similarity * 100).toFixed(1)}%]: ${m.content}`);
    });

    // Cleanup test document
    console.log('\n4. Cleaning up test document...');
    await supabaseAdmin.from('documents').delete().eq('id', doc.id);
    console.log('Cleanup complete!');

  } catch (err) {
    console.error('Test failed with error:', err.message);
  }
}

run();
