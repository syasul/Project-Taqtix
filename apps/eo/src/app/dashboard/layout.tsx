'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import Sidebar from '@/components/layout/sidebar';
import { Loader2, ShieldAlert, Menu, LogOut, PlusCircle, Calendar } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() || '';
  const { user, accessToken, logout } = useAuth();
  const [isClient, setIsClient] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const pageTitles: Record<string, string> = {
        '/dashboard': 'Ringkasan Eksekutif — TAQtix Partner',
        '/dashboard/events': 'Daftar Event — TAQtix Partner',
        '/dashboard/events/new': 'Buat Event Baru — TAQtix Partner',
        '/dashboard/settings/team': 'Staff (Team Access) — TAQtix Partner',
        '/dashboard/vouchers': 'Voucher & Promo — TAQtix Partner',
        '/dashboard/cash': 'Kas Organisasi — TAQtix Partner',
        '/dashboard/recap': 'Rekap Data — TAQtix Partner',
        '/dashboard/settings/password': 'Ubah Password — TAQtix Partner',
        '/dashboard/settings/tokens': 'Token Generator — TAQtix Partner',
        '/dashboard/guide': 'Panduan Penggunaan — TAQtix Partner',
        '/dashboard/settings/organization': 'Profil Organizer — TAQtix Partner',
        '/dashboard/settings/payment': 'Rekening Settlement — TAQtix Partner',
        '/dashboard/settings/integrations': 'Integrasi Pixel — TAQtix Partner',
      };

      if (pageTitles[pathname]) {
        document.title = pageTitles[pathname];
      } else if (pathname.startsWith('/dashboard/events/')) {
        document.title = 'Event Workspace — TAQtix Partner';
      } else {
        document.title = 'TAQtix Event Partner Portal';
      }
    }
  }, [pathname]);

  useEffect(() => {
    if (isClient && !accessToken) {
      router.push('/login');
    }
  }, [isClient, accessToken, router]);

  if (!isClient) {
    return (
      <div className="h-screen w-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-[#08B4B5] animate-spin" />
      </div>
    );
  }

  // Jika token ada tapi profile belum di-decode atau bukan organizer
  if (user && user.role !== 'organizer' && user.role !== 'organizer_member') {
    const isAdmin = user.role === 'admin';
    return (
      <div className="h-screen w-screen bg-slate-50 flex flex-col items-center justify-center space-y-4 p-4 text-center">
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl">
          <ShieldAlert className="h-10 w-10 text-rose-500 mx-auto" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          {isAdmin ? 'Akun Superadmin Terdeteksi' : 'Akses Ditolak'}
        </h2>
        <p className="text-slate-500 text-xs max-w-sm">
          {isAdmin
            ? 'Akun Anda adalah Main Admin TAQtix. Dashboard ini khusus untuk Event Organizer (partner.taqtix.id). Silakan masuk ke Portal Superadmin.'
            : 'Halaman ini hanya dapat diakses oleh akun Event Organizer terdaftar.'}
        </p>
        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          {isAdmin && (
            <a
              href="https://core.taqtix.id"
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow-xs text-center"
            >
              Buka Portal Main Admin (core.taqtix.id) &rarr;
            </a>
          )}
          <button
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="px-5 py-2.5 bg-[#08B4B5] hover:bg-[#079b9c] text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            Logout & Login Akun EO
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Desktop Sidebar (visible on md screens and up) */}
      <aside className="w-64 bg-white border-r border-slate-200 shrink-0 hidden md:flex flex-col justify-between sticky top-0 h-screen overflow-y-auto">
        <Sidebar className="w-full h-full border-r-0" />
      </aside>

      {/* Mobile Sidebar Overlay Drawer (visible on mobile only when open) */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity duration-200"
            onClick={() => setIsSidebarOpen(false)}
          />
          {/* Drawer Body */}
          <aside className="relative w-72 max-w-[85vw] bg-white border-r border-slate-200 flex flex-col justify-between h-full shadow-2xl z-50 animate-in slide-in-from-left duration-200 overflow-y-auto">
            <Sidebar className="w-full h-full border-r-0" onItemClick={() => setIsSidebarOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header (Matching Admin & Affiliates Platform Header) */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Hamburger Toggle Button */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 md:hidden cursor-pointer transition border border-slate-200/80 shadow-2xs"
              aria-label="Buka Menu Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Mobile Branding */}
            <div className="flex items-center gap-2 md:hidden">
              <Image
                src="/logo.png"
                alt="TAQtix Logo"
                width={90}
                height={26}
                className="h-6 w-auto object-contain"
                priority
              />
              <span className="text-xs font-semibold text-slate-500">
                Partner
              </span>
            </div>

            {/* Desktop Environment Context */}
            <div className="hidden md:flex items-center gap-2.5 text-xs text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                LIVE
              </span>
              <span className="font-mono text-slate-700 font-semibold">partner.taqtix.id</span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-500 font-medium">Organizer Workspace</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard/events"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 transition"
            >
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>Semua Event</span>
            </Link>
            <Link
              href="/dashboard/events/new"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#08B4B5] hover:bg-[#079b9c] text-white text-xs font-bold transition shadow-2xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Buat Event</span>
            </Link>

            <div className="flex items-center gap-2 pl-2 border-l border-slate-200 text-xs font-semibold text-slate-600">
              <span className="hidden lg:inline text-slate-500 font-mono text-[11px] max-w-[180px] truncate">
                {user?.email}
              </span>
              <button
                onClick={() => {
                  logout();
                  router.push('/login');
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                title="Keluar / Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Page children */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto min-h-0 min-w-0 bg-slate-50">
          {children}
        </main>
      </div>
    </div>
  );
}
