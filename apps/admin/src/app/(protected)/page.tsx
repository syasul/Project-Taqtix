'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';
import Link from 'next/link';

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
    publishedEvents: number;
    platformRevenue: number;
    feesCollected: number;
    pendingApprovals: number;
    pendingSettlements: number;
  };
  recentSales: SalesBucket[];
  weeklySales?: SalesBucket[];
  monthlySales?: SalesBucket[];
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

const formatRupiah = (value?: number | null) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value || 0);
};

const formatShortIdr = (val: number) => {
  if (val >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(1)}M`;
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(val % 1_000_000 === 0 ? 0 : 1)}jt`;
  if (val >= 1_000) return `${Math.round(val / 1_000)}rb`;
  return `Rp ${val}`;
};

type ChartMode = 'combo' | 'bar' | 'line';
type PeriodMode = 'weekly' | 'monthly';

export default function DashboardPage() {
  const [chartMode, setChartMode] = useState<ChartMode>('combo');
  const [periodMode, setPeriodMode] = useState<PeriodMode>('weekly');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const { data, isLoading, error } = useQuery<DashboardData>({
    queryKey: ['admin-dashboard'],
    queryFn: () => api.get<DashboardData>('/admin/dashboard'),
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-10 h-10 border-4 border-[#08B4B5]/20 border-t-[#08B4B5] rounded-full animate-spin" />
        <p className="text-slate-500 text-sm font-medium">Memuat data ringkasan platform...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm max-w-2xl">
        Gagal memuat dashboard. Silakan periksa koneksi atau coba beberapa saat lagi.
      </div>
    );
  }

  const rawData: any = data || {};
  const metrics = rawData.metrics || {
    activeOrganizers: rawData.activeOrganizers || 0,
    publishedEvents: rawData.publishedEvents || 0,
    platformRevenue: rawData.totalRevenue || rawData.platformRevenue || 0,
    feesCollected: rawData.platformFee || rawData.feesCollected || 0,
    pendingApprovals: rawData.pendingApprovals || 0,
    pendingSettlements: rawData.pendingSettlements || 0,
  };

  // Data 100% real dari backend (agregasi tabel Order status PAID)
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
      desc: 'Penyelenggara terverifikasi',
      icon: Users,
      accentClass: 'border-l-4 border-l-[#08B4B5]',
      iconColor: 'bg-teal-50 text-[#08B4B5] border-[#08B4B5]/20',
    },
    {
      title: 'Event Berlangsung',
      value: metrics.publishedEvents ?? 0,
      desc: 'Event aktif dipublikasikan',
      icon: Calendar,
      accentClass: 'border-l-4 border-l-emerald-600',
      iconColor: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    },
    {
      title: 'Volume Penjualan',
      value: formatRupiah(metrics.platformRevenue),
      desc: 'Gross GMV tiket terjual',
      icon: DollarSign,
      accentClass: 'border-l-4 border-l-blue-600',
      iconColor: 'bg-blue-50 text-blue-600 border-blue-100',
    },
    {
      title: 'Revenue Platform',
      value: formatRupiah(metrics.feesCollected),
      desc: 'Biaya admin platform (5%)',
      icon: Percent,
      accentClass: 'border-l-4 border-l-amber-500',
      iconColor: 'bg-amber-50 text-amber-600 border-amber-100',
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

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
          Ringkasan Platform
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-semibold">
          Pantau indikator kinerja utama (KPI), persetujuan baru, dan alur perputaran dana.
        </p>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cardList.map((card, idx) => (
          <div
            key={idx}
            className={`p-6 border border-slate-200 bg-white rounded-2xl shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between h-44 group ${card.accentClass}`}
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-slate-500 transition-colors">
                {card.title}
              </span>
              <div
                className={`p-2.5 rounded-xl border transition-transform duration-200 group-hover:scale-105 ${card.iconColor}`}
              >
                <card.icon className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="text-2xl font-black tracking-tight text-slate-900 mt-2">
                {card.value}
              </div>
              <span className="text-xs text-slate-400 block mt-1.5 font-medium">{card.desc}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Action Alerts Section */}
      {(metrics.pendingApprovals > 0 || metrics.pendingSettlements > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {metrics.pendingApprovals > 0 && (
            <div className="p-5 sm:p-6 bg-white border border-amber-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
              <div className="flex gap-4">
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-600 rounded-xl shrink-0">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Approval Organizer Menunggu
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Terdapat{' '}
                    <strong className="text-slate-800">
                      {metrics.pendingApprovals} organizer baru
                    </strong>{' '}
                    yang memerlukan peninjauan lisensi untuk mulai mempublikasikan event.
                  </p>
                </div>
              </div>
              <Link
                href="/organizers"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition-colors shrink-0 shadow-xs cursor-pointer"
              >
                Tinjau
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {metrics.pendingSettlements > 0 && (
            <div className="p-5 sm:p-6 bg-white border border-rose-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
              <div className="flex gap-4">
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl shrink-0">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Pencairan Dana Pending</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Terdapat{' '}
                    <strong className="text-slate-800">
                      {metrics.pendingSettlements} settlement event selesai
                    </strong>{' '}
                    yang memerlukan verifikasi transfer manual.
                  </p>
                </div>
              </div>
              <Link
                href="/settlements"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition-colors shrink-0 shadow-xs cursor-pointer"
              >
                Tinjau
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* GRAFIK KOMBINASI BATANG DAN GARIS (100% DATA REAL DATABASE) */}
      {/* ============================================================== */}
      <div className="p-6 sm:p-8 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-6">
        {/* Chart Header: Title, Period Switcher, and Chart Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 uppercase tracking-tight flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#08B4B5]" />
              Tren Pendapatan & Volume Transaksi
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">
              Data real-time transaksi lunas (PAID) —{' '}
              {periodMode === 'weekly' ? '4 pekan terakhir' : '6 bulan terakhir'}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Period Switcher (Mingguan / Bulanan) */}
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

            {/* Chart Type Switcher */}
            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setChartMode('combo')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  chartMode === 'combo'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Tampilkan grafik kombinasi batang dan garis"
              >
                <Layers className="w-3.5 h-3.5 text-[#08B4B5]" />
                <span>Kombinasi</span>
              </button>

              <button
                type="button"
                onClick={() => setChartMode('bar')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  chartMode === 'bar'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Tampilkan hanya grafik batang"
              >
                <BarChart3 className="w-3.5 h-3.5 text-[#08B4B5]" />
                <span>Batang</span>
              </button>

              <button
                type="button"
                onClick={() => setChartMode('line')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  chartMode === 'line'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Tampilkan hanya grafik garis"
              >
                <LineChart className="w-3.5 h-3.5 text-[#08B4B5]" />
                <span>Garis</span>
              </button>
            </div>
          </div>
        </div>

        {/* Legend Row */}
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

        {/* Chart Canvas Area */}
        <div className="relative w-full h-80 pt-6">
          {/* Y-Axis Horizontal Grid Lines */}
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

          {/* Chart Plot Area */}
          <div className="relative h-[240px] ml-16 mr-4">
            {/* 1. LAYER GRAFIK BATANG (BARS) */}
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
                    {/* Hover Tooltip Popup */}
                    {isHovered && (
                      <div className="absolute -top-20 z-30 min-w-[175px] px-3.5 py-2.5 rounded-xl bg-slate-900 text-white text-xs shadow-xl border border-slate-800 space-y-0.5 animate-in fade-in zoom-in-95 duration-150">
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

                    {/* Bar Pillar */}
                    <div
                      className={`w-full max-w-[52px] rounded-t-xl transition-all duration-300 relative flex flex-col justify-end ${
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

            {/* 2. LAYER GRAFIK GARIS (SVG LINE & GLOW AREA) */}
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

                {/* Translucent Area Fill Under Curve */}
                <path d={areaPath} fill="url(#chartLineGrad)" />

                {/* Smooth Gradient Line */}
                <path
                  d={linePath}
                  fill="none"
                  stroke="#08B4B5"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Interactive Points on Line */}
                {svgPoints.map((pt: SvgPointItem, idx: number) => {
                  const isHovered = hoveredIdx === idx;
                  return (
                    <g key={idx}>
                      {isHovered && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="10"
                          fill="#08B4B5"
                          opacity="0.3"
                        />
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

          {/* X-Axis Labels */}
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

        {/* Bottom Metric Highlights Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Total Volume ({periodMode === 'weekly' ? '4 Pekan' : '6 Bulan'})
            </span>
            <div className="text-base font-extrabold text-slate-900 mt-1">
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
            <div className="text-base font-extrabold text-slate-900 mt-1">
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
    </div>
  );
}
