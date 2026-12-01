'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { LogOut, LayoutDashboard, Menu, Building2, ShieldCheck, Ticket } from 'lucide-react';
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

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navItems = [
    { href: '/', label: 'Jelajahi' },
    { href: '/events', label: 'Semua Event' },
    { href: '/tickets', label: 'Tiket Saya' },
    { href: '/about', label: 'Tentang' },
    { href: '/contact', label: 'Kontak' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="mx-auto max-w-6xl flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Logo + Nav */}
        <div className="flex items-center gap-8">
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

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-sm transition-colors',
                    isActive
                      ? 'text-slate-900 font-semibold bg-slate-100/80'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Actions */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href={process.env.NEXT_PUBLIC_EO_URL || 'https://partner.taqtix.id'}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Buat Event
          </a>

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
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors"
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
              <div className="flex flex-col space-y-6 mt-4">
                <Link href="/" className="flex items-center">
                  <Image
                    src="/logo.png"
                    alt="TAQtix"
                    width={104}
                    height={28}
                    className="h-6 w-auto object-contain"
                  />
                </Link>

                <nav className="flex flex-col space-y-1">
                  {navItems.map((item) => {
                    const isActive =
                      item.href === '/'
                        ? pathname === '/'
                        : pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          'px-3 py-2.5 rounded-lg text-sm transition-colors',
                          isActive
                            ? 'bg-slate-100 text-slate-900 font-semibold'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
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
                    className="px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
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
                      className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800"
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
