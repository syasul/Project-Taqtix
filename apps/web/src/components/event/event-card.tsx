'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Clock, ArrowUpRight } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { cn } from '@/lib/utils';

export interface EventCardProps {
  id?: string;
  slug: string;
  title: string;
  description?: string;
  bannerUrl: string;
  location: string;
  startDate: string;
  endDate?: string;
  isDateTba?: boolean;
  organizer?: {
    name: string;
    avatarUrl?: string;
  };
  minPrice?: number;
  isOfficial?: boolean;
  className?: string;
}

export function EventCard({
  slug,
  title,
  bannerUrl,
  location,
  startDate,
  isDateTba = false,
  organizer,
  minPrice,
  className,
}: EventCardProps) {
  let formattedDate = '';
  let dayNum = '';
  let monthShort = '';

  if (isDateTba) {
    formattedDate = 'Jadwal segera diumumkan';
  } else {
    try {
      const d = new Date(startDate);
      formattedDate = format(d, 'd MMM yyyy · HH:mm', { locale: localeId }) + ' WIB';
      dayNum = format(d, 'dd');
      monthShort = format(d, 'MMM', { locale: localeId }).toUpperCase();
    } catch {
      formattedDate = startDate;
    }
  }

  const formattedPrice =
    minPrice !== undefined
      ? minPrice === 0
        ? 'Gratis'
        : `Rp ${minPrice.toLocaleString('id-ID')}`
      : 'Lihat Tiket';

  const defaultBanner = '/default-banner.svg';

  return (
    <Link href={`/event/${slug}`} className={cn('group block h-full', className)}>
      <article className="h-full bg-white border border-slate-200/90 hover:border-[#08B4B5]/50 rounded-2xl overflow-hidden shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)] hover:shadow-[0_14px_28px_-10px_rgba(15,23,42,0.14)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
        {/* 16:9 Artwork with Classic Mini-Calendar Tile */}
        <div className="relative w-full aspect-[16/9] bg-slate-900 overflow-hidden shrink-0">
          <img
            src={bannerUrl || defaultBanner}
            alt={title}
            onError={(e) => {
              if (e.currentTarget.src !== defaultBanner && !e.currentTarget.src.endsWith(defaultBanner)) {
                e.currentTarget.onerror = null;
                e.currentTarget.src = defaultBanner;
              }
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

          {/* Mini Calendar Date Tile (Top Left) */}
          {isDateTba ? (
            <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs text-slate-900 px-2.5 py-1.5 rounded-xl shadow-sm flex items-center gap-1 text-[11px] font-bold">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span>TBA</span>
            </div>
          ) : dayNum ? (
            <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs rounded-xl px-2.5 py-1.5 shadow-sm text-center min-w-[46px] leading-none">
              <span className="block text-[10px] font-bold text-[#08B4B5] tracking-wider">
                {monthShort}
              </span>
              <span className="block text-base font-extrabold text-slate-900 mt-0.5 tabular-nums">
                {dayNum}
              </span>
            </div>
          ) : null}
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h3 className="font-bold text-[15px] sm:text-base text-slate-900 group-hover:text-[#08B4B5] transition-colors line-clamp-2 leading-snug tracking-tight">
              {title}
            </h3>

            <div className="space-y-1.5 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate font-medium">{formattedDate}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{location}</span>
              </div>
            </div>
          </div>

          {/* Footer: Organizer & Price */}
          <div className="pt-3.5 border-t border-slate-100 flex items-end justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-700 shrink-0 overflow-hidden">
                {organizer?.avatarUrl ? (
                  <img
                    src={organizer.avatarUrl}
                    alt={organizer.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (organizer?.name || 'EO').slice(0, 2).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-slate-400 block leading-none">Penyelenggara</span>
                <span className="text-xs text-slate-700 font-semibold truncate block mt-0.5">
                  {organizer?.name || 'Organizer'}
                </span>
              </div>
            </div>

            <div className="text-right shrink-0">
              {minPrice !== undefined && minPrice > 0 && (
                <span className="text-[10px] text-slate-400 block leading-none mb-0.5">
                  Mulai dari
                </span>
              )}
              <span className="text-sm sm:text-[15px] font-extrabold text-[#08B4B5] tabular-nums inline-flex items-center gap-0.5">
                {formattedPrice}
                <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
