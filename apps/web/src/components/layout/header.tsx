'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import {
  LogOut,
  LayoutDashboard,
  Menu,
  Building2,
  ShieldCheck,
  Ticket,
  Search,
} from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname() || '';
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      router.push(`/events?q=${encodeURIComponent(q)}`);
    } else {
      router.push('/events');
    }
  };

  const navItems = [
    { href: '/events', label: 'Jelajah' },
    { href: '/tickets', label: 'Tiket Saya' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200/80">
      <div className="mx-auto max-w-6xl flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Logo */}
        <Link href="/" className="flex items-center shrink-0">
          <Image
            src="/logo.png"
            alt="TAQtix"
            width={112}
            height={30}
            className="h-7 w-auto object-contain"
            priority
          />
        </Link>

        {/* Center: Marketplace Search Input (Desktop) */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex flex-1 max-w-md relative"
        >
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari event, konser, atau kota..."
            className="w-full h-10 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-100/80 hover:bg-slate-100 focus:bg-white border border-transparent focus:border-slate-300 rounded-xl focus:outline-none transition-all"
          />
        </form>

        {/* Right: Clean Links & Auth */}
        <div className="hidden md:flex items-center gap-1.5 shrink-0">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'px-3 py-2 rounded-lg text-sm transition-colors',
                  isActive
                    ? 'text-[#08B4B5] font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                )}
              >
                {item.label}
              </Link>
            );
          })}

          <a
            href={process.env.NEXT_PUBLIC_EO_URL || 'https://partner.taqtix.id'}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            Buat Event
          </a>

          <div className="h-5 w-px bg-slate-200 mx-1.5" />

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  buttonVariants({ variant: 'ghost' }),
                  'relative h-9 w-9 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 p-0 cursor-pointer'
                )}
              >
                <span className="text-xs font-semibold text-slate-700 uppercase">
                  {user.email[0]}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-56 bg-white text-slate-800 rounded-xl shadow-lg p-1.5 border border-slate-200"
                align="end"
              >
                <div className="px-2.5 py-2 border-b border-slate-100 mb-1">
                  <p className="text-xs font-semibold text-slate-900 truncate">{user.email}</p>
                  <p className="text-[11px] text-slate-500 capitalize mt-0.5">{user.role}</p>
                </div>
                <DropdownMenuItem
                  onClick={() => router.push('/dashboard')}
                  className="hover:bg-slate-50 cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 flex items-center"
                >
                  <LayoutDashboard className="mr-2 h-4 w-4 text-slate-400" />
                  <span>Dashboard Tiket Saya</span>
                </DropdownMenuItem>
                {user.role === 'organizer' && (
                  <DropdownMenuItem
                    onClick={() =>
                      window.open(
                        process.env.NEXT_PUBLIC_EO_URL || 'https://partner.taqtix.id/dashboard',
                        '_blank'
                      )
                    }
                    className="hover:bg-slate-50 cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 flex items-center"
                  >
                    <Building2 className="mr-2 h-4 w-4 text-[#08B4B5]" />
                    <span>Portal Organizer</span>
                  </DropdownMenuItem>
                )}
                {user.role === 'admin' && (
                  <DropdownMenuItem
                    onClick={() =>
                      window.open(
                        process.env.NEXT_PUBLIC_ADMIN_URL || 'https://core.taqtix.id',
                        '_blank'
                      )
                    }
                    className="hover:bg-slate-50 cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 flex items-center"
                  >
                    <ShieldCheck className="mr-2 h-4 w-4 text-slate-500" />
                    <span>Portal Admin</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="hover:bg-rose-50 text-rose-600 cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium flex items-center mt-0.5"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Keluar</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#08B4B5] hover:bg-[#079b9c] transition-colors"
            >
              Masuk
            </Link>
          )}
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden flex items-center gap-2">
          <Link
            href="/tickets"
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Tiket Saya"
          >
            <Ticket className="h-5 w-5" />
          </Link>
          <Sheet>
            <SheetTrigger
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'icon' }),
                'h-9 w-9 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer'
              )}
              aria-label="Buka Menu"
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] bg-white border-l border-slate-200 p-6">
              <div className="flex flex-col space-y-5 mt-4">
                <Link href="/" className="flex items-center">
                  <Image
                    src="/logo.png"
                    alt="TAQtix"
                    width={104}
                    height={28}
                    className="h-6 w-auto object-contain"
                  />
                </Link>

                <form onSubmit={handleSearchSubmit} className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari event..."
                    className="w-full h-10 pl-9 pr-3 text-sm bg-slate-100 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#08B4B5]/30"
                  />
                </form>

                <nav className="flex flex-col space-y-1">
                  <Link
                    href="/"
                    className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Beranda
                  </Link>
                  <Link
                    href="/events"
                    className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Jelajah Event
                  </Link>
                  <Link
                    href="/tickets"
                    className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Tiket Saya
                  </Link>
                  <a
                    href={process.env.NEXT_PUBLIC_EO_URL || 'https://partner.taqtix.id'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Buat Event (EO)
                  </a>
                </nav>

                <div className="pt-4 border-t border-slate-100">
                  {user ? (
                    <div className="space-y-2">
                      <p className="text-xs text-slate-500 px-3 truncate">{user.email}</p>
                      <button
                        onClick={() => router.push('/dashboard')}
                        className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Dashboard Tiket
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50"
                      >
                        Keluar
                      </button>
                    </div>
                  ) : (
                    <Link
                      href="/login"
                      className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#08B4B5] hover:bg-[#079b9c]"
                    >
                      Masuk
                    </Link>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
