'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  BookOpen, 
  MessageSquare, 
  LayoutDashboard, 
  Brain,
  Menu,
  X,
  LogOut
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { user, signOut } = useAuth();

  // Hide sidebar on login page
  if (pathname === '/login') return null;

  const menuItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Knowledge Base', href: '/documents', icon: BookOpen },
    { name: 'AI Brain Chat', href: '/chat', icon: MessageSquare },
  ];

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="flex md:hidden items-center justify-between px-4 py-3.5 bg-[#070912]/80 border-b border-gray-900 text-white w-full sticky top-0 z-50 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-violet-950/40 border border-violet-500/20 rounded-lg">
            <Brain className="w-4 h-4 text-violet-400 animate-pulse" />
          </div>
          <span className="font-bold text-base bg-linear-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
            SecondBrain
          </span>
        </div>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-1.5 hover:bg-gray-900 border border-transparent hover:border-gray-800 rounded-xl transition-all cursor-pointer"
        >
          {isOpen ? <X className="w-5 h-5 text-gray-400" /> : <Menu className="w-5 h-5 text-gray-400" />}
        </button>
      </div>

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-40 w-64 bg-gray-950/30 border-r border-white/5 backdrop-blur-xl flex flex-col text-gray-300 transition-transform duration-300 md:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        ${isOpen ? 'pt-16' : 'pt-0'} md:pt-0
      `}>
        {/* Brand Header */}
        <div className="hidden md:flex items-center gap-3 px-6 py-6 border-b border-white/5">
          <div className="p-2.5 bg-violet-950/40 border border-violet-500/25 rounded-2xl shadow-xl shadow-violet-500/5">
            <Brain className="w-5.5 h-5.5 text-violet-400 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base leading-tight bg-linear-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
              SecondBrain
            </span>
            <span className="text-[10px] text-violet-400 font-bold tracking-widest uppercase mt-0.5">
              RAG SaaS
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`
                  flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-300 group relative overflow-hidden
                  ${isActive 
                    ? 'bg-linear-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/10 border border-violet-500/20' 
                    : 'hover:bg-gray-900/40 hover:text-white text-gray-400 border border-transparent'
                  }
                `}
              >
                <Icon className={`w-4.5 h-4.5 transition-transform duration-300 group-hover:scale-105 ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-violet-400'}`} />
                <span className="relative z-10">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Profile & Sign Out Footer */}
        {user && (
          <div className="p-4 border-t border-white/5 bg-[#05070c]/50 flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-gray-400 min-w-0">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="truncate font-medium text-[11px]" title={user.email}>{user.email}</span>
              </div>
              <span className="text-[9px] font-bold text-violet-400 bg-violet-950/40 border border-violet-500/20 px-1.5 py-0.5 rounded-md uppercase tracking-wider shrink-0">
                Active
              </span>
            </div>
            <button
              onClick={signOut}
              className="w-full flex items-center justify-center gap-2 py-2 border border-white/5 hover:border-red-900/30 hover:bg-red-950/20 text-gray-400 hover:text-red-400 text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        )}
      </aside>

      {/* Overlay for Mobile */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden animate-in fade-in duration-200"
        />
      )}
    </>
  );
}