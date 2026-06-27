'use client';

import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import { AuthProvider } from '@/lib/auth-context';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';

  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#030712] text-gray-100 flex flex-col md:flex-row relative">
        {!isLoginPage && <Sidebar />}
        <main className={`flex-1 min-h-screen flex flex-col relative overflow-x-hidden ${isLoginPage ? 'w-full' : 'md:ml-64'}`}>
          {children}
        </main>
      </div>
    </AuthProvider>
  );
}
