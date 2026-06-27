import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, getUserFromRequest } from '@/lib/supabase';
import { uploadAndIndexDocument } from '@/lib/rag';
// @ts-expect-error: pdf-parse/lib/pdf-parse is a Javascript subpath without type declarations
import pdf from 'pdf-parse/lib/pdf-parse';

// GET: Retrieve all uploaded documents for the authenticated user
export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: documents, error } = await supabaseAdmin
      .from('documents')
      .select('id, name, type, size, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ documents });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Unknown database error';
    console.error('Error fetching documents:', err);
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}

// POST: Upload and process a document under the user's account
export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided in the request' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let extractedText = '';

    // Extract text based on file type
    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      try {
        const parsedPdf = await pdf(buffer);
        extractedText = parsedPdf.text;
      } catch (pdfErr: unknown) {
        const pdfMsg = pdfErr instanceof Error ? pdfErr.message : 'Unknown PDF parse error';
        console.error('PDF parsing error:', pdfErr);
        return NextResponse.json(
          { error: `Failed to parse PDF file: ${pdfMsg}` },
          { status: 400 }
        );
      }
    } else if (
      file.type === 'text/plain' ||
      file.type === 'text/markdown' ||
      file.name.endsWith('.txt') ||
      file.name.endsWith('.md')
    ) {
      extractedText = buffer.toString('utf-8');
    } else {
      return NextResponse.json(
        { error: 'Unsupported file type. Only PDF, TXT, and MD files are supported.' },
        { status: 400 }
      );
    }

    if (!extractedText.trim()) {
      return NextResponse.json(
        { error: 'The uploaded file appears to be empty or contains no extractable text.' },
        { status: 400 }
      );
    }

    // Index the document using the RAG utility, passing the authenticated userId
    const document = await uploadAndIndexDocument(
      file.name,
      file.type || 'text/plain',
      file.size,
      extractedText,
      user.id
    );

    return NextResponse.json({
      message: 'Document uploaded and indexed successfully',
      document,
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'An error occurred during file upload';
    console.error('Error processing upload:', err);
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}

// DELETE: Remove a document belonging to the authenticated user
export async function DELETE(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing document ID parameter' }, { status: 400 });
    }

    const { error } = await supabaseAdmin
      .from('documents')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id); // Ensure user owns the document they want to delete

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'Document and associated vector chunks deleted successfully' });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Failed to delete document';
    console.error('Error deleting document:', err);
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}