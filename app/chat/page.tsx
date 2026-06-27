'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Brain, 
  Sparkles, 
  FileText, 
  AlertCircle, 
  Bookmark, 
  ChevronRight, 
  Clock,
  Database
} from 'lucide-react';
import { Document } from '../../components/DocumentList';
import { supabaseBrowser } from '@/lib/supabase';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: {
    id: string;
    document_id: string;
    content: string;
    similarity: number;
  }[];
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I'm your SecondBrain AI. Ask me anything about your uploaded documents, and I'll perform semantic vector retrieval and generate answers with sources.",
    },
  ]);
  const [input, setInput] = useState('');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch documents for the filter sidebar
  useEffect(() => {
    let active = true;
    const fetchDocs = async () => {
      try {
        const { data: { session } } = await supabaseBrowser.auth.getSession();
        if (!session) return;
        
        const response = await fetch('/api/upload', {
          headers: { 'Authorization': `Bearer ${session.access_token}` }
        });
        const data = await response.json();
        if (response.ok && active) {
          setDocuments(data.documents || []);
        }
      } catch (err) {
        console.error('Failed to load documents for chat filter:', err);
      }
    };
    fetchDocs();
    return () => {
      active = false;
    };
  }, []);

  // Auto scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setError(null);

    const apiMessages = [...messages, userMessage];

    try {
      const { data: { session } } = await supabaseBrowser.auth.getSession();
      if (!session) {
        throw new Error('You must be logged in to submit queries.');
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          messages: apiMessages,
          documentId: selectedDocId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process AI chat response');
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.response,
          sources: data.sources,
        },
      ]);
    } catch (err: unknown) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : 'An error occurred. Check your connection.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const formatBold = (text: string) => {
    const boldParts = text.split(/(\*\*.*?\*\*)/g);
    return boldParts.map((bPart, bIdx) => {
      if (bPart.startsWith('**') && bPart.endsWith('**')) {
        return <strong key={bIdx} className="text-white font-bold">{bPart.slice(2, -2)}</strong>;
      }
      return bPart;
    });
  };

  // Simple Markdown Formatter Helper
  const formatMessageContent = (text: string) => {
    if (!text) return '';

    const parts = text.split(/(```[\s\S]*?```)/g);

    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const code = part.slice(3, -3).replace(/^[a-zA-Z]+\n/, ''); 
        return (
          <pre key={index} className="bg-[#04060b] border border-gray-900 rounded-xl p-4 my-3 overflow-x-auto text-xs font-mono text-cyan-400 max-w-full">
            <code>{code}</code>
          </pre>
        );
      }

      const lines = part.split('\n');
      return (
        <span key={index} className="block space-y-1.5">
          {lines.map((line, lIdx) => {
            if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
              return (
                <span key={lIdx} className="pl-4 block relative before:content-['•'] before:absolute before:left-1 before:text-violet-500">
                  {formatBold(line.trim().substring(2))}
                </span>
              );
            }
            if (line.trim().startsWith('### ')) {
              return (
                <span key={lIdx} className="block text-xs md:text-sm font-black text-white mt-4 mb-1">
                  {formatBold(line.trim().substring(4))}
                </span>
              );
            }
            if (line.trim().startsWith('## ')) {
              return (
                <span key={lIdx} className="block text-sm md:text-base font-black text-white mt-5 mb-2 border-b border-gray-800/40 pb-1">
                  {formatBold(line.trim().substring(3))}
                </span>
              );
            }
            return <span key={lIdx} className="block leading-relaxed">{formatBold(line)}</span>;
          })}
        </span>
      );
    });
  };

  const getDocName = (docId: string) => {
    const doc = documents.find(d => d.id === docId);
    return doc ? doc.name : 'Unknown File';
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row h-screen max-h-screen overflow-hidden select-none">
      
      {/* Knowledge Base Sidebar Filter */}
      <div className="w-full md:w-72 bg-[#05070c]/50 border-b md:border-b-0 md:border-r border-white/5 flex flex-col shrink-0">
        <div className="p-5 border-b border-white/5">
          <h2 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-widest">
            <Database className="w-4 h-4 text-violet-400" />
            Knowledge Context
          </h2>
          <p className="text-[10px] text-gray-500 mt-1 font-medium leading-relaxed">
            Filter RAG search to a specific file or search the entire brain.
          </p>
        </div>
        
        <div className="flex-1 p-4 space-y-2.5 overflow-y-auto max-h-[20vh] md:max-h-none">
          {/* All Files Option */}
          <button
            onClick={() => setSelectedDocId(null)}
            className={`
              w-full text-left p-3 rounded-xl text-xs font-bold flex items-center justify-between border transition-all duration-300 cursor-pointer
              ${selectedDocId === null 
                ? 'bg-violet-950/15 border-violet-500/25 text-violet-300' 
                : 'bg-transparent border-transparent hover:bg-gray-900/40 text-gray-400 hover:text-gray-250'
              }
            `}
          >
            <span>Search All Files</span>
            {selectedDocId === null && <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />}
          </button>

          {/* Doc List */}
          {documents.map((doc) => (
            <button
              key={doc.id}
              onClick={() => setSelectedDocId(doc.id)}
              className={`
                w-full text-left p-3 rounded-xl text-xs font-bold flex items-center justify-between border transition-all duration-300 group cursor-pointer
                ${selectedDocId === doc.id 
                  ? 'bg-violet-950/15 border-violet-500/25 text-violet-300' 
                  : 'bg-transparent border-transparent hover:bg-gray-900/40 text-gray-400 hover:text-gray-255'
                }
              `}
            >
              <span className="truncate pr-2 flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 shrink-0 text-gray-500 group-hover:text-violet-400" />
                <span className="truncate">{doc.name}</span>
              </span>
              {selectedDocId === doc.id && <span className="w-1.5 h-1.5 rounded-full bg-violet-400 shrink-0" />}
            </button>
          ))}
          {documents.length === 0 && (
            <div className="text-center py-6 text-xs text-gray-600 font-medium">
              No files indexed.
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full bg-[#030712] relative min-w-0">
        
        {/* Chat Status Header */}
        <div className="px-6 py-4.5 border-b border-white/5 bg-[#05070c]/50 backdrop-blur-md flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-violet-950/30 border border-violet-500/10 rounded-xl">
              <Brain className="w-5 h-5 text-violet-400 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xs md:text-sm font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
                RAG Chat Engine
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              </h1>
              <p className="text-[10px] text-gray-500 truncate max-w-50 md:max-w-md mt-0.5">
                {selectedDocId 
                  ? `Filtering by: ${getDocName(selectedDocId)}` 
                  : 'Searching across entire knowledge base'}
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Messages Panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((message, idx) => (
            <div 
              key={idx} 
              className={`flex flex-col max-w-3xl space-y-2 animate-in fade-in duration-300
                ${message.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}
              `}
            >
              {/* Message Bubble */}
              <div className={`
                p-4 md:p-5 rounded-2xl text-xs md:text-sm border shadow-xl leading-relaxed
                ${message.role === 'user' 
                  ? 'bg-linear-to-tr from-violet-600 to-indigo-600 border-violet-500/20 text-white rounded-br-none shadow-violet-600/10' 
                  : 'bg-gray-900/35 border-white/5 backdrop-blur-xl text-gray-300 rounded-bl-none'
                }
              `}>
                {formatMessageContent(message.content)}
              </div>

              {/* Citations/Sources Accordion */}
              {message.role === 'assistant' && message.sources && message.sources.length > 0 && (
                <details className="w-full text-xs text-gray-500 bg-[#070912]/45 border border-white/5 rounded-2xl p-3 select-none group transition-all duration-300 shadow-md">
                  <summary className="font-bold text-[11px] text-gray-400 cursor-pointer flex items-center justify-between hover:text-white">
                    <span className="flex items-center gap-2">
                      <Bookmark className="w-3.5 h-3.5 text-violet-400" />
                      Retrieved {message.sources.length} sources for reasoning
                    </span>
                    <ChevronRight className="w-4 h-4 transition-transform group-open:rotate-90 text-gray-500" />
                  </summary>
                  <div className="mt-3.5 grid gap-3 divide-y divide-white/5 pt-1.5">
                    {message.sources.map((source) => (
                      <div key={source.id} className="pt-3 first:pt-0">
                        <div className="flex items-center justify-between text-[9px] text-gray-550 font-bold mb-1.5 uppercase tracking-wide">
                          <span className="flex items-center gap-1 text-gray-400">
                            <FileText className="w-3 h-3 text-violet-400/80" />
                            {getDocName(source.document_id)}
                          </span>
                          <span className="px-1.5 py-0.5 rounded-md bg-violet-950/30 border border-violet-500/20 text-violet-400 shadow-md">
                            Similarity: {(source.similarity * 100).toFixed(1)}%
                          </span>
                        </div>
                        <p className="text-gray-450 leading-relaxed italic bg-black/10 p-2.5 rounded-xl border border-white/5 select-text">
                          &quot;{source.content}&quot;
                        </p>
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </div>
          ))}

          {/* Thinking Indicator */}
          {loading && (
            <div className="flex flex-col space-y-2 mr-auto items-start max-w-md">
              <div className="bg-gray-900/35 border border-white/5 backdrop-blur-xl rounded-2xl rounded-bl-none p-4 shadow-lg text-sm text-gray-400 flex items-center gap-3">
                <div className="flex space-x-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Querying Vector Space...</span>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-4 rounded-2xl bg-red-955/10 border border-red-500/25 text-red-400 text-xs flex items-center gap-3 max-w-xl mx-auto shadow-lg">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <div>
                <span className="font-bold block mb-0.5">RAG pipeline error</span>
                {error}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-6 border-t border-white/5 bg-[#05070c]/50 backdrop-blur-md">
          <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={selectedDocId 
                ? `Search context inside "${getDocName(selectedDocId)}"...` 
                : "Ask anything about your personal knowledge base..."}
              disabled={loading}
              className="w-full bg-[#070913]/60 border border-gray-800 rounded-2xl py-4 pl-5 pr-14 text-xs md:text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/30 transition-all duration-200 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="absolute right-2.5 p-2.5 bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl transition-all duration-200 shadow-md shadow-violet-500/10 hover:scale-105 disabled:opacity-40 disabled:scale-100 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="max-w-4xl mx-auto mt-2.5 flex items-center justify-between text-[9px] text-gray-650 font-bold uppercase tracking-wider px-2">
            <span>Dynamic retrieval chunks: k=5</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Gemini 2.5 Flash
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}