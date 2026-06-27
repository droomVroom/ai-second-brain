'use client';

import { useState, useEffect } from 'react';
import DocumentUpload from '../../components/DocumentUpload';
import DocumentList, { Document } from '../../components/DocumentList';
import { BookOpen, AlertCircle, RefreshCw, HelpCircle } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  const fetchDocuments = async () => {
    setError(null);
    try {
      const { data: { session } } = await supabaseBrowser.auth.getSession();
      if (!session) return;
      const token = session.access_token;

      const response = await fetch('/api/upload', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch documents');
      }
      
      setDocuments(data.documents || []);
    } catch (err: unknown) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : 'Could not load your documents.';
      setError(errMsg);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data: { session } } = await supabaseBrowser.auth.getSession();
        if (!session) return;
        const token = session.access_token;

        const response = await fetch('/api/upload', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (active) {
          setDocuments(data.documents || []);
        }
      } catch (err: unknown) {
        console.error(err);
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load your documents.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    await fetchDocuments();
    setLoading(false);
  };

  return (
    <div className="flex-1 p-6 md:p-8 max-w-5xl mx-auto w-full space-y-8 animate-in fade-in duration-300 relative select-none">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-violet-400" />
            Knowledge Base
          </h1>
          <p className="text-gray-400 text-xs md:text-sm">
            Upload and manage your documents for secure vector search and RAG chats.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-gray-300 bg-gray-950/60 border border-white/5 rounded-xl hover:bg-gray-900/60 hover:text-white transition-all cursor-pointer disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Files
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-8 items-start">
        {/* Upload Column */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass-panel rounded-3xl p-6 shadow-2xl">
            <h2 className="text-sm font-bold text-white mb-4">Upload Document</h2>
            <DocumentUpload onUploadSuccess={fetchDocuments} />
          </div>

          <div className="p-4 bg-violet-950/10 border border-violet-500/10 rounded-2xl flex gap-3 text-[11px] text-violet-300 leading-relaxed">
            <HelpCircle className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block mb-0.5">Secure Document Indexing:</span>
              When you upload a file, it is automatically parsed, split into overlapping chunks, and sent to Gemini&apos;s embedding model. The resulting 768-dimension vectors are stored inside Supabase using PGVector. All uploaded files are linked directly to your user account via Row Level Security (RLS) to ensure total privacy.
            </div>
          </div>
        </div>

        {/* Documents List Column */}
        <div className="space-y-6">
          <div className="glass-panel rounded-3xl p-5 shadow-2xl">
            {error && (
              <div className="p-3.5 mb-4 rounded-xl bg-red-950/20 border border-red-500/20 text-red-400 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            {loading && documents.length === 0 ? (
              <div className="space-y-3.5 py-6">
                <div className="h-4 bg-gray-900/60 rounded animate-pulse w-1/3" />
                <div className="h-16 bg-gray-900/60 border border-white/5 rounded-2xl animate-pulse" />
                <div className="h-16 bg-gray-900/60 border border-white/5 rounded-2xl animate-pulse" />
              </div>
            ) : (
              <DocumentList
                documents={documents}
                onDeleteSuccess={fetchDocuments}
                selectedDocId={selectedDocId}
                onSelectDoc={setSelectedDocId}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}