'use client';

import { FileText, Trash2, Calendar, HardDrive, Check, Circle } from 'lucide-react';
import React, { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase';

export interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  created_at: string;
}

interface DocumentListProps {
  documents: Document[];
  onDeleteSuccess: () => void;
  selectedDocId: string | null;
  onSelectDoc: (id: string | null) => void;
}

export default function DocumentList({
  documents,
  onDeleteSuccess,
  selectedDocId,
  onSelectDoc,
}: DocumentListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleDelete = async (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent selection when deleting
    
    if (!confirm(`Are you sure you want to delete "${name}"? This will permanently remove its semantic vectors.`)) {
      return;
    }

    setDeletingId(id);
    try {
      const { data: { session } } = await supabaseBrowser.auth.getSession();
      if (!session) {
        throw new Error('You must be logged in to delete documents.');
      }

      const response = await fetch(`/api/upload?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete document');
      }

      if (selectedDocId === id) {
        onSelectDoc(null);
      }
      
      onDeleteSuccess();
    } catch (err: unknown) {
      console.error('Delete error:', err);
      alert('Failed to delete document.');
    } finally {
      setDeletingId(null);
    }
  };

  if (documents.length === 0) {
    return (
      <div className="w-full flex flex-col items-center justify-center py-16 px-4 bg-gray-950/10 border border-white/5 rounded-2xl text-center select-none">
        <FileText className="w-12 h-12 text-gray-700 mb-3" />
        <h4 className="text-gray-400 font-bold mb-1 text-sm">No files uploaded</h4>
        <p className="text-xs text-gray-500 max-w-xs leading-relaxed">
          Start by dragging a PDF, TXT, or Markdown document to the dropzone.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 select-none">
      <div className="flex items-center justify-between text-[10px] text-gray-500 font-bold px-2 uppercase tracking-widest">
        <span>Files ({documents.length})</span>
        <span>Filter RAG Context</span>
      </div>

      <div className="grid gap-2.5">
        {documents.map((doc) => {
          const isSelected = selectedDocId === doc.id;
          const isDeleting = deletingId === doc.id;

          return (
            <div
              key={doc.id}
              onClick={() => onSelectDoc(isSelected ? null : doc.id)}
              className={`
                group p-3.5 border rounded-2xl flex items-center justify-between transition-all duration-300 cursor-pointer
                ${isSelected 
                  ? 'bg-violet-950/15 border-violet-500/30 hover:border-violet-500/40 shadow-lg shadow-violet-500/5' 
                  : 'bg-gray-950/10 border-white/5 hover:border-gray-800 hover:bg-gray-950/20'
                }
              `}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {/* Selection Checkbox indicator */}
                <div className="shrink-0 transition-colors">
                  {isSelected ? (
                    <div className="w-4 h-4 rounded-full bg-violet-600 flex items-center justify-center shadow-md shadow-violet-600/20">
                      <Check className="w-2.5 h-2.5 text-white stroke-[3px]" />
                    </div>
                  ) : (
                    <Circle className="w-4 h-4 text-gray-750 group-hover:text-gray-500" />
                  )}
                </div>

                {/* File Icon */}
                <div className={`
                  p-2.5 rounded-xl shrink-0 border transition-all duration-300
                  ${isSelected 
                    ? 'bg-violet-950/30 border-violet-500/25 text-violet-400' 
                    : 'bg-gray-900/60 border-gray-850 text-gray-500 group-hover:text-violet-400 group-hover:border-violet-500/20'
                  }
                `}>
                  <FileText className="w-4 h-4" />
                </div>

                {/* Metadata */}
                <div className="min-w-0 space-y-0.5">
                  <h4 className={`text-xs md:text-sm font-bold break-all whitespace-normal transition-colors
                    ${isSelected ? 'text-violet-300' : 'text-gray-300 group-hover:text-white'}
                  `}>
                    {doc.name}
                  </h4>
                  <div className="flex items-center gap-2.5 text-[10px] text-gray-550">
                    <span className="flex items-center gap-1 font-semibold">
                      <HardDrive className="w-3 h-3 text-gray-600" />
                      {formatBytes(doc.size)}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-gray-800" />
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-gray-600" />
                      {formatDate(doc.created_at)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <button
                disabled={isDeleting}
                onClick={(e) => handleDelete(doc.id, doc.name, e)}
                className={`
                  p-2 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-950/20 border border-transparent hover:border-red-900/10 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200 shrink-0 cursor-pointer
                  ${isDeleting ? 'opacity-100 bg-gray-900' : ''}
                `}
                title="Delete document"
              >
                {isDeleting ? (
                  <span className="w-3.5 h-3.5 border-2 border-red-500 border-t-transparent rounded-full animate-spin block" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}