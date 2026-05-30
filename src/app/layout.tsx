'use client';

import { useState } from 'react';
import './globals.css';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Dashboard', icon: '📊' },
  { href: '/projects', label: 'Projects', icon: '📋' },
  { href: '/analytics', label: 'Analytics', icon: '📈' },
  { href: '/staff', label: 'Staff', icon: '👷' },
  { href: '/equipment', label: 'Equipment', icon: '🔧' },
  { href: '/subcontractors', label: 'Subcontractors', icon: '🤝' },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      alert(data.message || data.error);
      router.refresh();
    } catch {
      alert('Failed to seed data');
    } finally {
      setSeeding(false);
    }
  };

  const nav = (
    <>
      <div className="p-4 sm:p-6 border-b border-surface-700">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🏗️</span>
          <div>
            <h1 className="text-lg font-bold leading-tight">ConstructPMS</h1>
            <p className="text-xs text-surface-400 hidden sm:block">Project Management</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 sm:p-4 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 sm:px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-primary-600 text-white'
                      : 'text-surface-300 hover:bg-surface-800 hover:text-white'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-3 sm:p-4 border-t border-surface-700">
        <button
          onClick={handleSeed}
          disabled={seeding}
          className="w-full px-4 py-2 text-sm font-medium text-surface-300 border border-surface-600 rounded-lg hover:bg-surface-800 hover:text-white transition-colors disabled:opacity-50"
        >
          {seeding ? '🌱 Seeding...' : '🌱 Seed Data'}
        </button>
      </div>
    </>
  );

  return (
    <html lang="en">
      <body className="flex h-screen overflow-hidden bg-surface-50">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-20 sm:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Mobile hamburger */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="fixed top-3 left-3 z-30 sm:hidden bg-surface-900 text-white p-2.5 rounded-lg shadow-lg"
        >
          {sidebarOpen ? '✕' : '☰'}
        </button>

        {/* Sidebar */}
        <aside
          className={`fixed sm:static inset-y-0 left-0 z-20 w-64 bg-surface-900 text-white flex flex-col flex-shrink-0 transition-transform duration-300 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'
          }`}
        >
          {nav}
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto pt-14 sm:pt-0">
          {children}
        </main>
      </body>
    </html>
  );
}
