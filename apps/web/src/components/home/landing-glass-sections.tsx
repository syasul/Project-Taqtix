'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { format, formatDistanceToNow } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Calendar,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Users,
  Search,
  Ticket,
  Check,
  HeartHandshake,
  TrendingUp,
  Megaphone,
  Building2,
  Compass,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface HighlightEvent {
  id: string;
  title: string;
  slug: string;
  description?: string;
  bannerUrl: string;
  location: string;
  startDate: string;
  endDate: string;
  isDateTba?: boolean;
  organizer?: {
    name: string;
    slug?: string;
    avatarUrl?: string;
  };
  ticketCategories?: {
    price: number;
  }[];
}

export interface HighlightOrganizer {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  bio?: string | null;
  eventCount: number;
  followerCount: number;
}

export interface HighlightPost {
  id: string;
  title: string;
  content: string;
  imageUrl?: string | null;
  createdAt: string;
  organizer?: {
    name: string;
    slug: string;
    logoUrl?: string | null;
  } | null;
  event?: {
    title: string;
    slug: string;
  } | null;
}

/* ========================================================================= */
/* 2. EVENT TERDEKAT DENGAN COUNTDOWN TIMER REAL-TIME                        */
/* ========================================================================= */
export function CountdownSpotlightSection({ events }: { events: HighlightEvent[] }) {
  const upcoming = events.find((e) => !e.isDateTba && new Date(e.startDate).getTime() > Date.now()) || events[0];

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!upcoming || upcoming.isDateTba) return;
    const target = new Date(upcoming.startDate).getTime();

    const update = () => {
      const diff = Math.max(0, target - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [upcoming]);

  if (!upcoming) return null;

  const minPrice = upcoming.ticketCategories?.[0]?.price;

  return (
    <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="liquid-glass-featured rounded-3xl p-5 sm:p-8 relative overflow-hidden">
        <div className="absolute -right-20 -bottom-20 w-72 h-72 rounded-full bg-[#08ADAE]/15 blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center relative z-10">
          {/* Poster */}
          <Link
            href={`/event/${upcoming.slug}`}
            className="lg:col-span-5 block rounded-2xl overflow-hidden aspect-[16/10] bg-slate-900 shadow-lg group border border-white/80"
          >
            <img
              src={upcoming.bannerUrl || '/default-banner.svg'}
              alt={upcoming.title}
              onError={(e) => {
                if (!e.currentTarget.src.endsWith('/default-banner.svg')) {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/default-banner.svg';
                }
              }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </Link>

          {/* Details + Live Countdown */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="liquid-glass-teal px-3 py-1 rounded-full text-[11px] font-bold text-[#08ADAE] uppercase tracking-wider inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Event Terdekat · Segera Berlangsung
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {upcoming.title}
              </h2>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-slate-600 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#08ADAE]" />
                  {upcoming.isDateTba
                    ? 'Jadwal TBA'
                    : format(new Date(upcoming.startDate), 'd MMMM yyyy · HH:mm', { locale: localeId }) + ' WIB'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#08ADAE]" />
                  {upcoming.location}
                </span>
              </div>
            </div>

            {/* Live Countdown Boxes */}
            {!upcoming.isDateTba && (
              <div className="grid grid-cols-4 gap-2.5 sm:gap-3 max-w-md">
                {[
                  { label: 'Hari', value: timeLeft.days },
                  { label: 'Jam', value: timeLeft.hours },
                  { label: 'Menit', value: timeLeft.minutes },
                  { label: 'Detik', value: timeLeft.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="liquid-glass-card rounded-2xl py-3 px-2 text-center"
                  >
                    <span className="block text-xl sm:text-2xl font-black text-slate-900 tabular-nums leading-none">
                      {String(unit.value).padStart(2, '0')}
                    </span>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/80">
              <div>
                <span className="text-[11px] text-slate-500 block">Harga tiket mulai dari</span>
                <span className="text-xl font-black text-[#08ADAE] tabular-nums">
                  {minPrice !== undefined
                    ? minPrice === 0
                      ? 'Gratis'
                      : `Rp ${minPrice.toLocaleString('id-ID')}`
                    : 'Lihat Kategori'}
                </span>
              </div>
              <Link
                href={`/event/${upcoming.slug}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-[#08ADAE] hover:bg-[#07999A] shadow-[0_6px_18px_rgba(8,173,174,0.35)] transition active:scale-95"
              >
                <span>Pesan Tiket Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ========================================================================= */
/* 3. KARTU KOTA POPULER BERFOTO (VISUAL CITY CARDS)                         */
/* ========================================================================= */
const popularCities = [
  {
    name: 'Jakarta',
    tagline: 'Konser & Festival Nasional',
    gradient: 'from-cyan-700 via-teal-800 to-slate-900',
    accent: 'bg-cyan-400/30',
  },
  {
    name: 'Bandung',
    tagline: 'Musik Indie & Kreatif',
    gradient: 'from-emerald-700 via-teal-800 to-slate-900',
    accent: 'bg-emerald-400/30',
  },
  {
    name: 'Surabaya',
    tagline: 'Expo, Sport & Konser',
    gradient: 'from-sky-700 via-blue-800 to-slate-900',
    accent: 'bg-sky-400/30',
  },
  {
    name: 'Yogyakarta',
    tagline: 'Seni, Budaya & Pertunjukan',
    gradient: 'from-amber-700 via-orange-800 to-slate-900',
    accent: 'bg-amber-400/30',
  },
  {
    name: 'Bali',
    tagline: 'Festival Internasional',
    gradient: 'from-teal-600 via-cyan-800 to-slate-900',
    accent: 'bg-teal-300/30',
  },
  {
    name: 'Malang',
    tagline: 'Komunitas & Kampus Fest',
    gradient: 'from-indigo-700 via-slate-800 to-slate-950',
    accent: 'bg-indigo-400/30',
  },
];

export function VisualCityCardsSection({
  events,
  onSelectCity,
}: {
  events: HighlightEvent[];
  onSelectCity: (city: string) => void;
}) {
  return (
    <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#08ADAE]" />
            Destinasi Acara
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Jelajahi Kota Populer
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500">
          Pilih kota untuk langsung menemukan event aktif di sekitar Anda.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {popularCities.map((city) => {
          const count = events.filter((e) =>
            (e.location || '').toLowerCase().includes(city.name.toLowerCase())
          ).length;

          return (
            <button
              key={city.name}
              type="button"
              onClick={() => {
                onSelectCity(city.name);
                document.getElementById('discovery-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group relative h-44 rounded-3xl overflow-hidden text-left shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border border-white/80"
            >
              {/* Atmospheric Gradient Backdrop */}
              <div className={cn('absolute inset-0 bg-gradient-to-br', city.gradient)} />
              <div
                className={cn(
                  'absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl group-hover:scale-125 transition-transform duration-500',
                  city.accent
                )}
              />

              {/* Subtle Architectural Map Grid */}
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, #ffffff 1px, transparent 1px)',
                  backgroundSize: '14px 14px',
                }}
              />

              {/* Frosted Glass Bottom Card */}
              <div className="absolute inset-x-2.5 bottom-2.5 p-3 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 text-white">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-extrabold text-sm tracking-tight">{city.name}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-white/80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <p className="text-[10px] text-white/75 line-clamp-1 mt-0.5">{city.tagline}</p>
                {count > 0 && (
                  <span className="inline-block mt-1.5 text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#08ADAE] text-white">
                    {count} Event Aktif
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* ========================================================================= */
/* 4. ORGANIZER & PROMOTOR PILIHAN (REAL PROFILES -> /eo/[slug])             */
/* ========================================================================= */
export function OrganizerSpotlightSection({
  organizers,
}: {
  organizers: HighlightOrganizer[];
}) {
  if (!organizers || organizers.length === 0) return null;

  return (
    <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
          <Building2 className="w-3.5 h-3.5 text-[#08ADAE]" />
          Komunitas Penyelenggara
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Organizer &amp; Promotor Terverifikasi
        </h2>
        <p className="text-slate-500 text-xs sm:text-sm">
          Ikuti penyelenggara acara favorit Anda untuk mendapatkan kabar terbaru dan jadwal rilis tiket lebih awal.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {organizers.slice(0, 6).map((org) => (
          <Link
            key={org.id}
            href={`/eo/${org.slug}`}
            className="liquid-glass-card rounded-3xl overflow-hidden group flex flex-col justify-between"
          >
            {/* Mini Cover */}
            <div className="h-20 bg-gradient-to-r from-[#0d3434] via-teal-800 to-[#08ADAE] relative overflow-hidden">
              {org.bannerUrl && (
                <img
                  src={org.bannerUrl}
                  alt={org.name}
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                />
              )}
            </div>

            <div className="px-5 pb-5 -mt-7 relative z-10 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-end justify-between gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-white p-0.5 shadow-md border border-white overflow-hidden shrink-0">
                    {org.logoUrl ? (
                      <img
                        src={org.logoUrl}
                        alt={org.name}
                        className="w-full h-full object-cover rounded-[14px]"
                      />
                    ) : (
                      <div className="w-full h-full rounded-[14px] bg-teal-50 text-[#08ADAE] font-black text-base flex items-center justify-center">
                        {org.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <span className="liquid-glass-pill px-3 py-1 rounded-full text-[10px] font-bold text-[#08ADAE] group-hover:bg-[#08ADAE] group-hover:text-white transition-colors">
                    Lihat Profil →
                  </span>
                </div>

                <div className="mt-3 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-[#08ADAE] transition-colors truncate">
                      {org.name}
                    </h3>
                    <CheckCircle2 className="w-4 h-4 text-[#08ADAE] shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {org.bio || `Penyelenggara acara resmi terverifikasi di platform TAQtix.`}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                <span>{org.eventCount} Event Aktif</span>
                <span>{org.followerCount} Pengikut</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ========================================================================= */
/* 5. KABAR & UPDATE TERBARU DARI ORGANIZER (LIVE COMMUNITY FEED)            */
/* ========================================================================= */
export function CommunityFeedSection({ posts }: { posts: HighlightPost[] }) {
  if (!posts || posts.length === 0) return null;

  return (
    <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
            <Megaphone className="w-3.5 h-3.5 text-[#08ADAE]" />
            Kabar Komunitas
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Update Terbaru dari Penyelenggara
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500">
          Pengumuman lineup, promo tiket, dan rundown langsung dari EO.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {posts.slice(0, 3).map((post) => (
          <Link
            key={post.id}
            href={post.organizer?.slug ? `/eo/${post.organizer.slug}` : '/events'}
            className="liquid-glass-card rounded-3xl overflow-hidden flex flex-col justify-between group"
          >
            {post.imageUrl && (
              <div className="aspect-[16/10] bg-slate-900 overflow-hidden">
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            )}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-bold text-[#08ADAE] truncate">
                    {post.organizer?.name || 'Organizer TAQtix'}
                  </span>
                  <span className="shrink-0">
                    {formatDistanceToNow(new Date(post.createdAt), {
                      addSuffix: true,
                      locale: localeId,
                    })}
                  </span>
                </div>
                <h3 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-[#08ADAE] transition-colors line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {post.content}
                </p>
              </div>
              {post.event && (
                <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span className="truncate">Event: {post.event.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#08ADAE] shrink-0" />
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ========================================================================= */
/* 6. WIDGET CEK & LACAK TIKET CEPAT (QUICK E-TICKET LOOKUP)                 */
/* ========================================================================= */
export function QuickTicketLookupSection() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/check-ticket?q=${encodeURIComponent(query.trim())}`);
    } else {
      router.push('/check-ticket');
    }
  };

  return (
    <section className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <div className="liquid-glass-featured rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-md">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#08ADAE] uppercase tracking-wider">
            <Ticket className="w-4 h-4" />
            Lacak Pesanan Instan
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
            Sudah beli tiket? Cek &amp; unduh PDF E-Ticket di sini
          </h3>
          <p className="text-xs text-slate-500">
            Masukkan email, nomor WhatsApp, atau ID Order Anda tanpa perlu login.
          </p>
        </div>

        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-2.5 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Email / No. WA / Order ID..."
              className="w-full h-11 pl-10 pr-4 rounded-full bg-white/90 border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#08ADAE] focus:ring-2 focus:ring-[#08ADAE]/20"
            />
          </div>
          <button
            type="submit"
            className="h-11 px-5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition shadow-md cursor-pointer shrink-0"
          >
            Cek Tiket
          </button>
        </form>
      </div>
    </section>
  );
}

/* ========================================================================= */
/* 7. TRANSPARANSI PAKET & BIAYA EO (PRICING GLASS CARDS)                    */
/* ========================================================================= */
const eoPlans = [
  {
    name: 'Starter',
    fee: '5%',
    desc: 'Cocok untuk seminar, workshop, kajian, dan acara komunitas.',
    highlight: false,
    features: [
      'Gratis biaya pendaftaran & bulanan',
      'Pembayaran QRIS & Virtual Account otomatis',
      'E-Ticket QR terenkripsi & PDF Invoice',
      'Dashboard penjualan & rekap pembeli',
    ],
  },
  {
    name: 'Pro',
    fee: '4%',
    desc: 'Ideal untuk konser musik, festival, dan acara skala menengah.',
    highlight: true,
    features: [
      'Semua fitur Starter + fee lebih hemat',
      'Denah & pilih nomor kursi interaktif',
      'Program Affiliate & Voucher Promo',
      'Akses multi-staff & gate scanner kru',
    ],
  },
  {
    name: 'Enterprise',
    fee: '3%',
    desc: 'Khusus promotor besar, tur konser, dan event internasional.',
    highlight: false,
    features: [
      'Biaya layanan paling kompetitif (3%)',
      'Custom domain & white-label support',
      'Dedicated account manager & prioritas settlement',
      'Integrasi API & pixel tracking penuh',
    ],
  },
];

export function PricingGlassSection() {
  const eoRegisterUrl = process.env.NEXT_PUBLIC_EO_URL || 'https://partner.taqtix.id/register';

  return (
    <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#08ADAE]" />
          Transparansi Biaya EO
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Gratis Mulai, Bayar Hanya Saat Tiket Terjual
        </h2>
        <p className="text-slate-500 text-xs sm:text-sm">
          Tanpa biaya langganan bulanan. Pilih skema paket yang paling sesuai dengan skala acara Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {eoPlans.map((plan) => (
          <div
            key={plan.name}
            className={cn(
              'rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-6 transition-all duration-300',
              plan.highlight
                ? 'liquid-glass-dark text-white shadow-2xl md:-translate-y-2 border border-[#08ADAE]/50'
                : 'liquid-glass-featured text-slate-900'
            )}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold">{plan.name}</h3>
                {plan.highlight && (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#08ADAE] text-white">
                    Paling Populer
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-1.5">
                <span
                  className={cn(
                    'text-4xl font-black tabular-nums',
                    plan.highlight ? 'text-[#2dd4bf]' : 'text-slate-900'
                  )}
                >
                  {plan.fee}
                </span>
                <span className={cn('text-xs font-medium', plan.highlight ? 'text-slate-300' : 'text-slate-500')}>
                  / tiket berbayar terjual
                </span>
              </div>

              <p className={cn('text-xs leading-relaxed', plan.highlight ? 'text-slate-300' : 'text-slate-600')}>
                {plan.desc}
              </p>

              <ul className="space-y-2.5 pt-2">
                {plan.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs">
                    <Check
                      className={cn(
                        'w-4 h-4 shrink-0 mt-0.5',
                        plan.highlight ? 'text-[#2dd4bf]' : 'text-[#08ADAE]'
                      )}
                    />
                    <span className={plan.highlight ? 'text-slate-200' : 'text-slate-700'}>
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <a
              href={eoRegisterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'w-full inline-flex items-center justify-center gap-1.5 py-3 rounded-full text-xs font-bold transition active:scale-95',
                plan.highlight
                  ? 'bg-[#08ADAE] hover:bg-[#07999A] text-white shadow-[0_6px_18px_rgba(8,173,174,0.4)]'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              )}
            >
              <span>Mulai dengan {plan.name}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ========================================================================= */
/* 8. SECTION REKRUTMEN PARTNER & AFILIASI                                   */
/* ========================================================================= */
export function AffiliateRecruitmentSection() {
  const affiliateUrl = process.env.NEXT_PUBLIC_AFFILIATES_URL || '/partner/login';

  return (
    <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="liquid-glass-featured rounded-3xl p-7 sm:p-11 relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#08ADAE]/20 blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-4">
            <div className="liquid-glass-teal px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[#08ADAE] inline-flex items-center gap-1.5">
              <HeartHandshake className="w-3.5 h-3.5" />
              Program Partner &amp; Afiliasi
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Bagikan Link Event, Dapatkan Komisi Otomatis Setiap Tiket Terjual
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
              Terbuka untuk influencer, media kampus, komunitas hobi, dan promotor lokal. Dapatkan kode promo &amp; link referral unik dengan pantauan klik dan komisi secara transparan di dashboard partner.
            </p>
            <div className="pt-1 flex flex-wrap gap-3">
              <a
                href={affiliateUrl}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-[#08ADAE] hover:bg-[#07999A] shadow-[0_6px_18px_rgba(8,173,174,0.35)] transition active:scale-95"
              >
                <span>Gabung Portal Partner</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            {[
              { label: 'Komisi Transparan', val: 'Hingga 15%', icon: TrendingUp },
              { label: 'Tracking Real-Time', val: 'Klik & Sales', icon: Sparkles },
              { label: 'Link & Kode Promo', val: 'Instan Unik', icon: Ticket },
              { label: 'Pencairan Mudah', val: 'Langsung Bank', icon: CheckCircle2 },
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={idx}
                  className="liquid-glass-card rounded-2xl p-4 space-y-2"
                >
                  <Icon className="w-4 h-4 text-[#08ADAE]" />
                  <p className="text-sm font-extrabold text-slate-900">{stat.val}</p>
                  <p className="text-[11px] text-slate-500 font-medium">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
