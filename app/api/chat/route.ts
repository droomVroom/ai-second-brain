import { NextRequest, NextResponse } from 'next/server';
import { searchVectorStore, generateRAGResponse } from '@/lib/rag';
import { getUserFromRequest } from '@/lib/supabase';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface MatchedChunk {
  id: string;
  document_id: string;
  content: string;
  similarity: number;
}

export async function POST(req: NextRequest) {
  try {
    // 1. Verify user authentication
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { messages, documentId } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Invalid or empty messages history.' }, { status: 400 });
    }

    const lastMessage = messages[messages.length - 1] as ChatMessage;
    const userQuery = lastMessage.content;

    if (!userQuery || typeof userQuery !== 'string') {
      return NextResponse.json({ error: 'Missing user query text in the last message.' }, { status: 400 });
    }

    // 2. Perform semantic search, filtering vector space by user.id
    const matchingChunks = (await searchVectorStore(
      userQuery,
      5,
      0.35,
      documentId,
      user.id
    )) as MatchedChunk[];

    // 3. Format history for Gemini chat (convert to Gemini history format)
    const history = (messages.slice(0, messages.length - 1) as ChatMessage[]).map((m) => ({
      role: m.role === 'assistant' ? 'model' as const : 'user' as const,
      parts: [{ text: m.content || '' }],
    }));

    // 4. Request completion from Gemini API
    const aiResponse = await generateRAGResponse(userQuery, history, matchingChunks);

    // 5. Return the response text and the matching chunks used as sources
    return NextResponse.json({
      response: aiResponse,
      sources: matchingChunks.map((chunk: MatchedChunk) => ({
        id: chunk.id,
        document_id: chunk.document_id,
        content: chunk.content,
        similarity: chunk.similarity,
      })),
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'An error occurred during chat processing';
    console.error('Error in chat route:', err);
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}