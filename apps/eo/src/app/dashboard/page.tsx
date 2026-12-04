'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Calendar,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  DollarSign,
  Ticket,
  Users,
  Sparkles,
  PartyPopper,
  Filter,
  ExternalLink,
  MapPin,
  Clock,
  QrCode,
  Mic2,
  FileSpreadsheet,
  Edit3,
  CheckCircle2,
  ChevronRight,
  Building2,
  CreditCard,
  TicketPercent,
  SlidersHorizontal,
  ArrowUpRight,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

function DashboardLoadingSkeleton() {
  return (
    <div className="w-full max-w-[1440px] mx-auto space-y-6">
      <Skeleton className="h-36 w-full rounded-3xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-32 rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <Skeleton className="xl:col-span-8 h-80 rounded-3xl" />
        <Skeleton className="xl:col-span-4 h-80 rounded-3xl" />
      </div>
    </div>
  );
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const urlEventId = searchParams?.get('eventId');
  const [selectedEventId, setSelectedEventId] = useState<string>(urlEventId || 'all');

  useEffect(() => {
    if (urlEventId) {
      setSelectedEventId(urlEventId);
    }
  }, [urlEventId]);

  const { data: eventsResponse, isLoading: isEventsLoading } = useQuery({
    queryKey: ['organizer-events-list'],
    queryFn: async () => {
      const res = await apiClient.get('/organizer/events');
      return res.data?.data || [];
    },
  });

  const events = eventsResponse || [];

  const { data: overviewResponse, isLoading: isOverviewLoading } = useQuery({
    queryKey: ['organizer-overview', selectedEventId],
    queryFn: async () => {
      const params = selectedEventId && selectedEventId !== 'all' ? { eventId: selectedEventId } : {};
      const res = await apiClient.get('/organizer/overview', { params });
      return res.data?.data;
    },
  });

  const overview = overviewResponse || {
    totalRevenue: 0,
    ticketsSold: 0,
    totalQuota: 0,
    remainingQuota: 0,
    activeEvents: 0,
    totalEvents: events.length,
    publishedEvents: 0,
    draftEvents: 0,
    completedTransactions: 0,
    pendingTransactions: 0,
    checkInCount: 0,
    workforcePresent: 0,
    totalWorkforce: 0,
    trends: [],
    ticketCategories: [],
    eventPerformance: [],
    recentTransactions: [],
  };

  const handleEventFilterChange = (val: string | null) => {
    if (!val) return;
    setSelectedEventId(val);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (val === 'all') {
        url.searchParams.delete('eventId');
      } else {
        url.searchParams.set('eventId', val);
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(val || 0);

  const isLoading = isOverviewLoading || isEventsLoading;
  const hasNoEvents = !isLoading && events.length === 0;
  const isEventSpecific = selectedEventId !== 'all';
  const currentEvent = isEventSpecific
    ? overview.event || events.find((e: any) => e.id === selectedEventId)
    : null;

  const publishedCount =
    overview.publishedEvents ??
    events.filter((e: any) => String(e.status).toLowerCase() === 'published').length;
  const totalEventsCount = overview.totalEvents ?? events.length;
  const totalQuota = overview.totalQuota || 0;
  const ticketsSold = overview.ticketsSold || 0;
  const occupancyPct = totalQuota > 0 ? Math.min(100, Math.round((ticketsSold / totalQuota) * 100)) : 0;
  const checkInRatePct =
    ticketsSold > 0 ? Math.min(100, Math.round(((overview.checkInCount || 0) / ticketsSold) * 100)) : 0;

  const trends: Array<{ month: string; revenue: number }> = overview.trends || [];
  const total6MoRevenue = trends.reduce((acc, t) => acc + (Number(t.revenue) || 0), 0);
  const avgMonthlyRevenue = trends.length > 0 ? Math.round(total6MoRevenue / trends.length) : 0;
  const peakMonth =
    trends.length > 0 ? [...trends].sort((a, b) => (b.revenue || 0) - (a.revenue || 0))[0] : null;

  const eventPerformanceList: any[] =
    overview.eventPerformance && overview.eventPerformance.length > 0
      ? overview.eventPerformance
      : events.slice(0, 5).map((e: any) => ({
          id: e.id,
          title: e.title,
          status: e.status,
          startDate: e.startDate,
          location: e.location,
          ticketsSold: e.ticketsSold || 0,
          totalQuota: e.quota || 0,
          revenue: e.revenue || 0,
        }));

  const recentTransactions: any[] = overview.recentTransactions || [];

  return (
    <div className="w-full max-w-[1440px] mx-auto space-y-6">
      {/* Executive Header Banner (Multi-Event) or Event Banner (Single Event) */}
      {!hasNoEvents && isEventSpecific && currentEvent ? (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 text-white p-6 sm:p-7 shadow-lg border border-slate-800">
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#08B4B5]/20 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {currentEvent.bannerUrl ? (
                <div className="w-28 h-20 rounded-2xl overflow-hidden bg-slate-800 shrink-0 border border-white/15 shadow-md">
                  <img
                    src={currentEvent.bannerUrl}
                    alt={currentEvent.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              ) : null}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-teal-300 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/15">
                    Event Workspace Overview
                  </span>
                  <span
                    className={cn(
                      'text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider',
                      currentEvent.status === 'PUBLISHED' || currentEvent.status === 'published'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    )}
                  >
                    {currentEvent.status}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
                  {currentEvent.title}
                </h1>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
                  {currentEvent.startDate && (
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-teal-400" />
                      {new Date(currentEvent.startDate).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  )}
                  {currentEvent.location && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-teal-400" />
                      {currentEvent.location}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {currentEvent.slug && (
                <a
                  href={`https://taqtix.id/event/${currentEvent.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 text-white border border-white/20 transition flex items-center gap-1.5"
                >
                  <span>Halaman Publik</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <Link
                href={`/dashboard/events/${selectedEventId}`}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#08B4B5] hover:bg-[#079b9c] text-white shadow-sm transition flex items-center gap-1.5"
              >
                <span>Buka Workspace Event</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 text-white p-6 sm:p-7 shadow-lg border border-slate-800">
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#08B4B5]/20 blur-3xl pointer-events-none" />
          <div className="absolute left-1/3 -bottom-16 w-72 h-40 rounded-full bg-cyan-400/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-teal-200">
                <Sparkles className="w-3.5 h-3.5 text-[#2dd4bf]" />
                <span>TAQtix Event Organizer Command Center</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Ringkasan Eksekutif Penyelenggara
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                Pantau performa penjualan tiket, okupansi kuota, kehadiran pengunjung di gate, hingga aktivitas kru secara terpusat.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/dashboard/recap"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 text-xs font-bold transition"
              >
                <FileSpreadsheet className="h-4 w-4 text-teal-300" />
                <span>Rekap Data</span>
              </Link>
              <Link
                href="/dashboard/events/new"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#08B4B5] hover:bg-[#079b9c] text-white text-xs font-bold transition shadow-md"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Buat Event Baru</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Empty State when organizer has no events at all */}
      {hasNoEvents ? (
        <Card className="bg-white border-dashed border-2 border-slate-200 rounded-3xl p-12 text-center shadow-xs">
          <div className="max-w-md mx-auto space-y-4">
            <div className="w-16 h-16 bg-teal-50 text-[#08B4B5] rounded-2xl flex items-center justify-center mx-auto shadow-inner">
              <PartyPopper className="h-8 w-8" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Belum Ada Event Terdaftar</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Selamat datang di TAQtix Organizer Workspace. Buat event pertama Anda sekarang untuk mulai menjual tiket, memantau penjualan real-time, dan mengelola kru.
            </p>
            <div className="pt-2">
              <Link
                href="/dashboard/events/new"
                className={cn(
                  buttonVariants({ variant: 'default' }),
                  'bg-[#08B4B5] hover:bg-[#079b9c] text-white rounded-xl font-bold px-6 py-2.5 text-xs shadow-md border-0'
                )}
              >
                Buat Event Pertama Anda &rarr;
              </Link>
            </div>
          </div>
        </Card>
      ) : (
        <>
          {/* Filter & Live Snapshot Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-teal-50 text-[#08B4B5] rounded-xl shrink-0 border border-teal-100">
                <Filter className="h-4 w-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 block">Scope Analitik Dashboard</span>
                <span className="text-[11px] text-slate-500">
                  {isEventSpecific
                    ? `Menampilkan performa spesifik "${currentEvent?.title || 'Event'}"`
                    : `${totalEventsCount} total event (${publishedCount} dipublikasikan) • ${overview.completedTransactions || 0} order lunas`}
                </span>
              </div>
            </div>

            <div className="w-full lg:w-80">
              <Select value={selectedEventId} onValueChange={handleEventFilterChange}>
                <SelectTrigger className="w-full bg-slate-50/80 border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-[#08B4B5]">
                  <SelectValue placeholder="Pilih Event..." />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  <SelectItem value="all" className="text-xs font-bold text-[#08B4B5]">
                    Semua Event (Akumulatif)
                  </SelectItem>
                  {events.map((e: any) => (
                    <SelectItem key={e.id} value={e.id} className="text-xs">
                      <div className="flex items-center justify-between gap-2 max-w-[260px]">
                        <span className="truncate">{e.title}</span>
                        <span
                          className={cn(
                            'text-[9px] font-bold px-1.5 py-0.2 rounded uppercase shrink-0',
                            e.status === 'PUBLISHED' || e.status === 'published'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          )}
                        >
                          {e.status}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 4 Key Executive Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* Revenue */}
            <Card className="relative overflow-hidden bg-white border-slate-200/90 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all rounded-2xl">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400" />
              <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5 space-y-0">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {isEventSpecific ? 'Revenue Event Ini' : 'Total Pendapatan'}
                </CardTitle>
                <div className="p-2 bg-emerald-50 border border-emerald-200/60 rounded-xl text-emerald-600">
                  <DollarSign className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {isLoading ? (
                  <Skeleton className="h-7 w-28 mt-1 rounded-lg" />
                ) : (
                  <div className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight tabular-nums">
                    {formatRupiah(overview.totalRevenue || 0)}
                  </div>
                )}
                <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100">
                  <span className="text-slate-500 font-medium">
                    {overview.completedTransactions || 0} transaksi lunas
                  </span>
                  {overview.pendingTransactions ? (
                    <span className="text-amber-600 font-bold">
                      {overview.pendingTransactions} pending
                    </span>
                  ) : (
                    <span className="text-emerald-600 font-semibold">Verified</span>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Tickets Sold */}
            <Card className="relative overflow-hidden bg-white border-slate-200/90 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all rounded-2xl">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#08B4B5] to-cyan-400" />
              <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5 space-y-0">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Tiket Terjual
                </CardTitle>
                <div className="p-2 bg-teal-50 border border-teal-200/60 rounded-xl text-[#08B4B5]">
                  <Ticket className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {isLoading ? (
                  <Skeleton className="h-7 w-20 mt-1 rounded-lg" />
                ) : (
                  <div className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight tabular-nums">
                    {ticketsSold}
                    {totalQuota > 0 ? (
                      <span className="text-xs text-slate-400 font-normal ml-1">
                        / {totalQuota}
                      </span>
                    ) : (
                      <span className="text-xs font-normal text-slate-500 ml-1">Tiket</span>
                    )}
                  </div>
                )}
                <div className="space-y-1.5 pt-1">
                  <Progress value={occupancyPct} className="h-1.5 bg-slate-100" />
                  <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                    <span>Okupansi {occupancyPct}%</span>
                    <span>Sisa {overview.remainingQuota ?? Math.max(0, totalQuota - ticketsSold)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Active / Check-in */}
            <Card className="relative overflow-hidden bg-white border-slate-200/90 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all rounded-2xl">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-orange-400" />
              <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5 space-y-0">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {isEventSpecific ? 'Check-In (Kehadiran)' : 'Kehadiran & Event Live'}
                </CardTitle>
                <div className="p-2 bg-amber-50 border border-amber-200/60 rounded-xl text-amber-600">
                  {isEventSpecific ? <CheckCircle2 className="h-4 w-4" /> : <Calendar className="h-4 w-4" />}
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {isLoading ? (
                  <Skeleton className="h-7 w-20 mt-1 rounded-lg" />
                ) : (
                  <div className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight tabular-nums">
                    {isEventSpecific ? (
                      <>
                        {overview.checkInCount || 0}
                        <span className="text-xs font-normal text-slate-500 ml-1">Tamu</span>
                      </>
                    ) : (
                      <>
                        {overview.activeEvents || 0}
                        <span className="text-xs font-normal text-slate-500 ml-1">Live</span>
                      </>
                    )}
                  </div>
                )}
                <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 text-slate-500 font-medium">
                  {isEventSpecific ? (
                    <>
                      <span>Rate Kehadiran</span>
                      <span className="font-bold text-slate-800">{checkInRatePct}%</span>
                    </>
                  ) : (
                    <>
                      <span>{overview.checkInCount || 0} tiket check-in</span>
                      <span className="font-bold text-slate-800">{publishedCount} published</span>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Workforce */}
            <Card className="relative overflow-hidden bg-white border-slate-200/90 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all rounded-2xl">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-500" />
              <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5 space-y-0">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Kesiapan Kru (Gate)
                </CardTitle>
                <div className="p-2 bg-purple-50 border border-purple-200/60 rounded-xl text-purple-600">
                  <Users className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {isLoading ? (
                  <Skeleton className="h-7 w-16 mt-1 rounded-lg" />
                ) : (
                  <div className="text-2xl font-extrabold text-slate-900 font-mono tracking-tight tabular-nums">
                    {overview.workforcePresent || 0}
                    {overview.totalWorkforce ? (
                      <span className="text-xs text-slate-400 font-normal ml-1">
                        / {overview.totalWorkforce}
                      </span>
                    ) : (
                      <span className="text-xs font-normal text-slate-500 ml-1">Crew</span>
                    )}
                  </div>
                )}
                <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 text-slate-500 font-medium">
                  <span>Check-in venue aktif</span>
                  <Link href="/dashboard/settings/team" className="text-[#08B4B5] font-bold hover:underline">
                    Kelola Tim
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Analytics Row: 8 cols Revenue Chart + 4 cols Event / Occupancy Breakdown */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            {/* Revenue Trend AreaChart */}
            <Card className="xl:col-span-8 bg-white border-slate-200/90 shadow-xs p-5 sm:p-6 rounded-3xl flex flex-col justify-between space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-teal-50 rounded-xl text-[#08B4B5]">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {isEventSpecific ? 'Tren Revenue Event (6 Bulan)' : 'Tren Revenue 6 Bulan Terakhir'}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Akumulasi penjualan tiket terverifikasi per bulan
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#08B4B5] bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200/60 uppercase font-mono self-start sm:self-auto">
                  IDR Gross Sales
                </span>
              </div>

              {isLoading ? (
                <Skeleton className="h-60 w-full rounded-xl" />
              ) : trends.length === 0 ? (
                <div className="h-60 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
                  <TrendingUp className="h-8 w-8 text-slate-300" />
                  <span>Belum ada transaksi terekam dalam 6 bulan terakhir.</span>
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trends} margin={{ top: 10, right: 12, left: 4, bottom: 5 }}>
                      <defs>
                        <linearGradient id="eoRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#08B4B5" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#08B4B5" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis
                        dataKey="month"
                        stroke="#94a3b8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: '#f1f5f9' }}
                      />
                      <YAxis
                        stroke="#94a3b8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) =>
                          v >= 1000000
                            ? `Rp${(v / 1000000).toFixed(0)}M`
                            : v >= 1000
                              ? `Rp${(v / 1000).toFixed(0)}K`
                              : `Rp${v}`
                        }
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#1e293b',
                          borderRadius: '0.75rem',
                          boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.25)',
                          fontSize: '12px',
                          color: '#ffffff',
                        }}
                        labelStyle={{ color: '#2dd4bf', fontWeight: 'bold' }}
                        itemStyle={{ color: '#ffffff', fontWeight: 'bold' }}
                        formatter={(value: any) => [formatRupiah(Number(value)), 'Revenue']}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#08B4B5"
                        strokeWidth={3}
                        fill="url(#eoRevenueGradient)"
                        dot={{ r: 4, fill: '#08B4B5', strokeWidth: 2, stroke: '#ffffff' }}
                        activeDot={{ r: 6, fill: '#08B4B5' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Bottom Period Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
                <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    Total Periode 6 Bulan
                  </span>
                  <span className="text-sm font-extrabold text-slate-900 font-mono">
                    {formatRupiah(total6MoRevenue)}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    Rata-Rata / Bulan
                  </span>
                  <span className="text-sm font-extrabold text-slate-900 font-mono">
                    {formatRupiah(avgMonthlyRevenue)}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/70">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">
                    Bulan Tertinggi
                  </span>
                  <span className="text-sm font-extrabold text-[#08B4B5]">
                    {peakMonth && peakMonth.revenue > 0
                      ? `${peakMonth.month} (${formatRupiah(peakMonth.revenue)})`
                      : 'Belum ada penjualan'}
                  </span>
                </div>
              </div>
            </Card>

            {/* Right 4 cols: Top Events Ranking or Event Ticket Category Distribution */}
            <Card className="xl:col-span-4 bg-white border-slate-200/90 shadow-xs p-5 sm:p-6 rounded-3xl flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {isEventSpecific ? 'Ringkasan Kategori Tiket' : 'Performa Event Teratas'}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {isEventSpecific
                      ? 'Proporsi kuota terjual per kategori'
                      : 'Okupansi & kontribusi penjualan per event'}
                  </p>
                </div>
                <Link
                  href={
                    isEventSpecific
                      ? `/dashboard/events/${selectedEventId}/ticket-categories`
                      : '/dashboard/events'
                  }
                  className="text-xs font-bold text-[#08B4B5] hover:underline flex items-center gap-0.5"
                >
                  Detail <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="space-y-4 flex-1">
                {isEventSpecific ? (
                  overview.ticketCategories && overview.ticketCategories.length > 0 ? (
                    overview.ticketCategories.slice(0, 5).map((cat: any) => {
                      const pct = cat.quota > 0 ? Math.min(100, Math.round((cat.sold / cat.quota) * 100)) : 0;
                      return (
                        <div key={cat.id} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-800 truncate max-w-[160px]">
                              {cat.name}
                            </span>
                            <span className="font-mono font-bold text-emerald-600">
                              {formatRupiah(cat.revenue || 0)}
                            </span>
                          </div>
                          <Progress value={pct} className="h-1.5 bg-slate-100" />
                          <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                            <span>{cat.sold} terjual</span>
                            <span>
                              {pct}% dari {cat.quota} kuota
                            </span>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-12 text-center text-xs text-slate-400">
                      Belum ada kategori tiket dibuat untuk event ini.
                    </div>
                  )
                ) : eventPerformanceList.length > 0 ? (
                  eventPerformanceList.slice(0, 5).map((ev: any) => {
                    const pct =
                      ev.totalQuota > 0
                        ? Math.min(100, Math.round(((ev.ticketsSold || 0) / ev.totalQuota) * 100))
                        : 0;
                    return (
                      <div key={ev.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <Link
                            href={`/dashboard/events/${ev.id}`}
                            className="font-bold text-slate-800 hover:text-[#08B4B5] truncate"
                          >
                            {ev.title}
                          </Link>
                          <span className="font-mono font-bold text-slate-900 shrink-0">
                            {formatRupiah(ev.revenue || 0)}
                          </span>
                        </div>
                        <Progress value={pct} className="h-1.5 bg-slate-100" />
                        <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                          <span>
                            {ev.ticketsSold || 0} / {ev.totalQuota || 0} tiket ({pct}%)
                          </span>
                          <span className="uppercase">{ev.status}</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-12 text-center text-xs text-slate-400">
                    Belum ada data performa event.
                  </div>
                )}
              </div>

              {/* Operational Readiness Footer */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#08B4B5]" />
                  <span className="text-xs font-bold text-slate-700">Status Portal EO</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Operasional Aktif
                </span>
              </div>
            </Card>
          </div>

          {/* If Event-Specific: Full Ticket Categories Breakdown + Quick Modules */}
          {isEventSpecific && overview.ticketCategories && overview.ticketCategories.length > 0 && (
            <Card className="bg-white border-slate-200/90 shadow-xs p-5 sm:p-6 rounded-3xl space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-[#08B4B5]" />
                    Rincian Kategori Tiket Event
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Kapasitas kuota, tiket terjual, dan subtotal revenue per kategori
                  </p>
                </div>
                <Link
                  href={`/dashboard/events/${selectedEventId}/ticket-categories`}
                  className="text-xs font-bold text-[#08B4B5] hover:underline flex items-center gap-1"
                >
                  Kelola Tiket <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {overview.ticketCategories.map((cat: any) => {
                  const percentage =
                    cat.quota > 0 ? Math.min(100, Math.round((cat.sold / cat.quota) * 100)) : 0;
                  return (
                    <div
                      key={cat.id}
                      className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 truncate">{cat.name}</h4>
                          <span className="text-xs font-mono font-bold text-emerald-600 block mt-0.5">
                            {formatRupiah(cat.price)}
                          </span>
                        </div>
                        <span
                          className={cn(
                            'text-[10px] font-bold px-2 py-0.5 rounded-full border',
                            cat.remaining === 0
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : percentage >= 80
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          )}
                        >
                          {cat.remaining === 0 ? 'Habis' : `${percentage}% Terjual`}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                          <span>{cat.sold} terjual</span>
                          <span>kuota {cat.quota}</span>
                        </div>
                        <Progress value={percentage} className="h-1.5 bg-slate-200" />
                      </div>

                      <div className="pt-1 border-t border-slate-200/50 flex justify-between items-center text-[11px]">
                        <span className="text-slate-400">Subtotal:</span>
                        <span className="font-mono font-bold text-slate-800">
                          {formatRupiah(cat.revenue || 0)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {/* Event-Specific Quick Modules */}
          {isEventSpecific && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Akses Cepat Modul Event</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { label: 'Detail Event', icon: Edit3, path: 'edit' },
                  { label: 'Kategori Tiket', icon: Ticket, path: 'ticket-categories' },
                  { label: 'Line Up Acara', icon: Mic2, path: 'lineup' },
                  { label: 'Rundown', icon: Clock, path: 'rundown' },
                  { label: 'Check-In Live', icon: QrCode, path: 'live' },
                  { label: 'Rekap Data', icon: FileSpreadsheet, path: 'export' },
                ].map((mod) => (
                  <Link
                    key={mod.path}
                    href={`/dashboard/events/${selectedEventId}/${mod.path}`}
                    className="p-4 bg-white border border-slate-200/80 hover:border-[#08B4B5] hover:shadow-xs rounded-2xl flex flex-col items-center text-center gap-2 transition group"
                  >
                    <div className="p-2.5 rounded-xl bg-teal-50 text-[#08B4B5] group-hover:bg-[#08B4B5] group-hover:text-white transition">
                      <mod.icon className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-800">{mod.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Operational Feed & Command Center Row */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Left 7 cols: Recent Transactions + Events Portfolio */}
            <div className="xl:col-span-7 space-y-6">
              {/* Recent Paid Transactions Table */}
              <Card className="bg-white border-slate-200/90 shadow-xs rounded-3xl overflow-hidden">
                <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Receipt className="w-4 h-4 text-[#08B4B5]" />
                      Transaksi Pembelian Terbaru
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Pemesanan tiket lunas terakhir di event Anda
                    </p>
                  </div>
                  <Link
                    href={
                      isEventSpecific
                        ? `/dashboard/events/${selectedEventId}/buyers`
                        : '/dashboard/recap'
                    }
                    className="text-xs font-bold text-[#08B4B5] hover:underline inline-flex items-center gap-1"
                  >
                    {isEventSpecific ? 'Database Pembeli' : 'Lihat Rekap'}{' '}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {recentTransactions.length === 0 ? (
                  <div className="p-10 text-center text-xs text-slate-400">
                    Belum ada transaksi pembelian tiket terverifikasi.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          <th className="py-3 px-5">Pembeli</th>
                          {!isEventSpecific && <th className="py-3 px-4">Event</th>}
                          <th className="py-3 px-4 text-center">Tiket</th>
                          <th className="py-3 px-5 text-right">Total Bayar</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {recentTransactions.map((tx: any) => (
                          <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3.5 px-5">
                              <div className="font-bold text-slate-900">{tx.customerName}</div>
                              <div className="text-[10px] text-slate-400 font-mono">
                                #{tx.orderNumber} •{' '}
                                {new Date(tx.createdAt).toLocaleDateString('id-ID', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </div>
                            </td>
                            {!isEventSpecific && (
                              <td className="py-3.5 px-4">
                                <span className="font-medium text-slate-700 truncate max-w-[170px] block">
                                  {tx.eventTitle || '-'}
                                </span>
                              </td>
                            )}
                            <td className="py-3.5 px-4 text-center font-mono font-semibold text-slate-700">
                              {tx.ticketsCount}x
                            </td>
                            <td className="py-3.5 px-5 text-right font-mono font-bold text-emerald-600 whitespace-nowrap">
                              {formatRupiah(tx.totalAmount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>

              {/* Multi-Event List */}
              {!isEventSpecific && (
                <Card className="bg-white border-slate-200/90 shadow-xs rounded-3xl overflow-hidden">
                  <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Portofolio Event Anda</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Akses cepat dashboard &amp; pengaturan per event
                      </p>
                    </div>
                    <Link
                      href="/dashboard/events"
                      className="text-xs font-bold text-[#08B4B5] hover:underline flex items-center gap-1"
                    >
                      Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {events.slice(0, 5).map((e: any) => (
                      <div
                        key={e.id}
                        className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900 truncate">{e.title}</h4>
                            <span
                              className={cn(
                                'text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 uppercase',
                                e.status === 'PUBLISHED' || e.status === 'published'
                                  ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                                  : 'text-amber-700 bg-amber-50 border-amber-200'
                              )}
                            >
                              {e.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 truncate">
                            {e.location} •{' '}
                            {new Date(e.startDate).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleEventFilterChange(e.id)}
                            className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-[#08B4B5] text-xs font-bold rounded-xl border border-teal-200 transition cursor-pointer"
                          >
                            Overview
                          </button>
                          <Link
                            href={`/dashboard/events/${e.id}`}
                            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition"
                          >
                            Workspace
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            {/* Right 5 cols: Operational Checklist + Smart Action Grid */}
            <div className="xl:col-span-5 space-y-6">
              {/* Readiness Checklist */}
              <Card className="bg-white border-slate-200/90 shadow-xs p-5 sm:p-6 rounded-3xl space-y-4">
                <div className="pb-3 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900">Kesiapan Operasional Organizer</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Pastikan fondasi akun &amp; event lengkap sebelum penjualan dibuka
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      title: 'Profil & Branding Organisasi',
                      desc: 'Logo, deskripsi, dan tautan media sosial resmi EO.',
                      href: '/dashboard/settings/organization',
                      cta: 'Atur Profil',
                      icon: Building2,
                    },
                    {
                      title: 'Rekening Bank Settlement',
                      desc: 'Rekening tujuan pencairan dana hasil penjualan tiket.',
                      href: '/dashboard/settings/payment',
                      cta: 'Cek Rekening',
                      icon: CreditCard,
                    },
                    {
                      title: 'Akses Tim & Petugas Gate',
                      desc: 'Undang finance, admin tiket, dan petugas scanner lapangan.',
                      href: '/dashboard/settings/team',
                      cta: 'Kelola Tim',
                      icon: Users,
                    },
                  ].map((item) => (
                    <div
                      key={item.href}
                      className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#08B4B5] flex items-center justify-center shrink-0 border border-teal-100">
                          <item.icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 truncate">{item.title}</h4>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{item.desc}</p>
                        </div>
                      </div>
                      <Link
                        href={item.href}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-bold border border-slate-200 shrink-0 transition"
                      >
                        {item.cta}
                      </Link>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Smart Command Center */}
              <Card className="bg-white border-slate-200/90 shadow-xs p-5 sm:p-6 rounded-3xl space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Aksi Cepat Workspace</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Pintasan langsung menuju alat promosi, keuangan, &amp; analitik
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      label: 'Buat Event Baru',
                      href: '/dashboard/events/new',
                      icon: PlusCircle,
                      color: 'bg-teal-50 text-[#08B4B5]',
                    },
                    {
                      label: 'Kelola Voucher',
                      href: '/dashboard/vouchers',
                      icon: TicketPercent,
                      color: 'bg-amber-50 text-amber-600',
                    },
                    {
                      label: 'Rekap Penjualan',
                      href: '/dashboard/recap',
                      icon: FileSpreadsheet,
                      color: 'bg-blue-50 text-blue-600',
                    },
                    {
                      label: 'Integrasi Pixel',
                      href: '/dashboard/settings/integrations',
                      icon: SlidersHorizontal,
                      color: 'bg-purple-50 text-purple-600',
                    },
                  ].map((action) => (
                    <Link
                      key={action.href}
                      href={action.href}
                      className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-[#08B4B5] hover:shadow-xs transition flex items-center gap-2.5 group"
                    >
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${action.color}`}>
                        <action.icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-slate-700 group-hover:text-slate-900 truncate">
                        {action.label}
                      </span>
                    </Link>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function DashboardSummaryPage() {
  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
