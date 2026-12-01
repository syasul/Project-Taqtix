'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Calendar,
  FileSearch,
  DollarSign,
  History,
  HeartHandshake,
  TicketPercent,
  Image as ImageIcon,
  Settings,
} from 'lucide-react';

export default function SidebarNav({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();

  const menuItems = [
    { label: 'Dashboard', href: '/', icon: LayoutDashboard },
    { label: 'Organizer', href: '/organizers', icon: Users },
    { label: 'Approval & Event', href: '/events', icon: Calendar },
    { label: 'Partner & Afiliasi', href: '/partners', icon: HeartHandshake },
    { label: 'Kelola Promo', href: '/promos', icon: TicketPercent },
    { label: 'Kelola Banner', href: '/banners', icon: ImageIcon },
    { label: 'Order', href: '/orders', icon: FileSearch },
    { label: 'Settlement & Payout', href: '/settlements', icon: DollarSign },
    { label: 'Billing Control', href: '/billing', icon: DollarSign },
    { label: 'Leads Pipeline', href: '/leads', icon: Users },
    { label: 'Audit Log', href: '/audit-log', icon: History },
    { label: 'Pengaturan Sistem', href: '/settings', icon: Settings },
  ];

  return (
    <nav className="p-3 space-y-0.5">
      {menuItems.map((item) => {
        const isActive =
          item.href === '/'
            ? pathname === '/'
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.label}
            href={item.href}
            onClick={onItemClick}
            className={`relative flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all text-[13px] group ${
              isActive
                ? 'bg-[#08B4B5]/12 text-[#0f766e] font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
            }`}
          >
            {isActive && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-[#08B4B5]" />
            )}
            <item.icon
              className={`w-4 h-4 transition-colors ${
                isActive
                  ? 'text-[#08B4B5]'
                  : 'text-slate-400 group-hover:text-slate-600'
              }`}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
