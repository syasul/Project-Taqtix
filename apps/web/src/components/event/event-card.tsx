'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, MapPin } from 'lucide-react';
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

  if (isDateTba) {
    formattedDate = 'Tanggal segera diumumkan';
  } else {
    try {
      formattedDate = format(new Date(startDate), 'd MMM yyyy · HH:mm', { locale: localeId }) + ' WIB';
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
      <article className="h-full bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_10px_24px_-8px_rgba(15,23,42,0.12)] transition-all duration-200 flex flex-col">
        {/* Clean 16:9 Event Poster (zero stickers covering artwork) */}
        <div className="relative w-full aspect-[16/9] bg-slate-100 overflow-hidden shrink-0">
          <img
            src={bannerUrl || defaultBanner}
            alt={title}
            onError={(e) => {
              if (e.currentTarget.src !== defaultBanner && !e.currentTarget.src.endsWith(defaultBanner)) {
                e.currentTarget.onerror = null;
                e.currentTarget.src = defaultBanner;
              }
            }}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            loading="lazy"
          />
        </div>

        {/* Clean Event Info */}
        <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
          <div className="space-y-1.5">
            <h3 className="font-semibold text-[15px] text-slate-900 group-hover:text-[#08B4B5] transition-colors line-clamp-2 leading-snug">
              {title}
            </h3>

            <div className="space-y-1 text-xs text-slate-500 pt-0.5">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{formattedDate}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{location}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {/* Price */}
            <div className="flex items-baseline justify-between">
              <span className="text-[11px] text-slate-400">
                {minPrice !== undefined && minPrice > 0 ? 'Mulai dari' : 'Tiket'}
              </span>
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                {formattedPrice}
              </span>
            </div>

            {/* Organizer */}
            <div className="pt-2.5 border-t border-slate-100 flex items-center gap-2 min-w-0">
              <div className="w-5 h-5 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-600 shrink-0 overflow-hidden">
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
              <span className="text-xs text-slate-500 font-medium truncate">
                {organizer?.name || 'Organizer'}
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
