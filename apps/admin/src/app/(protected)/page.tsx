'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import {
  Users,
  Calendar,
  DollarSign,
  AlertCircle,
  ArrowRight,
  Percent,
  TrendingUp,
  BarChart3,
  LineChart,
  Layers,
  Sparkles,
  CheckCircle2,
  Clock,
  FileSearch,
  History,
  TicketPercent,
  Image as ImageIcon,
  HeartHandshake,
  RefreshCw,
  ShieldCheck,
  Building2,
  ArrowUpRight,
} from 'lucide-react';

interface SalesBucket {
  name: string;
  rangeLabel?: string;
  sales: number;
  orderCount?: number;
  revenue: number;
  platformFee?: number;
}

interface DashboardData {
  metrics: {
    activeOrganizers: number;
    totalOrganizers?: number;
    publishedEvents: number;
    totalEvents?: number;
    platformRevenue: number;
    feesCollected: number;
    pendingApprovals: number;
    pendingSettlements: number;
  };
  recentSales?: SalesBucket[];
  weeklySales?: SalesBucket[];
  monthlySales?: SalesBucket[];
}

interface AdminOrderItem {
  id: string;
  eventTitle: string;
  buyerName?: string;
  buyerEmail?: string;
  status: string;
  totalAmount: number;
  createdAt: string;
}

interface AdminEventItem {
  id: string;
  title: string;
  slug: string;
  organizerName: string;
  location: string;
  status: string;
  startDate: string;
  ticketsSold: number;
  quota: number;
}

interface AdminOrganizerItem {
  id: string;
  name: string;
  email: string;
  status: string;
  plan: string;
  eventCount: number;
  createdAt: string;
}

interface AuditLogItem {
  id: string;
  adminEmail: string;
  action: string;
  target: string;
  timestamp: string;
}

interface ChartDataItem {
  name: string;
  rangeLabel: string;
  revenue: number;
  platformFee: number;
  sales: number;
  orderCount: number;
}

interface SvgPointItem extends ChartDataItem {
  x: number;
  y: number;
}

const formatRupiah = (value?: number | null) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value || 0);

const formatShortIdr = (val: number) => {
  if (val >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(1)}M`;
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(val % 1_000_000 === 0 ? 0 : 1)}jt`;
  if (val >= 1_000) return `${Math.round(val / 1_000)}rb`;
  return `Rp ${val}`;
};

