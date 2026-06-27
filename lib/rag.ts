import { supabaseAdmin } from './supabase';
import { getEmbedding } from './embeddings';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

// Constants for chunking
const CHUNK_SIZE = 800;
const CHUNK_OVERLAP = 150;

/**
 * Splits text into semantic chunks with overlap.
 */
export function chunkText(text: string, size: number = CHUNK_SIZE, overlap: number = CHUNK_OVERLAP): string[] {
  const normalizedText = text.replace(/\r\n/g, '\n').replace(/\s+/g, ' ');
  if (normalizedText.length <= size) return [normalizedText.trim()];

  const chunks: string[] = [];
  let startIndex = 0;

  while (startIndex < normalizedText.length) {
    let endIndex = startIndex + size;

    if (endIndex < normalizedText.length) {
      // Search for a sentence or paragraph boundary within the overlap buffer
      const slice = normalizedText.substring(Math.max(startIndex, endIndex - 150), endIndex);
      const boundaryIndex = Math.max(
        slice.lastIndexOf('. '),
        slice.lastIndexOf('? '),
        slice.lastIndexOf('! '),
        slice.lastIndexOf('\n')
      );

      if (boundaryIndex !== -1) {
        endIndex = (endIndex - 150) + boundaryIndex + 2; // Split after sentence punctuation and space
      } else {
        // Fallback: split on word boundary
        const spaceIndex = slice.lastIndexOf(' ');
        if (spaceIndex !== -1) {
          endIndex = (endIndex - 150) + spaceIndex + 1;
        }
      }
    }

    const chunk = normalizedText.substring(startIndex, endIndex).trim();
    if (chunk.length > 5) {
      chunks.push(chunk);
    }

    startIndex = endIndex - overlap;
    if (overlap >= size || startIndex <= endIndex - size) {
      startIndex = endIndex;
    }
  }

  return chunks;
}

/**
 * Processes, chunks, embeds, and uploads a document to Supabase database.
 */
export async function uploadAndIndexDocument(name: string, type: string, size: number, text: string, userId: string) {
  if (!text || text.trim().length === 0) {
    throw new Error('Document contains no text.');
  }

  // Sanitize text: remove null bytes (\u0000) which are unsupported by PostgreSQL text/json columns
  const sanitizedText = text.replace(/\u0000/g, '');

  // 1. Create document record
  const { data: document, error: docError } = await supabaseAdmin
    .from('documents')
    .insert([{ name, type, size, user_id: userId }])
    .select()
    .single();

  if (docError || !document) {
    console.error('Database error inserting document:', docError);
    throw new Error(`Failed to create document record: ${docError?.message}`);
  }

  // 2. Chunk text
  const chunks = chunkText(sanitizedText);
  console.log(`Document chunked into ${chunks.length} pieces.`);

  // 3. Generate embeddings and insert chunks in batches (to avoid large request payload limits)
  const batchSize = 10;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const chunkBatch = chunks.slice(i, i + batchSize);
    
    // Generate embeddings in parallel for the current batch
    const insertPromises = chunkBatch.map(async (chunk) => {
      try {
        const embedding = await getEmbedding(chunk);
        return {
          document_id: document.id,
          content: chunk,
          embedding,
        };
      } catch (err) {
        console.error('Error generating embedding for chunk:', err);
        return null;
      }
    });

    const recordsToInsert = (await Promise.all(insertPromises)).filter(Boolean) as {
      document_id: string;
      content: string;
      embedding: number[];
    }[];

    if (recordsToInsert.length > 0) {
      const { error: chunkError } = await supabaseAdmin
        .from('document_chunks')
        .insert(recordsToInsert);

      if (chunkError) {
        console.error('Database error inserting chunks:', chunkError);
        throw new Error(`Failed to save document chunks: ${chunkError.message}`);
      }
    }
  }

  return document;
}

/**
 * Performs semantic search to find matching document chunks.
 */
export async function searchVectorStore(
  query: string,
  matchCount: number = 5,
  matchThreshold: number = 0.35,
  filterDocumentId?: string,
  userId?: string
) {
  // Generate query embedding
  const queryEmbedding = await getEmbedding(query);

  // Query Supabase RPC
  const { data: matches, error } = await supabaseAdmin.rpc('match_chunks', {
    query_embedding: queryEmbedding,
    match_threshold: matchThreshold,
    match_count: matchCount,
    filter_document_id: filterDocumentId || null,
    filter_user_id: userId || null,
  });

  if (error) {
    console.error('Database error matching chunks:', error);
    throw new Error(`Vector search failed: ${error.message}`);
  }

  return matches || [];
}

/**
 * Builds the RAG chat response using retrieved context documents.
 */
export async function generateRAGResponse(
  query: string,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  contextChunks: { content: string; similarity: number }[]
) {
  // Format context
  const contextText = contextChunks
    .map((chunk, index) => `[Source ${index + 1} (Similarity: ${(chunk.similarity * 100).toFixed(1)}%)]:\n${chunk.content}`)
    .join('\n\n');

  // Build RAG System Prompt
  const systemInstruction = `You are a helpful AI Second Brain Assistant.
You have access to a personal knowledge base containing documents uploaded by the user.

Your goal is to answer the user's questions truthfully and accurately, relying primary on the provided context retrieved from their documents.

Context retrieved from files:
=========================
${contextText || 'No relevant documents or text chunks found for this query in the database.'}
=========================

Instructions:
1. If the context contains the information, answer the question and reference which Sources you used (e.g. "Based on [Source 1]...").
2. If the context does not contain the answer, you should state that the information isn't in your knowledge base, but you can answer using your general knowledge if appropriate (make sure to clearly separate document-based information from general knowledge).
3. Be professional, clear, and structure your responses with markdown.`;

  // Start chat with history
  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction,
    },
    history: history.map(h => ({
      role: h.role,
      parts: h.parts,
    })),
  });

  // Send message and get response
  const result = await chat.sendMessage({
    message: query,
  });

  return result.text;
}