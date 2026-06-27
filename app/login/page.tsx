'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Brain, 
  Lock, 
  Mail, 
  Sparkles, 
  ArrowRight, 
  Loader2, 
  AlertCircle,
  CheckCircle2,
  ShieldCheck
} from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase';

export default function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setMessage(null);

    try {
      if (isSignUp) {
        // Sign Up Flow
        const { data, error } = await supabaseBrowser.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
          },
        });

        if (error) throw error;

        if (data.user && data.session === null) {
          setMessage({
            type: 'success',
            text: 'Account created! Please check your email inbox to verify your account.',
          });
        } else if (data.session) {
          router.push('/');
        }
      } else {
        // Sign In Flow
        const { error } = await supabaseBrowser.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        router.push('/');
      }
    } catch (err: unknown) {
      console.error('Authentication error:', err);
      const errMsg = err instanceof Error ? err.message : 'An error occurred during authentication.';
      setMessage({ type: 'error', text: errMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#030712] relative overflow-hidden px-4 py-12 select-none">
      
      {/* Decorative Radial Background Lights */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[35rem] h-[35rem] rounded-full bg-violet-600/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[30rem] h-[30rem] rounded-full bg-cyan-600/10 blur-3xl pointer-events-none" />

      {/* Main Glassmorphic Login Card */}
      <div className="w-full max-w-md relative z-10 animate-in fade-in slide-in-from-bottom-6 duration-500">
        
        {/* Logo/Brand Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="p-3 bg-violet-950/40 border border-violet-500/25 rounded-2xl shadow-xl shadow-violet-500/5 mb-3.5 animate-pulse">
            <Brain className="w-8 h-8 text-violet-400" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            SecondBrain <span className="bg-linear-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">AI</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1 font-medium max-w-[250px]">
            Your personal, secure semantic knowledge assistant
          </p>
        </div>

        {/* Card Body */}
        <div className="bg-gray-900/35 border border-white/5 backdrop-blur-xl rounded-3xl p-6 md:p-8 shadow-2xl shadow-black/80 space-y-6">
          <div className="space-y-1.5 text-center">
            <h2 className="text-lg font-bold text-white flex items-center justify-center gap-1.5">
              {isSignUp ? 'Create Account' : 'Welcome Back'}
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </h2>
            <p className="text-xs text-gray-400">
              {isSignUp 
                ? 'Register to start indexing and chatting with your files' 
                : 'Sign in to access your secured knowledge base'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleAuth} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-gray-400 tracking-wide uppercase px-1">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-4 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  disabled={loading}
                  className="w-full bg-[#070913]/70 border border-gray-800 rounded-xl py-3 pl-11 pr-4 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/30 transition-all duration-200 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-gray-400 tracking-wide uppercase px-1">
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-4 w-4 h-4 text-gray-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={loading}
                  className="w-full bg-[#070913]/70 border border-gray-800 rounded-xl py-3 pl-11 pr-4 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/30 transition-all duration-200 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Feedback Message */}
            {message && (
              <div className={`
                p-3.5 rounded-xl flex items-start gap-2.5 border text-xs leading-relaxed animate-in fade-in duration-200
                ${message.type === 'success' 
                  ? 'bg-emerald-950/20 border-emerald-500/25 text-emerald-400' 
                  : 'bg-red-950/20 border-red-500/25 text-red-400'
                }
              `}>
                {message.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{message.text}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm rounded-xl transition-all duration-200 shadow-md shadow-violet-500/10 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:scale-100 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  {isSignUp ? 'Create Account' : 'Sign In'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Privacy Disclaimer Card */}
          <div className="p-3 bg-violet-950/10 border border-violet-500/10 rounded-2xl flex gap-2.5 items-start text-[10px] text-violet-300 leading-normal">
            <ShieldCheck className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block mb-0.5">End-to-End File Privacy:</span>
              Your files and embeddings are locked behind Row Level Security (RLS) policies. Only you can view, index, and query your knowledge base.
            </div>
          </div>

          {/* Toggle Switch */}
          <div className="pt-2 text-center text-xs text-gray-500 border-t border-gray-800/40">
            {isSignUp ? 'Already have an account?' : "Don't have an account yet?"}{' '}
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setMessage(null);
              }}
              disabled={loading}
              className="text-violet-400 hover:text-violet-300 font-semibold transition-colors focus:outline-none cursor-pointer"
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
