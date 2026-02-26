// components/layout/AppShell.tsx
// Main app wrapper with sidebar navigation for authenticated pages.

'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import clsx from 'clsx';

const navItems = [
  { href: '/dashboard', label: 'Home', icon: '🏠' },
  { href: '/focus', label: 'Focus', icon: '⏱' },
  { href: '/quiz', label: 'Check-in', icon: '🌙' },
  { href: '/analytics', label: 'Insights', icon: '📊' },
  { href: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace('/auth/login');
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="app-bg min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-sage-400 border-t-transparent animate-spin" />
          <p className="text-sm text-gray-400 font-medium">Loading Blockora…</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="app-bg min-h-screen flex">
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex flex-col w-60 fixed left-0 top-0 bottom-0 z-40
                        bg-white/70 backdrop-blur-xl border-r border-white/50">
        <div className="p-6 border-b border-sage-50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-sage-400" />
            <span className="font-serif text-xl text-sage-700">Blockora</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                pathname === item.href
                  ? 'bg-sage-100 text-sage-700'
                  : 'text-gray-500 hover:bg-sage-50 hover:text-sage-700'
              )}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-sage-50">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sage-300 to-lavender-300
                            flex items-center justify-center text-white text-sm font-serif">
              {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-gray-700 truncate">
                {user.displayName || 'User'}
              </p>
              <p className="text-xs text-gray-400 truncate">{user.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 md:ml-60 min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="max-w-3xl mx-auto px-6 py-10"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom nav — mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50
                      bg-white/85 backdrop-blur-xl border-t border-white/50
                      flex items-center justify-around px-2 py-2 safe-area-pb">
        {navItems.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(
              'flex flex-col items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium transition-all',
              pathname === item.href
                ? 'text-sage-700 bg-sage-50'
                : 'text-gray-400'
            )}
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
