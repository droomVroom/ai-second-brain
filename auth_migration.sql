-- 1. Add user_id column to documents table linked to auth.users
ALTER TABLE documents 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- 2. Enable Row Level Security (RLS) on both tables
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_chunks ENABLE ROW LEVEL SECURITY;

-- 3. Define RLS Policies for documents table
-- View: users can select their own documents
CREATE POLICY "Users can select their own documents" ON documents
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Insert: users can insert documents with their user_id
CREATE POLICY "Users can insert their own documents" ON documents
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Delete: users can delete their own documents
CREATE POLICY "Users can delete their own documents" ON documents
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- 4. Define RLS Policies for document_chunks table
-- View: users can select chunks of documents they own
CREATE POLICY "Users can select chunks of their own documents" ON document_chunks
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = document_chunks.document_id
      AND documents.user_id = auth.uid()
    )
  );

-- Insert: users can insert chunks for documents they own
CREATE POLICY "Users can insert chunks for their own documents" ON document_chunks
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = document_chunks.document_id
      AND documents.user_id = auth.uid()
    )
  );

-- Delete: users can delete chunks of documents they own
CREATE POLICY "Users can delete chunks of their own documents" ON document_chunks
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = document_chunks.document_id
      AND documents.user_id = auth.uid()
    )
  );

-- 5. Update similarity matching RPC function to enforce user filtering
-- This secures semantic search even when queried using supabaseAdmin client.
CREATE OR REPLACE FUNCTION match_chunks (
  query_embedding vector(768),
  match_threshold float,
  match_count int,
  filter_document_id uuid default null,
  filter_user_id uuid default null
)
RETURNS TABLE (
  id uuid,
  document_id uuid,
  content text,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    dc.id,
    dc.document_id,
    dc.content,
    1 - (dc.embedding <=> query_embedding) AS similarity
  FROM document_chunks dc
  JOIN documents d ON d.id = dc.document_id
  WHERE (1 - (dc.embedding <=> query_embedding)) > match_threshold
    AND (filter_document_id IS NULL OR dc.document_id = filter_document_id)
    AND (filter_user_id IS NULL OR d.user_id = filter_user_id)
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
