'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Brain, 
  FileText, 
  Database, 
  Cpu, 
  ArrowRight, 
  BookOpen, 
  HardDrive,
  Layers,
  Search,
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import { Document } from '../components/DocumentList';
import { supabaseBrowser } from '@/lib/supabase';

interface Stats {
  totalDocs: number;
  totalChunks: number;
  totalSize: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({ totalDocs: 0, totalChunks: 0, totalSize: 0 });
  const [recentDocs, setRecentDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    let active = true;

    const fetchDashboardData = async () => {
      try {
        const { data: { session } } = await supabaseBrowser.auth.getSession();
        if (!session) return;

        setUserEmail(session.user.email || '');
        const token = session.access_token;

        // Fetch stats with auth header
        const statsRes = await fetch('/api/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const statsData = await statsRes.json();
        
        // Fetch recent documents with auth header
        const docsRes = await fetch('/api/upload', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const docsData = await docsRes.json();

        if (active) {
          if (statsRes.ok) setStats(statsData);
          if (docsRes.ok) setRecentDocs(docsData.documents?.slice(0, 3) || []);
        }
      } catch (err: unknown) {
        console.error('Error fetching dashboard statistics:', err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();
    return () => {
      active = false;
    };
  }, []);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const userName = userEmail ? userEmail.split('@')[0] : 'User';

  return (
    <div className="flex-1 p-6 md:p-8 max-w-5xl mx-auto w-full space-y-8 animate-in fade-in duration-300 relative select-none">
      
      {/* Welcome Banner Card */}
      <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-linear-to-br from-[#13112c]/40 via-[#070912]/80 to-[#070912]/80 p-6 md:p-8 shadow-2xl shadow-violet-500/5">
        <div className="relative z-10 max-w-xl space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-950/40 border border-violet-500/20 text-[10px] font-bold text-violet-400 uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5" />
            Gemini 2.5 Flash + Supabase Vector DB
          </span>
          
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
            {getGreeting()},{' '}
            <span className="bg-linear-to-r from-violet-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent capitalize">
              {userName}
            </span>
          </h1>
          
          <p className="text-gray-400 text-xs md:text-sm leading-relaxed max-w-md">
            Manage your personal knowledge base, generate vector spaces automatically, and use context-aware semantic reasoning to query your files.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link 
              href="/chat"
              className="inline-flex items-center gap-2 px-5 py-3 bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-violet-500/20 hover:scale-[1.02] active:scale-[0.98]"
            >
              RAG Chat Engine
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link 
              href="/documents"
              className="inline-flex items-center gap-2 px-5 py-3 bg-gray-950/60 hover:bg-gray-900/60 border border-white/5 text-gray-300 font-bold text-xs rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              Add Documents
            </Link>
          </div>
        </div>
        
        {/* Glow Spheres */}
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-72 h-72 rounded-full bg-violet-600/10 blur-3xl -z-10 pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-32 h-32 rounded-full bg-cyan-500/5 blur-2xl -z-10 pointer-events-none" />
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Card 1: Total Docs */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-5 shadow-xl flex items-center gap-4">
          <div className="p-3.5 bg-violet-950/30 border border-violet-500/15 rounded-2xl text-violet-400 shrink-0 shadow-lg shadow-violet-500/5">
            <BookOpen className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Documents Indexed</p>
            <h3 className="text-2xl font-black text-white mt-0.5">
              {loading ? <span className="inline-block w-8 h-6 bg-gray-900 rounded animate-pulse" /> : stats.totalDocs}
            </h3>
          </div>
        </div>

        {/* Card 2: Total Chunks */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-5 shadow-xl flex items-center gap-4">
          <div className="p-3.5 bg-cyan-950/30 border border-cyan-500/15 rounded-2xl text-cyan-400 shrink-0 shadow-lg shadow-cyan-500/5">
            <Layers className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Vector Chunks</p>
            <h3 className="text-2xl font-black text-white mt-0.5">
              {loading ? <span className="inline-block w-8 h-6 bg-gray-900 rounded animate-pulse" /> : stats.totalChunks}
            </h3>
          </div>
        </div>

        {/* Card 3: Storage Size */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-5 shadow-xl flex items-center gap-4">
          <div className="p-3.5 bg-emerald-950/30 border border-emerald-500/15 rounded-2xl text-emerald-400 shrink-0 shadow-lg shadow-emerald-500/5">
            <HardDrive className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Storage Footprint</p>
            <h3 className="text-2xl font-black text-white mt-0.5">
              {loading ? <span className="inline-block w-16 h-6 bg-gray-900 rounded animate-pulse" /> : formatBytes(stats.totalSize)}
            </h3>
          </div>
        </div>
      </div>

      {/* Main Grid: Uploads & System Architecture */}
      <div className="grid md:grid-cols-3 gap-8">
        
        {/* Recent Uploads Card */}
        <div className="md:col-span-2 glass-panel rounded-3xl p-6 shadow-2xl space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
              Recent Activity
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            </h2>
            <Link href="/documents" className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-0.5 group">
              Manage files
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {loading ? (
              <div className="space-y-3 py-4">
                <div className="h-12 bg-gray-900/40 border border-white/5 rounded-xl animate-pulse" />
                <div className="h-12 bg-gray-900/40 border border-white/5 rounded-xl animate-pulse" />
              </div>
            ) : recentDocs.length === 0 ? (
              <div className="text-center py-10 text-xs text-gray-500 border border-dashed border-gray-800 rounded-2xl bg-gray-950/20">
                No documents found. Visit the Knowledge Base to index your first file.
              </div>
            ) : (
              recentDocs.map((doc) => (
                <div key={doc.id} className="p-3.5 bg-gray-950/20 border border-white/5 hover:border-violet-500/25 rounded-2xl flex items-center justify-between text-xs group transition-all duration-300">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-1.5 bg-gray-900 border border-gray-800 rounded-lg group-hover:text-violet-400 transition-colors">
                      <FileText className="w-4 h-4 text-gray-400" />
                    </div>
                    <span className="text-gray-300 font-semibold truncate pr-4">{doc.name}</span>
                  </div>
                  <span className="text-[10px] text-gray-500 font-bold bg-gray-950 px-2 py-1 border border-white/5 rounded-lg shrink-0">{formatBytes(doc.size)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RAG Timeline Architecture Card */}
        <div className="glass-panel rounded-3xl p-6 shadow-2xl space-y-4 relative overflow-hidden">
          <h2 className="text-sm font-bold text-white">RAG Engine Architecture</h2>
          <div className="space-y-4 text-[11px] text-gray-400 relative">
            
            {/* Step 1 */}
            <div className="flex gap-3 relative z-10">
              <div className="p-2 bg-violet-950/30 border border-violet-500/20 rounded-xl text-violet-400 shrink-0 h-fit flow-node-glow-violet animate-pulse">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold block text-gray-200 mb-0.5">1. Text Chunking</span>
                Segments documents into overlapping blocks to maintain semantic context.
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex gap-3 relative z-10">
              <div className="p-2 bg-cyan-950/30 border border-cyan-500/20 rounded-xl text-cyan-400 shrink-0 h-fit flow-node-glow-cyan animate-pulse">
                <Brain className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold block text-gray-200 mb-0.5">2. Vector Embeddings</span>
                Computes 768-dimension coordinate vectors via Gemini API.
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex gap-3 relative z-10">
              <div className="p-2 bg-emerald-950/30 border border-emerald-500/20 rounded-xl text-emerald-400 shrink-0 h-fit flow-node-glow-emerald animate-pulse">
                <Database className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold block text-gray-200 mb-0.5">3. PGVector Storage</span>
                Saves chunks in Supabase using HNSW indexing for rapid lookup.
              </div>
            </div>

            {/* Step 4 */}
            <div className="flex gap-3 relative z-10">
              <div className="p-2 bg-indigo-950/30 border border-indigo-500/20 rounded-xl text-indigo-400 shrink-0 h-fit flow-node-glow-indigo animate-pulse">
                <Search className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold block text-gray-200 mb-0.5">4. Similarity Retrieval</span>
                Executes cosine distance matching to locate relevant document contexts.
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}