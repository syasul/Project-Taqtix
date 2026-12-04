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
  CreditCard,
  Briefcase,
} from 'lucide-react';

interface MenuGroup {
  title: string;
  items: {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

export default function SidebarNav({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();

  const menuGroups: MenuGroup[] = [
    {
      title: 'Ringkasan',
      items: [{ label: 'Dashboard', href: '/', icon: LayoutDashboard }],
    },
    {
      title: 'Operasional',
      items: [
        { label: 'Approval & Event', href: '/events', icon: Calendar },
        { label: 'Order & Transaksi', href: '/orders', icon: FileSearch },
        { label: 'Organizer (EO)', href: '/organizers', icon: Users },
        { label: 'Partner & Afiliasi', href: '/partners', icon: HeartHandshake },
      ],
    },
    {
      title: 'Finansial',
      items: [
        { label: 'Settlement & Payout', href: '/settlements', icon: DollarSign },
        { label: 'Billing Control', href: '/billing', icon: CreditCard },
      ],
    },
    {
      title: 'Growth & Konten',
      items: [
        { label: 'Kelola Promo', href: '/promos', icon: TicketPercent },
        { label: 'Kelola Banner', href: '/banners', icon: ImageIcon },
        { label: 'Leads Pipeline', href: '/leads', icon: Briefcase },
      ],
    },
    {
      title: 'Sistem',
      items: [
        { label: 'Audit Log', href: '/audit-log', icon: History },
        { label: 'Pengaturan Sistem', href: '/settings', icon: Settings },
      ],
    },
  ];

  return (
    <nav className="p-3 space-y-5">
      {menuGroups.map((group) => (
        <div key={group.title} className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            {group.title}
          </p>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={onItemClick}
                  className={`relative flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all text-[13px] group ${
                    isActive
                      ? 'bg-[#08B4B5]/12 text-[#0f766e] font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-[#08B4B5]" />
                  )}
                  <item.icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive
                        ? 'text-[#08B4B5]'
                        : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
