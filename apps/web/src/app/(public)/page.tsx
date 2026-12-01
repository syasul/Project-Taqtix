'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import {
  Search,
  ArrowRight,
  Ticket,
  ShieldCheck,
  QrCode,
  CreditCard,
  BarChart3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Calendar,
  MapPin,
  LayoutGrid,
  Music,
  Mic2,
  Trophy,
  Palette,
  Users,
  Heart,
  Store,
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

interface BannerItem {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl?: string | null;
}

const categoryItems = [
  { id: 'Semua Event', label: 'Semua', icon: LayoutGrid },
  { id: 'Konser & Festival Musik', label: 'Konser & Musik', icon: Music },
  { id: 'Workshop, Seminar & Konferensi', label: 'Seminar & Kelas', icon: Mic2 },
  { id: 'Sport', label: 'Olahraga', icon: Trophy },
  { id: 'Pertunjukan Seni & Budaya', label: 'Seni & Budaya', icon: Palette },
  { id: 'Event Komunitas & Gathering', label: 'Komunitas', icon: Users },
  { id: 'Event Religi & Sosial', label: 'Religi & Kajian', icon: Heart },
  { id: 'Pameran', label: 'Pameran & Expo', icon: Store },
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
    a: 'Klik tombol "Buat Event" di bagian atas untuk mendaftar di portal partner.taqtix.id. Anda dapat mengatur kategori tiket, denah kursi, kode voucher, hingga pantauan check-in gerbang.',
  },
];

function DiscoveryContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams?.get('category');

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(categoryParam || 'Semua Event');
  const [selectedCity, setSelectedCity] = useState('Semua Kota');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [bannerIdx, setBannerIdx] = useState(0);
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

  const { data: bannersResponse } = useQuery({
    queryKey: ['public-banners'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/banners');
        return res.data;
      } catch {
        return { data: [] };
      }
    },
  });

  const events: Event[] = eventsResponse?.data || [];
  const banners: BannerItem[] = Array.isArray(bannersResponse?.data) ? bannersResponse.data : [];

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setBannerIdx((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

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

  const spotlightEvent = events[0] || null;
  const activeBanner = banners[bannerIdx] || null;

  return (
    <div className="pb-24 bg-[#F8FAFC]">
      {/* =================================================================== */}
      {/* 1. HIGH-CONTRAST EDITORIAL HERO (DARK OBSIDIAN + SPOTLIGHT)         */}
      {/* =================================================================== */}
      <section className="relative bg-[#0B1221] text-white overflow-hidden">
        {/* Subtle Architectural Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div
          className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full pointer-events-none opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #08B4B5 0%, transparent 70%)' }}
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-14 sm:pb-16">
          {recentOrder && (
            <div className="mb-6">
              <Link
                href="/tickets"
                className="inline-flex items-center gap-2 text-xs font-medium text-teal-200 bg-white/10 hover:bg-white/15 border border-white/15 px-3.5 py-2 rounded-xl transition-colors"
              >
                <Ticket className="w-3.5 h-3.5 text-[#2dd4bf]" />
                <span>Anda memiliki transaksi tiket aktif di perangkat ini.</span>
                <span className="font-semibold text-white inline-flex items-center gap-0.5 underline underline-offset-2">
                  Lihat Tiket <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </div>
          )}

          {/* If Admin Banners exist -> Widescreen Carousel + Search */}
          {banners.length > 0 && activeBanner ? (
            <div className="space-y-6">
              <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-slate-900 aspect-[21/8] sm:aspect-[24/8] shadow-2xl">
                {activeBanner.linkUrl ? (
                  <a href={activeBanner.linkUrl} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
                    <img
                      src={activeBanner.imageUrl}
                      alt={activeBanner.title}
                      className="w-full h-full object-cover"
                    />
                  </a>
                ) : (
                  <img
                    src={activeBanner.imageUrl}
                    alt={activeBanner.title}
                    className="w-full h-full object-cover"
                  />
                )}

                {banners.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setBannerIdx((prev) => (prev - 1 + banners.length) % banners.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white flex items-center justify-center border border-white/15 cursor-pointer transition"
                      aria-label="Banner sebelumnya"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setBannerIdx((prev) => (prev + 1) % banners.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/85 text-white flex items-center justify-center border border-white/15 cursor-pointer transition"
                      aria-label="Banner berikutnya"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {banners.map((b, i) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setBannerIdx(i)}
                          className={cn(
                            'h-1.5 rounded-full transition-all cursor-pointer',
                            i === bannerIdx ? 'w-6 bg-[#08B4B5]' : 'w-1.5 bg-white/40 hover:bg-white/70'
                          )}
                          aria-label={`Slide ${i + 1}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Search Bar under Banner */}
              <div className="flex flex-col sm:flex-row gap-2.5 max-w-3xl mx-auto">
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama konser, seminar, kajian, atau kota..."
                    className="w-full h-12 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#08B4B5] shadow-lg"
                  />
                </div>
                <Link
                  href={search.trim() ? `/events?q=${encodeURIComponent(search.trim())}` : '/events'}
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#08B4B5] hover:bg-[#079b9c] text-white text-sm font-semibold transition-colors shrink-0 shadow-lg"
                >
                  <span>Jelajahi</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            /* Split Hero: Headline + Search on Left, Spotlight Event Card on Right */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-3">
                  <p className="text-xs font-semibold tracking-widest uppercase text-[#2dd4bf]">
                    TAQtix Ticket Marketplace
                  </p>
                  <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12] text-white">
                    Temukan acara terbaik, pesan tiket resmi dalam hitungan detik.
                  </h1>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                    Konser musik, kajian akbar, festival budaya, hingga seminar nasional. Pembayaran instan via QRIS &amp; VA dengan e-ticket QR terverifikasi.
                  </p>
                </div>

                {/* Integrated Search Dock */}
                <div className="flex flex-col sm:flex-row gap-2.5 max-w-xl pt-1">
                  <div className="relative flex-1">
                    <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Cari nama acara, artis, atau kota..."
                      className="w-full h-12 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#08B4B5] shadow-md"
                    />
                  </div>
                  <Link
                    href={search.trim() ? `/events?q=${encodeURIComponent(search.trim())}` : '/events'}
                    className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#08B4B5] hover:bg-[#079b9c] text-white text-sm font-semibold transition-colors shrink-0 shadow-md"
                  >
                    <span>Cari Event</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Right Column: Spotlight Event Showcase */}
              <div className="lg:col-span-5">
                {spotlightEvent ? (
                  <Link
                    href={`/event/${spotlightEvent.slug}`}
                    className="group block rounded-2xl overflow-hidden bg-slate-900/90 border border-white/15 shadow-2xl hover:border-[#08B4B5]/60 transition-all"
                  >
                    <div className="relative aspect-[16/9] bg-slate-800 overflow-hidden">
                      <img
                        src={spotlightEvent.bannerUrl || '/default-banner.svg'}
                        alt={spotlightEvent.title}
                        onError={(e) => {
                          if (!e.currentTarget.src.endsWith('/default-banner.svg')) {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/default-banner.svg';
                          }
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                      <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#08B4B5] text-white">
                        Pilihan Utama
                      </span>
                    </div>
                    <div className="p-5 space-y-3">
                      <h2 className="font-bold text-lg text-white group-hover:text-[#2dd4bf] transition-colors line-clamp-1">
                        {spotlightEvent.title}
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#2dd4bf]" />
                          {spotlightEvent.isDateTba
                            ? 'TBA'
                            : format(new Date(spotlightEvent.startDate), 'd MMM yyyy', { locale: localeId })}
                        </span>
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-[#2dd4bf] shrink-0" />
                          <span className="truncate max-w-[200px]">{spotlightEvent.location}</span>
                        </span>
                      </div>
                      <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Tiket mulai dari</span>
                          <span className="text-base font-extrabold text-white tabular-nums">
                            {spotlightEvent.ticketCategories?.[0]?.price !== undefined
                              ? spotlightEvent.ticketCategories[0].price === 0
                                ? 'Gratis'
                                : `Rp ${spotlightEvent.ticketCategories[0].price.toLocaleString('id-ID')}`
                              : 'Lihat Harga'}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-slate-900 text-xs font-bold group-hover:bg-[#08B4B5] group-hover:text-white transition-colors">
                          Pesan Tiket
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ) : (
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center space-y-2">
                    <Ticket className="w-8 h-8 text-[#2dd4bf] mx-auto" />
                    <p className="text-sm font-semibold text-white">Event Terbaru Segera Hadir</p>
                    <p className="text-xs text-slate-400">
                      Jelajahi berbagai kategori acara seru di seluruh Indonesia.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. ICONIC CATEGORY NAVIGATION STRIP                                 */}
      {/* =================================================================== */}
      <div className="bg-white border-b border-slate-200/90 sticky top-16 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1 overflow-x-auto py-3 scrollbar-none">
            {categoryItems.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0',
                    isActive
                      ? 'bg-[#08B4B5]/10 text-[#0f766e] ring-1 ring-[#08B4B5]/30'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  )}
                >
                  <Icon className={cn('w-3.5 h-3.5', isActive ? 'text-[#08B4B5]' : 'text-slate-400')} />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. KATALOG ACARA & FILTER KOTA                                      */}
      {/* =================================================================== */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Acara Tersedia
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Menampilkan <strong className="text-slate-800">{filteredEvents.length}</strong> acara resmi siap dipesan.
            </p>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
            {cities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer',
                  selectedCity === city
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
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
              <div key={i} className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <Skeleton className="w-full aspect-[16/9]" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3.5 w-1/2" />
                  <Skeleton className="h-3.5 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl py-16 px-6 text-center space-y-3 shadow-2xs">
            <p className="text-sm font-bold text-slate-900">
              Tidak ada event yang sesuai dengan filter Anda.
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Coba ubah kata kunci pencarian, kategori, atau pilih &ldquo;Semua Kota&rdquo;.
            </p>
            {(search || selectedCategory !== 'Semua Event' || selectedCity !== 'Semua Kota') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('Semua Event');
                  setSelectedCity('Semua Kota');
                }}
                className="mt-2 inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer"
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
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#08B4B5] hover:text-[#079b9c] transition-colors"
          >
            <span>Lihat semua katalog acara</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 4. KENAPA TAQTIX + ENTERPRISE EO BANNER                             */}
      {/* =================================================================== */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: CreditCard,
              title: 'Pembayaran Instan',
              desc: 'QRIS & Virtual Account terverifikasi otomatis tanpa konfirmasi manual.',
            },
            {
              icon: ShieldCheck,
              title: 'E-Ticket Terenkripsi',
              desc: 'QR Code bertanda tangan digital untuk mencegah pemalsuan dan duplikasi.',
            },
            {
              icon: QrCode,
              title: 'Check-In Cepat',
              desc: 'Pemindaian gerbang kurang dari 1 detik untuk kelancaran antrean venue.',
            },
            {
              icon: BarChart3,
              title: 'Laporan Real-Time',
              desc: 'Pantauan penjualan tiket, denah kursi, dan rekonsiliasi langsung untuk EO.',
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#08B4B5] flex items-center justify-center">
                <item.icon className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* High-Contrast Dark EO Banner */}
        <div className="relative rounded-2xl bg-[#0B1221] text-white p-7 sm:p-10 overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-lg">
          <div
            className="absolute right-0 top-0 w-72 h-72 rounded-full opacity-25 blur-3xl pointer-events-none"
            style={{ background: 'radial-gradient(circle, #08B4B5 0%, transparent 70%)' }}
          />
          <div className="relative space-y-2 max-w-xl">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              Selenggarakan konser, seminar, atau festival bersama TAQtix.
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Kelola kategori tiket, denah nomor kursi, voucher promo, program afiliasi, hingga validasi gerbang dari satu dashboard partner terintegrasi.
            </p>
          </div>
          <div className="relative flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={process.env.NEXT_PUBLIC_EO_URL || 'https://partner.taqtix.id/register'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#08B4B5] hover:bg-[#079b9c] text-white text-sm font-semibold transition-colors shadow-md"
            >
              <span>Daftar sebagai Organizer</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 5. FAQ                                                              */}
      {/* =================================================================== */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Informasi dasar mengenai pemesanan tiket dan penyelenggaraan acara di TAQtix.
          </p>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 bg-white rounded-2xl overflow-hidden shadow-2xs">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-slate-900">{faq.q}</span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200',
                      isOpen && 'rotate-180 text-[#08B4B5]'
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
          <Skeleton className="h-64 w-full rounded-2xl" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
            <Skeleton className="h-72 rounded-2xl" />
            <Skeleton className="h-72 rounded-2xl" />
            <Skeleton className="h-72 rounded-2xl" />
          </div>
        </div>
      }
    >
      <DiscoveryContent />
    </Suspense>
  );
}
