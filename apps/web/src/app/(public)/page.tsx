'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  ArrowRight,
  Ticket,
  ShieldCheck,
  QrCode,
  CreditCard,
  BarChart3,
  ChevronDown,
  ArrowUpRight,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { EventCard } from '@/components/event/event-card';

interface Event {
  id: string;
  title: string;
  slug: string;
  description: string;
  bannerUrl: string;
  location: string;
  startDate: string;
  endDate: string;
  isDateTba?: boolean;
  organizer: {
    name: string;
    slug?: string;
    avatarUrl?: string;
  };
  ticketCategories?: {
    price: number;
  }[];
}

const categories = [
  'Semua Event',
  'Konser & Festival Musik',
  'Workshop, Seminar & Konferensi',
  'Sport',
  'Pertunjukan Seni & Budaya',
  'Event Komunitas & Gathering',
  'Event Religi & Sosial',
  'Pameran',
];

const cities = [
  'Semua Kota',
  'Jakarta',
  'Bandung',
  'Surabaya',
  'Yogyakarta',
  'Bali',
  'Medan',
  'Semarang',
];

const faqs = [
  {
    q: 'Bagaimana cara mendapatkan e-ticket setelah pembayaran?',
    a: 'Setelah pembayaran terkonfirmasi otomatis, e-ticket ber-QR Code unik langsung muncul di halaman sukses, tersimpan di menu Tiket Saya, dan dapat diunduh dalam format PDF beserta invoice resmi.',
  },
  {
    q: 'Apakah saya harus membuat akun untuk membeli tiket?',
    a: 'Tergantung pengaturan penyelenggara event. Banyak event di TAQtix mendukung pembelian langsung tanpa registrasi akun (Guest Checkout), cukup memasukkan nama, email, dan nomor WhatsApp aktif.',
  },
  {
    q: 'Metode pembayaran apa saja yang didukung?',
    a: 'TAQtix mendukung QRIS (seluruh e-wallet & mobile banking), Virtual Account bank utama, serta pembayaran kartu melalui payment gateway terverifikasi.',
  },
  {
    q: 'Bagaimana cara mendaftar sebagai Event Organizer (EO)?',
    a: 'Klik tombol "Buat Event" di pojok kanan atas untuk mendaftar di portal partner.taqtix.id. Anda dapat mengatur kategori tiket, denah kursi, kode voucher, hingga pantauan check-in gerbang.',
  },
];

function DiscoveryContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams?.get('category');

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(categoryParam || 'Semua Event');
  const [selectedCity, setSelectedCity] = useState('Semua Kota');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [recentOrder, setRecentOrder] = useState<{ orderId: string; timestamp: number } | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('taqtix_recent_order');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Date.now() - parsed.timestamp < 3 * 24 * 60 * 60 * 1000) {
          setRecentOrder(parsed);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  const { data: eventsResponse, isLoading } = useQuery({
    queryKey: ['public-events'],
    queryFn: async () => {
      const res = await apiClient.get('/events');
      return res.data;
    },
  });

  const events: Event[] = eventsResponse?.data || [];

  const filteredEvents = events.filter((e) => {
    const q = search.trim().toLowerCase();
    const title = (e.title || '').toLowerCase();
    const location = (e.location || '').toLowerCase();
    const description = (e.description || '').toLowerCase();

    if (q && !title.includes(q) && !location.includes(q) && !description.includes(q)) {
      return false;
    }

    if (selectedCity !== 'Semua Kota' && !location.includes(selectedCity.toLowerCase())) {
      return false;
    }

    if (selectedCategory === 'Semua Event' || selectedCategory === 'Semua') return true;
    if (selectedCategory === 'Konser & Festival Musik' || selectedCategory === 'Konser') {
      return /concert|konser|musik|music|festival|fest/.test(title);
    }
    if (selectedCategory === 'Workshop, Seminar & Konferensi' || selectedCategory === 'Workshop') {
      return /workshop|seminar|konferensi|kelas|pelatihan/.test(title);
    }
    if (selectedCategory === 'Sport') {
      return /sport|lari|marathon|olahraga/.test(title);
    }
    if (selectedCategory === 'Pertunjukan Seni & Budaya' || selectedCategory === 'Art & Culture') {
      return /art|culture|budaya|seni|teater|tari/.test(title);
    }
    if (selectedCategory === 'Event Komunitas & Gathering') {
      return /komunitas|gathering|meetup|community/.test(title);
    }
    if (selectedCategory === 'Event Religi & Sosial' || selectedCategory === 'Kajian') {
      return /religi|kajian|sosial|amal|sholawat/.test(title);
    }
    if (selectedCategory === 'Pameran' || selectedCategory === 'Bazaar & Culinary') {
      return /pameran|expo|bazaar|culinary|exhibition/.test(title);
    }
    return true;
  });

  return (
    <div className="pb-24">
      {/* =================================================================== */}
      {/* 1. HERO & SEARCH SECTION (CLEAN SAAS)                               */}
      {/* =================================================================== */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 sm:pt-16 sm:pb-14">
          {recentOrder && (
            <div className="mb-6">
              <Link
                href="/tickets"
                className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3.5 py-2 rounded-lg transition-colors"
              >
                <Ticket className="w-3.5 h-3.5 text-[#08B4B5]" />
                <span>Anda memiliki transaksi tiket aktif di perangkat ini.</span>
                <span className="font-semibold text-[#08B4B5] inline-flex items-center gap-0.5">
                  Lihat Tiket <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </div>
          )}

          <div className="max-w-3xl space-y-4">
            <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-[1.15]">
              Temukan acara pilihan dan beli tiket resmi tanpa hambatan.
            </h1>
            <p className="text-sm sm:text-base text-slate-500 leading-relaxed max-w-2xl">
              Konser, festival, kajian, seminar, hingga olahraga di berbagai kota Indonesia. Pembayaran instan, e-ticket QR terverifikasi, dan invoice resmi.
            </p>
          </div>

          {/* Search & Category Bar */}
          <div className="mt-8 space-y-4">
            <div className="flex flex-col sm:flex-row gap-2.5 max-w-2xl">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama acara, artis, atau lokasi..."
                  className="w-full h-11 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#08B4B5] focus:ring-2 focus:ring-[#08B4B5]/15 transition-all"
                />
              </div>
              <Link
                href={search.trim() ? `/events?q=${encodeURIComponent(search.trim())}` : '/events'}
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#08B4B5] hover:bg-[#079b9c] text-white text-sm font-semibold transition-colors shrink-0"
              >
                <span>Cari Event</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Subtle Category Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer',
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. KATALOG EVENT (PRIMARY FOCUS)                                    */}
      {/* =================================================================== */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Acara Tersedia
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Menampilkan {filteredEvents.length} acara aktif yang dapat dipesan langsung.
            </p>
          </div>

          {/* City Filter Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
            {cities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                className={cn(
                  'px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer',
                  selectedCity === city
                    ? 'bg-[#08B4B5]/10 text-[#0f766e] font-semibold'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/80'
                )}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <Skeleton className="w-full aspect-[16/9]" />
                <div className="p-4 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3.5 w-1/2" />
                  <Skeleton className="h-3.5 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl py-16 px-6 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-900">
              Tidak ada event yang sesuai dengan filter Anda.
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Coba ubah kata kunci pencarian, kategori, atau pilih &ldquo;Semua Kota&rdquo; untuk melihat seluruh acara.
            </p>
            {(search || selectedCategory !== 'Semua Event' || selectedCity !== 'Semua Kota') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('Semua Event');
                  setSelectedCity('Semua Kota');
                }}
                className="mt-2 inline-flex items-center px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((evt) => {
              const minPrice = evt.ticketCategories?.[0]?.price;
              return (
                <EventCard
                  key={evt.id}
                  id={evt.id}
                  slug={evt.slug}
                  title={evt.title}
                  description={evt.description}
                  bannerUrl={evt.bannerUrl}
                  location={evt.location}
                  startDate={evt.startDate}
                  endDate={evt.endDate}
                  isDateTba={evt.isDateTba}
                  organizer={evt.organizer}
                  minPrice={minPrice}
                />
              );
            })}
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-[#08B4B5] transition-colors"
          >
            <span>Lihat semua katalog acara</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. INFRASTRUKTUR & KEANDALAN (CLEAN 4-COLUMN GRID)                  */}
      {/* =================================================================== */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Dirancang untuk pengalaman beli tiket yang tenang dan pasti.
            </h2>
            <p className="text-sm text-slate-500">
              Setiap transaksi dan validasi pintu masuk berjalan di atas infrastruktur yang terukur.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
            <div className="space-y-2">
              <CreditCard className="w-5 h-5 text-[#08B4B5]" />
              <h3 className="text-sm font-semibold text-slate-900">Pembayaran Instan</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Dukungan QRIS dan Virtual Account dengan verifikasi otomatis tanpa perlu kirim bukti transfer manual.
              </p>
            </div>
            <div className="space-y-2">
              <ShieldCheck className="w-5 h-5 text-[#08B4B5]" />
              <h3 className="text-sm font-semibold text-slate-900">QR Code Terenkripsi</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Setiap e-ticket dilindungi tanda tangan digital kriptografi untuk mencegah pemalsuan dan tiket ganda.
              </p>
            </div>
            <div className="space-y-2">
              <QrCode className="w-5 h-5 text-[#08B4B5]" />
              <h3 className="text-sm font-semibold text-slate-900">Check-In Gerbang Cepat</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Validasi tiket kurang dari 1 detik di pintu masuk untuk mengurangi antrean panjang di venue.
              </p>
            </div>
            <div className="space-y-2">
              <BarChart3 className="w-5 h-5 text-[#08B4B5]" />
              <h3 className="text-sm font-semibold text-slate-900">Transparan untuk EO</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Penyelenggara mendapatkan laporan penjualan, analitik audiens, dan rekonsiliasi dana secara real-time.
              </p>
            </div>
          </div>

          {/* Organizer CTA Row */}
          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Menyelenggarakan konser, seminar, atau festival?
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Kelola tiket, denah kursi, voucher, dan tim gerbang dari satu workspace partner.
              </p>
            </div>
            <a
              href={process.env.NEXT_PUBLIC_EO_URL || 'https://partner.taqtix.id/register'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors shrink-0"
            >
              <span>Mulai sebagai Organizer</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 4. FAQ MINIMALIS                                                    */}
      {/* =================================================================== */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Informasi dasar mengenai pemesanan tiket dan penyelenggaraan acara di TAQtix.
          </p>
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200 bg-white rounded-xl overflow-hidden border-x">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-slate-900">{faq.q}</span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200',
                      isOpen && 'rotate-180 text-slate-700'
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-12 w-full max-w-xl" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6">
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-72 rounded-xl" />
          </div>
        </div>
      }
    >
      <DiscoveryContent />
    </Suspense>
  );
}