const formatDateTime = (iso?: string) => {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getOrderStatusBadge = (status: string) => {
  const s = (status || '').toUpperCase();
  if (s === 'PAID') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (s === 'PENDING') return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-slate-100 text-slate-600 border-slate-200';
};

const getEventStatusBadge = (status: string) => {
  const s = (status || '').toLowerCase();
  if (s === 'published') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (s === 'pending_approval') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (s === 'draft') return 'bg-slate-100 text-slate-600 border-slate-200';
  return 'bg-rose-50 text-rose-700 border-rose-200';
};

type ChartMode = 'combo' | 'bar' | 'line';
type PeriodMode = 'weekly' | 'monthly';

export default function DashboardPage() {
  const [chartMode, setChartMode] = useState<ChartMode>('combo');
  const [periodMode, setPeriodMode] = useState<PeriodMode>('weekly');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const {
    data,
    isLoading,
    error,
    refetch: refetchDashboard,
    isFetching,
  } = useQuery<DashboardData>({
    queryKey: ['admin-dashboard'],
    queryFn: () => api.get<DashboardData>('/admin/dashboard'),
  });

  const { data: orders = [] } = useQuery<AdminOrderItem[]>({
    queryKey: ['admin-dashboard-orders'],
    queryFn: () => api.get<AdminOrderItem[]>('/admin/orders').catch(() => []),
  });

  const { data: events = [] } = useQuery<AdminEventItem[]>({
    queryKey: ['admin-dashboard-events'],
    queryFn: () => api.get<AdminEventItem[]>('/admin/events').catch(() => []),
  });

  const { data: organizers = [] } = useQuery<AdminOrganizerItem[]>({
    queryKey: ['admin-dashboard-organizers'],
    queryFn: () => api.get<AdminOrganizerItem[]>('/admin/organizers').catch(() => []),
  });

  const { data: auditLogs = [] } = useQuery<AuditLogItem[]>({
    queryKey: ['admin-dashboard-audit'],
    queryFn: () => api.get<AuditLogItem[]>('/admin/audit-log').catch(() => []),
  });

  if (isLoading) {
    return (
      <div className="w-full max-w-[1440px] mx-auto space-y-6">
        <div className="h-36 rounded-3xl bg-slate-200/70 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-200/70 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-96 rounded-2xl bg-slate-200/70 animate-pulse" />
          <div className="lg:col-span-4 h-96 rounded-2xl bg-slate-200/70 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="w-full max-w-[1440px] mx-auto p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm">
        Gagal memuat dashboard. Silakan periksa koneksi atau coba beberapa saat lagi.
      </div>
    );
  }

  const rawData: any = data || {};
  const metrics = rawData.metrics || {
    activeOrganizers: rawData.activeOrganizers || 0,
    totalOrganizers: rawData.totalOrganizers || organizers.length || 0,
    publishedEvents: rawData.publishedEvents || 0,
    totalEvents: rawData.totalEvents || events.length || 0,
    platformRevenue: rawData.totalRevenue || rawData.platformRevenue || 0,
    feesCollected: rawData.platformFee || rawData.feesCollected || 0,
    pendingApprovals: rawData.pendingApprovals || 0,
    pendingSettlements: rawData.pendingSettlements || 0,
  };

  const totalOrganizersCount = metrics.totalOrganizers || organizers.length || metrics.activeOrganizers || 0;
  const totalEventsCount = metrics.totalEvents || events.length || metrics.publishedEvents || 0;
  const pendingEventReviews = events.filter((e) => (e.status || '').toLowerCase() === 'pending_approval').length;
  const paidOrdersCount = orders.filter((o) => (o.status || '').toUpperCase() === 'PAID').length;
  const pendingOrdersCount = orders.filter((o) => (o.status || '').toUpperCase() === 'PENDING').length;

  const rawSeries: SalesBucket[] =
    periodMode === 'monthly'
      ? Array.isArray(rawData.monthlySales) && rawData.monthlySales.length > 0
        ? rawData.monthlySales
        : []
      : Array.isArray(rawData.weeklySales) && rawData.weeklySales.length > 0
        ? rawData.weeklySales
        : Array.isArray(rawData.recentSales)
          ? rawData.recentSales
          : [];

  const chartData: ChartDataItem[] = rawSeries.map((item: SalesBucket, idx: number): ChartDataItem => {
    const revenue = Math.max(0, Number(item.revenue) || 0);
    const sales = Math.max(0, Number(item.sales) || 0);
    const orderCount = Math.max(0, Number(item.orderCount) || 0);
    const platformFee =
      item.platformFee !== undefined ? Number(item.platformFee) : Math.round(revenue * 0.05);

    return {
      name: item.name || (periodMode === 'monthly' ? `Bulan ${idx + 1}` : `Minggu ${idx + 1}`),
      rangeLabel: item.rangeLabel || item.name || '',
      revenue,
      platformFee,
      sales,
      orderCount,
    };
  });

  const maxRawRevenue = Math.max(...chartData.map((d: ChartDataItem) => d.revenue), 0);
  const hasAnySales = maxRawRevenue > 0;
  const maxVal = hasAnySales ? maxRawRevenue * 1.15 : 100000;
  const totalPeriodGmv = chartData.reduce((acc: number, d: ChartDataItem) => acc + d.revenue, 0);
  const totalPeriodTickets = chartData.reduce((acc: number, d: ChartDataItem) => acc + d.sales, 0);
  const avgGmv = chartData.length > 0 ? Math.round(totalPeriodGmv / chartData.length) : 0;
  const peakPeriod =
    chartData.length > 0
      ? [...chartData].sort((a: ChartDataItem, b: ChartDataItem) => b.revenue - a.revenue)[0]
      : null;

  const cardList = [
    {
      title: 'Organizer Aktif',
      value: metrics.activeOrganizers ?? 0,
      desc: `${totalOrganizersCount} total organizer terdaftar`,
      badge:
        metrics.pendingApprovals > 0
          ? `${metrics.pendingApprovals} pending`
          : 'Semua terverifikasi',
      badgeTone:
        metrics.pendingApprovals > 0
          ? 'bg-amber-50 text-amber-700 border-amber-200'
          : 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: Users,
      accentBar: 'from-[#08B4B5] to-teal-400',
      iconBox: 'bg-teal-50 text-[#08B4B5] border-teal-200/60',
    },
    {
      title: 'Event Dipublikasikan',
      value: metrics.publishedEvents ?? 0,
      desc: `${totalEventsCount} total event di sistem`,
      badge:
        pendingEventReviews > 0
          ? `${pendingEventReviews} tunggu moderasi`
          : 'Moderasi aman',
      badgeTone:
        pendingEventReviews > 0
          ? 'bg-amber-50 text-amber-700 border-amber-200'
          : 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: Calendar,
      accentBar: 'from-emerald-500 to-teal-500',
      iconBox: 'bg-emerald-50 text-emerald-600 border-emerald-200/60',
    },
    {
      title: 'Gross GMV Platform',
      value: formatRupiah(metrics.platformRevenue),
      desc: `${paidOrdersCount} transaksi lunas terverifikasi`,
      badge: pendingOrdersCount > 0 ? `${pendingOrdersCount} pending bayar` : 'Settled',
      badgeTone: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: DollarSign,
      accentBar: 'from-blue-600 to-cyan-500',
      iconBox: 'bg-blue-50 text-blue-600 border-blue-200/60',
    },
    {
      title: 'Pendapatan Admin (Fee)',
      value: formatRupiah(metrics.feesCollected),
      desc: 'Akumulasi platform fee (5%)',
      badge:
        metrics.pendingSettlements > 0
          ? `${metrics.pendingSettlements} payout pending`
          : 'Payout lancar',
      badgeTone:
        metrics.pendingSettlements > 0
          ? 'bg-rose-50 text-rose-700 border-rose-200'
          : 'bg-slate-100 text-slate-700 border-slate-200',
      icon: Percent,
      accentBar: 'from-amber-500 to-orange-500',
      iconBox: 'bg-amber-50 text-amber-600 border-amber-200/60',
    },
  ];

  // SVG Line coordinates
  const svgWidth = 1000;
  const svgHeight = 240;
  const numItems = Math.max(chartData.length, 1);
  const svgPoints: SvgPointItem[] = chartData.map((item: ChartDataItem, idx: number): SvgPointItem => {
    const x = svgWidth * ((idx + 0.5) / numItems);
    const y = 205 - (item.revenue / maxVal) * 165;
    return { x, y, ...item };
  });

  const linePath =
    svgPoints.length > 0
      ? svgPoints
          .map((p: SvgPointItem, idx: number) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
          .join(' ')
      : '';

  const areaPath =
    svgPoints.length > 0
      ? `${linePath} L ${svgPoints[svgPoints.length - 1].x.toFixed(1)} 210 L ${svgPoints[0].x.toFixed(1)} 210 Z`
      : '';

  const gridColsClass = chartData.length === 6 ? 'grid-cols-6' : 'grid-cols-4';
  const organizerActivePct =
    totalOrganizersCount > 0 ? Math.round((metrics.activeOrganizers / totalOrganizersCount) * 100) : 0;
  const eventPublishedPct =
    totalEventsCount > 0 ? Math.round((metrics.publishedEvents / totalEventsCount) * 100) : 0;

  const prioritizedEvents = [...events]
    .sort((a, b) => {
      const aPending = (a.status || '').toLowerCase() === 'pending_approval' ? 1 : 0;
      const bPending = (b.status || '').toLowerCase() === 'pending_approval' ? 1 : 0;
      if (aPending !== bPending) return bPending - aPending;
      return (b.ticketsSold || 0) - (a.ticketsSold || 0);
    })
    .slice(0, 5);

  const recentOrders = orders.slice(0, 6);
  const recentOrganizers = organizers.slice(0, 5);
  const recentLogs = auditLogs.slice(0, 5);

  return (
    <div className="w-full max-w-[1440px] mx-auto space-y-6">
      {/* Executive Command Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 text-white p-6 sm:p-7 shadow-lg border border-slate-800">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#08B4B5]/15 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-20 w-72 h-40 rounded-full bg-cyan-400/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-teal-200">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2dd4bf]" />
              <span>TAQtix Platform Operations Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Ringkasan Eksekutif Platform
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Pantau volume transaksi real-time, moderasi event, performa organizer, dan status pencairan dana dalam satu layar kendali terpadu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => refetchDashboard()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 text-xs font-bold transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
              <span>Refresh Data</span>
            </button>
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold transition shadow-sm"
            >
              <Calendar className="w-3.5 h-3.5 text-[#08B4B5]" />
              <span>Moderasi Event</span>
            </Link>
            <Link
              href="/settlements"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#08B4B5] hover:bg-[#079b9c] text-white text-xs font-bold transition shadow-sm"
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>Kelola Settlement</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {cardList.map((card, idx) => (
          <div
            key={idx}
            className="relative overflow-hidden p-5 border border-slate-200/90 bg-white rounded-2xl shadow-[0_2px_10px_-3px_rgba(15,23,42,0.06)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4"
          >
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${card.accentBar}`} />
            <div className="flex justify-between items-start gap-2 pt-1">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {card.title}
                </span>
                <div className="text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums mt-1.5">
                  {card.value}
                </div>
              </div>
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${card.iconBox}`}>
                <card.icon className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] text-slate-500 font-medium truncate">{card.desc}</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${card.badgeTone}`}>
                {card.badge}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Always-Visible Operational Queue Status Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/organizers"
          className={`p-4 rounded-2xl border transition flex items-center justify-between gap-3 ${
            metrics.pendingApprovals > 0
              ? 'bg-amber-50/70 border-amber-200 hover:border-amber-300'
              : 'bg-white border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                metrics.pendingApprovals > 0
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              {metrics.pendingApprovals > 0 ? (
                <AlertCircle className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">Verifikasi Organizer Baru</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {metrics.pendingApprovals > 0
                  ? `${metrics.pendingApprovals} organizer menunggu persetujuan`
                  : 'Tidak ada antrean pengajuan EO baru'}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
        </Link>

        <Link
          href="/events"
          className={`p-4 rounded-2xl border transition flex items-center justify-between gap-3 ${
            pendingEventReviews > 0
              ? 'bg-amber-50/70 border-amber-200 hover:border-amber-300'
              : 'bg-white border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                pendingEventReviews > 0
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              {pendingEventReviews > 0 ? (
                <Clock className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">Antrean Moderasi Event</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {pendingEventReviews > 0
                  ? `${pendingEventReviews} event perlu ditinjau admin`
                  : 'Semua event siap dan terkendali'}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
        </Link>

        <Link
          href="/settlements"
          className={`p-4 rounded-2xl border transition flex items-center justify-between gap-3 ${
            metrics.pendingSettlements > 0
              ? 'bg-rose-50/70 border-rose-200 hover:border-rose-300'
              : 'bg-white border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                metrics.pendingSettlements > 0
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              {metrics.pendingSettlements > 0 ? (
                <AlertCircle className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">Pencairan Dana (Settlement)</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {metrics.pendingSettlements > 0
                  ? `${metrics.pendingSettlements} payout menunggu verifikasi transfer`
                  : 'Semua pencairan dana sudah diproses'}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
        </Link>
      </div>

      {/* Main Analytics Row: 8 cols Chart + 4 cols Platform Health & Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Left 8 cols: Interactive Combo Chart */}
        <div className="xl:col-span-8 p-6 bg-white border border-slate-200/90 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-base text-slate-900 tracking-tight flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#08B4B5]" />
                Tren Pendapatan &amp; Volume Transaksi
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 font-medium">
                Data real-time transaksi lunas (PAID) —{' '}
                {periodMode === 'weekly' ? '4 pekan terakhir' : '6 bulan terakhir'}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setPeriodMode('weekly');
                    setHoveredIdx(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    periodMode === 'weekly'
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  4 Minggu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPeriodMode('monthly');
                    setHoveredIdx(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    periodMode === 'monthly'
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  6 Bulan
                </button>
              </div>

              <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setChartMode('combo')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                    chartMode === 'combo'
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-[#08B4B5]" />
                  <span>Kombinasi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('bar')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                    chartMode === 'bar'
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5 text-[#08B4B5]" />
                  <span>Batang</span>
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('line')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                    chartMode === 'line'
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <LineChart className="w-3.5 h-3.5 text-[#08B4B5]" />
                  <span>Garis</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
            <div className="flex items-center gap-4">
              {(chartMode === 'combo' || chartMode === 'bar') && (
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-gradient-to-t from-[#08B4B5] to-teal-400 rounded-xs" />
                  Volume GMV (Batang)
                </span>
              )}
              {(chartMode === 'combo' || chartMode === 'line') && (
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-1 bg-[#08B4B5] rounded-full" />
                  Tren Transaksi (Garis)
                </span>
              )}
            </div>
            {!hasAnySales && (
              <span className="text-amber-600 text-[11px] font-medium">
                Belum ada transaksi lunas pada periode ini
              </span>
            )}
          </div>

          {/* Chart Canvas */}
          <div className="relative w-full h-72 pt-6">
            <div className="absolute inset-0 bottom-8 flex flex-col justify-between pointer-events-none">
              {[1, 0.75, 0.5, 0.25, 0].map((ratio: number, idx: number) => (
                <div key={idx} className="relative flex items-center w-full">
                  <span className="text-[10px] font-mono text-slate-400 w-16 text-right pr-3 select-none">
                    {hasAnySales ? formatShortIdr(Math.round(maxVal * ratio)) : ratio === 0 ? 'Rp 0' : '-'}
                  </span>
                  <div className="flex-1 border-t border-slate-100" />
                </div>
              ))}
            </div>

            <div className="relative h-[220px] ml-16 mr-4">
              <div
                className={`absolute inset-0 grid ${gridColsClass} gap-3 sm:gap-6 items-end px-2 sm:px-4 z-10 pointer-events-none`}
              >
                {chartData.map((item: ChartDataItem, idx: number) => {
                  const heightPercent =
                    item.revenue > 0 ? Math.max(5, Math.round((item.revenue / maxVal) * 100)) : 0;
                  const isHovered = hoveredIdx === idx;
                  const showBar = chartMode === 'combo' || chartMode === 'bar';

                  return (
                    <div
                      key={idx}
                      className="h-full flex flex-col justify-end items-center pointer-events-auto group cursor-pointer relative"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                    >
                      {isHovered && (
                        <div className="absolute -top-20 z-30 min-w-[175px] px-3.5 py-2.5 rounded-xl bg-slate-900 text-white text-xs shadow-xl border border-slate-800 space-y-0.5">
                          <div className="font-bold text-[11px] text-[#08B4B5]">
                            {item.rangeLabel || item.name}
                          </div>
                          <div className="font-semibold text-xs">
                            GMV: {formatRupiah(item.revenue)}
                          </div>
                          <div className="text-[10px] text-slate-300">
                            Fee (5%): {formatRupiah(item.platformFee)}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {item.sales} Tiket • {item.orderCount} Order
                          </div>
                        </div>
                      )}

                      <div
                        className={`w-full max-w-[48px] rounded-t-xl transition-all duration-300 relative flex flex-col justify-end ${
                          showBar ? 'opacity-100' : 'opacity-0'
                        }`}
                        style={{ height: `${heightPercent}%`, minHeight: item.revenue > 0 ? '6px' : '2px' }}
                      >
                        <div
                          className={`w-full h-full rounded-t-xl transition-all duration-200 ${
                            item.revenue === 0
                              ? 'bg-slate-200/80'
                              : isHovered
                                ? 'bg-gradient-to-t from-[#08B4B5] to-teal-300 shadow-md ring-2 ring-[#08B4B5]/40'
                                : 'bg-gradient-to-t from-[#08B4B5] to-teal-400 opacity-90 group-hover:opacity-100'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {(chartMode === 'combo' || chartMode === 'line') && svgPoints.length > 0 && (
                <svg
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  className="absolute inset-0 w-full h-full overflow-visible z-20 pointer-events-none"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="chartLineGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#08B4B5" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#08B4B5" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path d={areaPath} fill="url(#chartLineGrad)" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#08B4B5"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {svgPoints.map((pt: SvgPointItem, idx: number) => {
                    const isHovered = hoveredIdx === idx;
                    return (
                      <g key={idx}>
                        {isHovered && (
                          <circle cx={pt.x} cy={pt.y} r="10" fill="#08B4B5" opacity="0.3" />
                        )}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? 6.5 : 5}
                          fill="#08B4B5"
                          stroke="#ffffff"
                          strokeWidth="2.5"
                        />
                        <text
                          x={pt.x}
                          y={pt.y - 14}
                          fill={pt.revenue > 0 ? '#08B4B5' : '#94a3b8'}
                          textAnchor="middle"
                          className="text-[11px] font-extrabold font-sans select-none"
                        >
                          {pt.revenue > 0 ? formatShortIdr(pt.revenue) : '0'}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>

            <div className={`ml-16 mr-4 mt-2 grid ${gridColsClass} text-center`}>
              {chartData.map((item: ChartDataItem, idx: number) => (
                <div key={idx} className="flex flex-col items-center">
                  <span
                    className={`text-xs font-bold uppercase tracking-wider transition-colors select-none ${
                      hoveredIdx === idx ? 'text-[#08B4B5]' : 'text-slate-600'
                    }`}
                  >
                    {item.name}
                  </span>
                  {periodMode === 'weekly' && item.rangeLabel && (
                    <span className="text-[10px] text-slate-400 hidden sm:block">
                      {item.rangeLabel}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Chart Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
            <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Total Volume ({periodMode === 'weekly' ? '4 Pekan' : '6 Bulan'})
              </span>
              <div className="text-base font-extrabold text-slate-900 mt-1 tabular-nums">
                {formatRupiah(totalPeriodGmv)}
              </div>
              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
                <Sparkles className="w-3 h-3" /> {totalPeriodTickets} Tiket Terjual
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Rata-Rata per {periodMode === 'weekly' ? 'Pekan' : 'Bulan'}
              </span>
              <div className="text-base font-extrabold text-slate-900 mt-1 tabular-nums">
                {formatRupiah(avgGmv)}
              </div>
              <span className="text-[11px] text-slate-500 font-medium mt-0.5 block">
                Estimasi fee: {formatRupiah(Math.round(avgGmv * 0.05))}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Performa Tertinggi (Peak)
              </span>
              <div className="text-base font-extrabold text-[#08B4B5] mt-1">
                {peakPeriod && peakPeriod.revenue > 0
                  ? `${peakPeriod.name} (${formatShortIdr(peakPeriod.revenue)})`
                  : 'Belum ada data'}
              </div>
              <span className="text-[11px] text-slate-500 font-medium mt-0.5 block">
                {peakPeriod && peakPeriod.revenue > 0
                  ? `${peakPeriod.sales} Tiket • ${peakPeriod.orderCount} Order`
                  : 'Menunggu transaksi lunas pertama'}
              </span>
            </div>
          </div>
        </div>

        {/* Right 4 cols: Platform Health + Quick Command Shortcuts */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          {/* Platform Distribution Card */}
          <div className="p-6 bg-white border border-slate-200/90 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Kesehatan Ekosistem</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Rasio aktivasi organizer &amp; event</p>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-teal-50 text-[#08B4B5] border border-teal-200/70">
                Real-Time
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-600">Organizer Aktif</span>
                  <span className="text-slate-900 font-mono">
                    {metrics.activeOrganizers} / {totalOrganizersCount} ({organizerActivePct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#08B4B5] to-teal-400 transition-all"
                    style={{ width: `${organizerActivePct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-600">Event Published</span>
                  <span className="text-slate-900 font-mono">
                    {metrics.publishedEvents} / {totalEventsCount} ({eventPublishedPct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all"
                    style={{ width: `${eventPublishedPct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Order Lunas</span>
                  <span className="text-lg font-extrabold text-slate-900 font-mono">{paidOrdersCount}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Order Pending</span>
                  <span className="text-lg font-extrabold text-amber-600 font-mono">{pendingOrdersCount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Command Center */}
          <div className="p-6 bg-white border border-slate-200/90 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex-1 flex flex-col justify-between space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Akses Cepat Konsol</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Navigasi langsung ke modul operasional</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Event & SEO', href: '/events', icon: Calendar, color: 'text-[#08B4B5] bg-teal-50' },
                { label: 'Semua Order', href: '/orders', icon: FileSearch, color: 'text-blue-600 bg-blue-50' },
                { label: 'Organizer', href: '/organizers', icon: Building2, color: 'text-indigo-600 bg-indigo-50' },
                { label: 'Partner', href: '/partners', icon: HeartHandshake, color: 'text-emerald-600 bg-emerald-50' },
                { label: 'Promo & Diskon', href: '/promos', icon: TicketPercent, color: 'text-amber-600 bg-amber-50' },
                { label: 'Banner Home', href: '/banners', icon: ImageIcon, color: 'text-purple-600 bg-purple-50' },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-[#08B4B5] hover:shadow-xs transition flex items-center gap-2.5 group"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${item.color}`}>
                    <item.icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-slate-700 group-hover:text-slate-900 truncate">
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Operational Data Row: Recent Orders + Active/Pending Events */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left 7 cols: Live Orders Table */}
        <div className="xl:col-span-7 bg-white border border-slate-200/90 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileSearch className="w-4 h-4 text-[#08B4B5]" />
                Transaksi &amp; Order Terbaru
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                6 pemesanan tiket paling baru di seluruh event platform
              </p>
            </div>
            <Link
              href="/orders"
              className="text-xs font-bold text-[#08B4B5] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              Semua Order <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              Belum ada order tercatat pada sistem.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3 px-5">Order / Pembeli</th>
                    <th className="py-3 px-4">Event</th>
                    <th className="py-3 px-4 text-right">Nominal</th>
                    <th className="py-3 px-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-slate-900 truncate max-w-[180px]">
                          {order.buyerName || 'Pembeli'}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          #{order.id.slice(0, 8).toUpperCase()} • {formatDateTime(order.createdAt)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-700 truncate max-w-[200px]">
                          {order.eventTitle || '-'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                        {formatRupiah(order.totalAmount)}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getOrderStatusBadge(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right 5 cols: Prioritized / Top Events */}
        <div className="xl:col-span-5 bg-white border border-slate-200/90 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden flex flex-col">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#08B4B5]" />
                Event Prioritas &amp; Okupansi
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Antrean moderasi dan performa penjualan tiket
              </p>
            </div>
            <Link
              href="/events"
              className="text-xs font-bold text-[#08B4B5] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              Kelola <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {prioritizedEvents.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              Belum ada event terdaftar.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {prioritizedEvents.map((ev) => {
                const pct =
                  ev.quota > 0 ? Math.min(100, Math.round(((ev.ticketsSold || 0) / ev.quota) * 100)) : 0;
                return (
                  <div key={ev.id} className="p-4 sm:px-6 hover:bg-slate-50/70 transition-colors space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 truncate">{ev.title}</h4>
                        <p className="text-[11px] text-slate-500 truncate">
                          {ev.organizerName} • {ev.location}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase shrink-0 ${getEventStatusBadge(
                          ev.status
                        )}`}
                      >
                        {ev.status === 'pending_approval' ? 'Review' : ev.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#08B4B5]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono font-bold text-slate-600 shrink-0">
                        {ev.ticketsSold || 0}/{ev.quota || 0} ({pct}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Governance Row: Recent Organizers + Audit Log Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left 7 cols: Organizers */}
        <div className="xl:col-span-7 bg-white border border-slate-200/90 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#08B4B5]" />
                Organizer Terdaftar Terbaru
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Partner EO terbaru beserta paket langganan &amp; jumlah event
              </p>
            </div>
            <Link
              href="/organizers"
              className="text-xs font-bold text-[#08B4B5] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              Semua Organizer <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrganizers.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              Belum ada organizer terdaftar.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentOrganizers.map((org) => (
                <Link
                  key={org.id}
                  href={`/organizers/${org.id}`}
                  className="p-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center uppercase shrink-0 border border-slate-200">
                      {org.name?.[0] || 'E'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{org.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{org.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 uppercase font-mono">
                      {org.plan} • {org.eventCount} event
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                        org.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : org.status === 'pending'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {org.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right 5 cols: Recent Audit Log */}
        <div className="xl:col-span-5 bg-white border border-slate-200/90 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <History className="w-4 h-4 text-[#08B4B5]" />
                Log Aktivitas Admin
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Rekam jejak tindakan administratif terakhir
              </p>
            </div>
            <Link
              href="/audit-log"
              className="text-xs font-bold text-[#08B4B5] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              Audit Log <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentLogs.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              Belum ada aktivitas admin terekam.
            </div>
          ) : (
            <div className="p-5 space-y-4">
              {recentLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#08B4B5] mt-1.5 shrink-0" />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-teal-50 text-[#0f766e] border border-teal-200/60 truncate">
                        {log.action}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0">
                        {formatDateTime(log.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-800 truncate">{log.target}</p>
                    <p className="text-[11px] text-slate-400 truncate">Oleh {log.adminEmail}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
