'use client';

import React, { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Loader2,
  TrendingUp,
  DollarSign,
  Ticket,
  BarChart3,
  Award,
  CalendarX,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SalesAnalyticsPage() {
  const params = useParams();
  const eventId = params?.id as string;
  const [dateRange, setDateRange] = useState<'7d' | '30d' | 'all'>('30d');

  const { data: analyticsResponse, isLoading } = useQuery({
    queryKey: ['sales-analytics', eventId],
    queryFn: async () => {
      const res = await apiClient.get(`/organizer/events/${eventId}/analytics/sales`);
      return res.data?.data;
    },
    enabled: !!eventId,
  });

  const salesData = analyticsResponse || { byCategory: [], byDay: [] };

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(val || 0);

  const filteredDailyData = useMemo(() => {
    const daily = salesData.byDay || [];
    if (dateRange === '7d') return daily.slice(-7);
    if (dateRange === '30d') return daily.slice(-30);
    return daily;
  }, [salesData.byDay, dateRange]);

  const totalRevenue = useMemo(
    () => (filteredDailyData || []).reduce((acc: number, curr: any) => acc + (curr.revenue || 0), 0),
    [filteredDailyData]
  );

  const allTimeRevenue = useMemo(
    () => (salesData.byDay || []).reduce((acc: number, curr: any) => acc + (curr.revenue || 0), 0),
    [salesData.byDay]
  );

  const totalTickets = useMemo(
    () =>
      (salesData.byCategory || []).reduce(
        (acc: number, curr: any) => acc + (curr.ticketsSold || curr.qty || 0),
        0
      ),
    [salesData.byCategory]
  );

  const avgTicketPrice = totalTickets > 0 ? Math.round(allTimeRevenue / totalTickets) : 0;

  const topCategory = useMemo(() => {
    const cats = [...(salesData.byCategory || [])];
    cats.sort((a: any, b: any) => (b.ticketsSold || 0) - (a.ticketsSold || 0));
    return cats[0] || null;
  }, [salesData.byCategory]);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2 tracking-tight">
            <TrendingUp className="h-5 w-5 text-[#08B4B5]" />
            Laporan Analitik Penjualan
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pantau pergerakan omzet harian dan distribusi volume tiket per kategori.
          </p>
        </div>

        {/* Date Range Toggle */}
        <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200 self-start sm:self-auto shrink-0">
          {[
            { id: '7d', label: '7 Hari Terakhir' },
            { id: '30d', label: '30 Hari Terakhir' },
            { id: 'all', label: 'Semua Waktu' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setDateRange(item.id as '7d' | '30d' | 'all')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap',
                dateRange === item.id
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center space-y-3 bg-white border border-slate-200/90 rounded-2xl">
          <Loader2 className="h-8 w-8 text-[#08B4B5] animate-spin" />
          <span className="text-xs font-semibold text-slate-400">Menghitung data penjualan...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 4 KPI Cards (Fixed horizontal alignment with top accent bars) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="relative overflow-hidden bg-white border border-slate-200/90 rounded-2xl shadow-2xs p-5 flex items-start justify-between gap-3">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400" />
              <div className="min-w-0 pt-1">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Omzet Periode Ini
                </p>
                <div className="text-2xl font-extrabold text-slate-900 font-mono mt-1.5 tabular-nums truncate">
                  {formatRupiah(totalRevenue)}
                </div>
                <span className="text-[11px] text-slate-400 font-medium mt-1 block">
                  Total akumulatif: {formatRupiah(allTimeRevenue)}
                </span>
              </div>
              <div className="w-10 h-10 bg-emerald-50 border border-emerald-200/70 text-emerald-600 rounded-xl flex items-center justify-center shrink-0 mt-1">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>

            <div className="relative overflow-hidden bg-white border border-slate-200/90 rounded-2xl shadow-2xs p-5 flex items-start justify-between gap-3">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#08B4B5] to-cyan-400" />
              <div className="min-w-0 pt-1">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Total Tiket Terjual
                </p>
                <div className="text-2xl font-extrabold text-slate-900 font-mono mt-1.5 tabular-nums">
                  {totalTickets.toLocaleString('id-ID')}{' '}
                  <span className="text-xs font-semibold text-slate-400 font-sans">Tiket</span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium mt-1 block">
                  {(salesData.byCategory || []).length} kategori tiket aktif
                </span>
              </div>
              <div className="w-10 h-10 bg-teal-50 border border-teal-200/70 text-[#08B4B5] rounded-xl flex items-center justify-center shrink-0 mt-1">
                <Ticket className="h-5 w-5" />
              </div>
            </div>

            <div className="relative overflow-hidden bg-white border border-slate-200/90 rounded-2xl shadow-2xs p-5 flex items-start justify-between gap-3">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-400" />
              <div className="min-w-0 pt-1">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Rata-Rata Harga Tiket
                </p>
                <div className="text-2xl font-extrabold text-slate-900 font-mono mt-1.5 tabular-nums">
                  {formatRupiah(avgTicketPrice)}
                </div>
                <span className="text-[11px] text-slate-400 font-medium mt-1 block">
                  Per tiket terverifikasi lunas
                </span>
              </div>
              <div className="w-10 h-10 bg-blue-50 border border-blue-200/70 text-blue-600 rounded-xl flex items-center justify-center shrink-0 mt-1">
                <BarChart3 className="h-5 w-5" />
              </div>
            </div>

            <div className="relative overflow-hidden bg-white border border-slate-200/90 rounded-2xl shadow-2xs p-5 flex items-start justify-between gap-3">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-orange-400" />
              <div className="min-w-0 pt-1">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Kategori Terlaris
                </p>
                <div className="text-lg font-extrabold text-slate-900 mt-1.5 truncate">
                  {topCategory && (topCategory.ticketsSold || 0) > 0
                    ? topCategory.categoryName
                    : 'Belum ada'}
                </div>
                <span className="text-[11px] text-slate-400 font-medium mt-1 block">
                  {topCategory && (topCategory.ticketsSold || 0) > 0
                    ? `${topCategory.ticketsSold} tiket terjual`
                    : 'Menunggu penjualan pertama'}
                </span>
              </div>
              <div className="w-10 h-10 bg-amber-50 border border-amber-200/70 text-amber-600 rounded-xl flex items-center justify-center shrink-0 mt-1">
                <Award className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* 12-Col Analytics Charts Row */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            {/* Daily Trend AreaChart (7 cols) */}
            <div className="xl:col-span-7 bg-white border border-slate-200/90 p-6 rounded-2xl shadow-2xs flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Tren Penjualan Harian</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Pergerakan nilai transaksi masuk (
                    {dateRange === '7d' ? '7 hari' : dateRange === '30d' ? '30 hari' : 'semua'})
                  </p>
                </div>
                <span className="text-[10px] font-bold text-[#08B4B5] bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200/60 uppercase font-mono shrink-0">
                  Daily Revenue
                </span>
              </div>

              {filteredDailyData.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-xs gap-2.5 bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                  <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                    <CalendarX className="h-5 w-5" />
                  </div>
                  <p className="font-semibold text-slate-600">Belum ada transaksi di rentang waktu ini</p>
                  <p className="text-[11px] text-slate-400">
                    Grafik otomatis terisi begitu ada pembelian tiket lunas.
                  </p>
                </div>
              ) : (
                <div className="h-64 w-full text-xs font-mono pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={filteredDailyData}>
                      <defs>
                        <linearGradient id="salesDailyGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#08B4B5" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#08B4B5" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis
                        stroke="#94a3b8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) =>
                          `Rp${v >= 1000000 ? `${(v / 1000000).toFixed(0)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v}`
                        }
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#1e293b',
                          borderRadius: '12px',
                          color: '#ffffff',
                          fontSize: '12px',
                        }}
                        labelStyle={{ color: '#2dd4bf', fontWeight: 'bold' }}
                        formatter={(value: any) => [formatRupiah(Number(value)), 'Pendapatan']}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#08B4B5"
                        strokeWidth={3}
                        fill="url(#salesDailyGrad)"
                        dot={{ r: 3, fill: '#08B4B5', stroke: '#ffffff', strokeWidth: 1.5 }}
                        activeDot={{ r: 6 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Category Breakdown BarChart (5 cols) */}
            <div className="xl:col-span-5 bg-white border border-slate-200/90 p-6 rounded-2xl shadow-2xs flex flex-col justify-between space-y-4">
              <div className="pb-3 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900">Tiket Terjual per Kategori</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Perbandingan volume tiket terjual berdasarkan varian kategori
                </p>
              </div>

              {salesData.byCategory.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-xs gap-2.5 bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                  <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                    <Ticket className="h-5 w-5" />
                  </div>
                  <p className="font-semibold text-slate-600">Belum ada penjualan kategori tiket</p>
                  <p className="text-[11px] text-slate-400">
                    Buat kategori tiket atau mulai promosikan halaman event Anda.
                  </p>
                </div>
              ) : (
                <div className="h-64 w-full text-xs font-mono pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesData.byCategory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="categoryName" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#1e293b',
                          borderRadius: '12px',
                          color: '#ffffff',
                          fontSize: '12px',
                        }}
                        labelStyle={{ color: '#2dd4bf', fontWeight: 'bold' }}
                        formatter={(value: any, name: string) => [
                          name === 'revenue' ? formatRupiah(Number(value)) : `${value} Tiket`,
                          name === 'revenue' ? 'Pendapatan' : 'Terjual',
                        ]}
                      />
                      <Bar dataKey="ticketsSold" fill="#08B4B5" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Precision Category Summary Table */}
          {salesData.byCategory.length > 0 && (
            <div className="bg-white border border-slate-200/90 rounded-2xl shadow-2xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Rincian Penjualan per Kategori</h3>
                  <p className="text-[11px] text-slate-400">Volume terjual &amp; kontribusi omzet tiap kategori</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="py-3 px-6">Kategori Tiket</th>
                      <th className="py-3 px-4 text-right">Terjual</th>
                      <th className="py-3 px-6 text-right">Pendapatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {salesData.byCategory.map((cat: any, idx: number) => (
                      <tr key={idx} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-6 font-bold text-slate-900">{cat.categoryName}</td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-700">
                          {(cat.ticketsSold || cat.qty || 0).toLocaleString('id-ID')} tiket
                        </td>
                        <td className="py-3.5 px-6 text-right font-mono font-bold text-emerald-600">
                          {formatRupiah(cat.revenue || 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
