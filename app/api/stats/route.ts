import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, getUserFromRequest } from '@/lib/supabase';

interface DocumentRecord {
  id: string;
  size: number;
}

export async function GET(req: NextRequest) {
  try {
    // 1. Verify user authentication
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Fetch document count and total size belonging to the user
    const { data: docs, error: docError, count: docCount } = await supabaseAdmin
      .from('documents')
      .select('id, size', { count: 'exact' })
      .eq('user_id', user.id);

    if (docError) {
      throw new Error(`Documents query error: ${docError.message}`);
    }

    const totalDocs = docCount || 0;
    const documentList = docs as DocumentRecord[] | null;
    const totalSize = documentList?.reduce((sum, doc) => sum + Number(doc.size || 0), 0) || 0;

    // 3. Fetch chunk count matching the user's documents
    const docIds = documentList?.map((d) => d.id) || [];
    let totalChunks = 0;

    if (docIds.length > 0) {
      const { error: chunkError, count: chunkCount } = await supabaseAdmin
        .from('document_chunks')
        .select('*', { count: 'exact', head: true })
        .in('document_id', docIds);

      if (chunkError) {
        throw new Error(`Chunks query error: ${chunkError.message}`);
      }
      totalChunks = chunkCount || 0;
    }

    return NextResponse.json({
      totalDocs,
      totalChunks,
      totalSize,
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Failed to fetch statistics';
    console.error('Error fetching stats:', err);
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}