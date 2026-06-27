'use client';

import { useState, useRef } from 'react';
import { Upload, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase';

interface DocumentUploadProps {
  onUploadSuccess: () => void;
}

export default function DocumentUpload({ onUploadSuccess }: DocumentUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    // Validate file type
    const validExtensions = ['.pdf', '.txt', '.md'];
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    
    if (!validExtensions.includes(fileExtension) && !file.type.match('application/pdf|text/plain|text/markdown')) {
      setMessage({ type: 'error', text: 'Unsupported format. Upload PDF, TXT, or MD files.' });
      return;
    }

    setLoading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      // Get the authenticated Supabase session token
      const { data: { session } } = await supabaseBrowser.auth.getSession();
      if (!session) {
        throw new Error('You must be logged in to upload files.');
      }
      
      const token = session.access_token;

      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process document');
      }

      setMessage({ type: 'success', text: `"${file.name}" indexed successfully!` });
      onUploadSuccess();
      
      // Reset input value
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err: unknown) {
      console.error('Upload error:', err);
      const errMsg = err instanceof Error ? err.message : 'Error occurred during processing.';
      setMessage({ type: 'error', text: errMsg });
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`
          relative w-full border-2 border-dashed rounded-2xl p-8 md:p-12 transition-all duration-300 flex flex-col items-center justify-center text-center group cursor-pointer
          ${dragActive 
            ? 'border-violet-500 bg-violet-950/10 shadow-lg shadow-violet-500/5 scale-[0.99]' 
            : 'border-gray-800 hover:border-violet-500/35 bg-gray-950/20 hover:bg-gray-950/40'
          }
        `}
        onClick={onButtonClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
          onChange={handleChange}
          disabled={loading}
        />

        <div className={`
          p-4 bg-gray-900 border border-gray-850 rounded-2xl mb-4 transition-all duration-350 group-hover:scale-105 group-hover:border-violet-500/30 group-hover:shadow-lg group-hover:shadow-violet-500/5
          ${loading ? 'animate-pulse' : ''}
        `}>
          {loading ? (
            <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
          ) : (
            <Upload className="w-8 h-8 text-violet-400 group-hover:text-violet-300" />
          )}
        </div>

        <h3 className="font-bold text-gray-200 text-sm md:text-base mb-1">
          {loading ? 'Embedding File Contents...' : 'Select or drop your file'}
        </h3>
        <p className="text-xs text-gray-500 max-w-sm mb-4 leading-relaxed">
          {loading 
            ? 'Segmenting text into vectors and inserting them with pgvector...'
            : 'Drag and drop your PDF, TXT, or MD file here, or click to browse'}
        </p>

        {!loading && (
          <span className="px-3 py-1.5 rounded-lg bg-gray-900 border border-white/5 text-[10px] font-bold text-gray-500 group-hover:text-gray-400 transition-colors uppercase tracking-wider">
            Up to 10MB
          </span>
        )}
      </div>

      {/* Upload Feedback Toast Message */}
      {message && (
        <div className={`
          mt-4 p-4 rounded-2xl flex items-start gap-3 border animate-in fade-in duration-200
          ${message.type === 'success' 
            ? 'bg-emerald-950/15 border-emerald-500/20 text-emerald-400' 
            : 'bg-red-950/15 border-red-500/20 text-red-400'
          }
        `}>
          {message.type === 'success' ? (
            <CheckCircle2 className="w-4.5 h-4.5 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
          )}
          <span className="text-xs font-semibold leading-relaxed">{message.text}</span>
        </div>
      )}
    </div>
  );
}