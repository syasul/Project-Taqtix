'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Ticket,
  ChevronLeft,
  ChevronRight,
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

interface BannerItem {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl?: string | null;
}

const categoryItems = [
  { id: 'Semua Event', label: 'Semua' },
  { id: 'Konser & Festival Musik', label: 'Konser & Musik' },
  { id: 'Workshop, Seminar & Konferensi', label: 'Seminar & Kelas' },
  { id: 'Sport', label: 'Olahraga' },
  { id: 'Pertunjukan Seni & Budaya', label: 'Seni & Budaya' },
  { id: 'Event Komunitas & Gathering', label: 'Komunitas' },
  { id: 'Event Religi & Sosial', label: 'Religi & Kajian' },
  { id: 'Pameran', label: 'Pameran' },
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

function DiscoveryContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams?.get('category');

  const [selectedCategory, setSelectedCategory] = useState(categoryParam || 'Semua Event');
  const [selectedCity, setSelectedCity] = useState('Semua Kota');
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
    const title = (e.title || '').toLowerCase();
    const location = (e.location || '').toLowerCase();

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

  const activeBanner = banners[bannerIdx] || null;

  return (
    <div className="bg-white min-h-screen pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-10">
        {/* Recent Order Notice (if any) */}
        {recentOrder && (
          <Link
            href="/tickets"
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-teal-50/70 border border-teal-200/80 text-xs text-teal-900 hover:bg-teal-50 transition-colors"
          >
            <span className="inline-flex items-center gap-2 font-medium">
              <Ticket className="w-4 h-4 text-[#08B4B5] shrink-0" />
              Anda memiliki e-ticket aktif di perangkat ini.
            </span>
            <span className="font-semibold text-[#08B4B5] inline-flex items-center gap-1 shrink-0">
              Buka Tiket <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        )}

        {/* ================================================================= */}
        {/* 1. CLEAN LIGHT-CANVAS BANNER CAROUSEL (ALA LOKET / ARTATIX)       */}
        {/* ================================================================= */}
        {banners.length > 0 && activeBanner && (
          <section className="relative rounded-2xl overflow-hidden bg-slate-100 aspect-[16/7] sm:aspect-[21/7] shadow-[0_4px_20px_-6px_rgba(15,23,42,0.12)] group">
            {activeBanner.linkUrl ? (
              <a
                href={activeBanner.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full h-full"
              >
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

            {/* Subtle bottom gradient + banner title if present */}
            {activeBanner.title && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent px-6 pb-5 pt-12 pointer-events-none">
                <p className="text-white font-semibold text-base sm:text-xl tracking-tight line-clamp-1">
                  {activeBanner.title}
                </p>
              </div>
            )}

            {banners.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setBannerIdx((prev) => (prev - 1 + banners.length) % banners.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  aria-label="Banner sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setBannerIdx((prev) => (prev + 1) % banners.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  aria-label="Banner berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="absolute bottom-3 right-5 flex gap-1.5">
                  {banners.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBannerIdx(i)}
                      className={cn(
                        'h-1.5 rounded-full transition-all cursor-pointer',
                        i === bannerIdx ? 'w-6 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                      )}
                      aria-label={`Slide ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {/* ================================================================= */}
        {/* 2. EVENT PILIHAN & FILTER RINGKAS                                 */}
        {/* ================================================================= */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Event Pilihan
              </h1>
            </div>

            {/* Clean City Select */}
            <div className="flex items-center gap-2">
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                aria-label="Filter Kota"
                className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-[#08B4B5] cursor-pointer"
              >
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>

              <Link
                href="/events"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#08B4B5] hover:text-[#079b9c] px-2 py-1.5"
              >
                <span>Lihat semua</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Inline Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-slate-100">
            {categoryItems.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    'pb-2.5 px-1 text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer border-b-2 -mb-[1px]',
                    isActive
                      ? 'border-[#08B4B5] text-slate-900 font-semibold'
                      : 'border-transparent text-slate-500 hover:text-slate-800 font-medium'
                  )}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Event Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                  <Skeleton className="w-full aspect-[16/9]" />
                  <div className="p-4 space-y-2.5">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="border border-slate-200 rounded-2xl py-16 px-6 text-center space-y-3 bg-slate-50/50">
              <p className="text-sm font-semibold text-slate-900">
                Belum ada acara pada filter ini.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('Semua Event');
                  setSelectedCity('Semua Kota');
                }}
                className="inline-flex items-center px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Tampilkan Semua Acara
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
        </section>

        {/* ================================================================= */}
        {/* 3. SINGLE CLEAN ORGANIZER STRIP (NO AI-SLOP 4-CARD GRID)          */}
        {/* ================================================================= */}
        <section className="pt-4">
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-6 py-6 sm:px-8 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Buat dan jual tiket event Anda di TAQtix
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Atur kategori tiket, denah kursi, kode promo, dan pantau check-in gerbang secara langsung.
              </p>
            </div>
            <a
              href={process.env.NEXT_PUBLIC_EO_URL || 'https://partner.taqtix.id/register'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
            >
              <span>Mulai Buat Event</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <Skeleton className="w-full aspect-[21/7] rounded-2xl" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        </div>
      }
    >
      <DiscoveryContent />
    </Suspense>
  );
}
