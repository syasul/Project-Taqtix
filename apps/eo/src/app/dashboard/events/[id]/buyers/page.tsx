'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Loader2, Download, Search, Users, Phone, Mail, Calendar, FileSpreadsheet } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { apiClient } from '@/lib/api-client';
import { downloadApiFile } from '@/lib/download-file';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { toast } from 'sonner';

interface BuyerItem {
  ticketCategory: string;
  qty: number;
  price: number;
}

interface BuyerRecord {
  orderId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  totalAmount: number;
  purchaseDate: string;
  items: BuyerItem[];
}

interface ParticipantRowRecord {
  namaPengunjung: string;
  emailPengunjung: string;
  tanggalLahir: string;
  jenisKelamin: string;
  noFaktur: string;
  tiket: string;
  bookingId: string;
  penjual: string;
  tanggalTransaksi: string;
  nomorTelepon: string;
  phoneNumberOnly: string;
  countryCode: string;
  hargaPembelian: number;
  aksi: string;
}

export default function BuyersDatabasePage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params?.id as string;

  const [viewMode, setViewMode] = useState<'participants' | 'orders'>('participants');
  const [search, setSearch] = useState('');
  const [exporting, setExporting] = useState(false);

  // Fetch Buyers List (Per Order)
  const { data: buyersList, isLoading: loadingOrders, error: ordersError } = useQuery({
    queryKey: ['event-buyers', eventId],
    queryFn: async () => {
      const res = await apiClient.get(`/organizer/events/${eventId}/buyers`);
      return res.data?.data as BuyerRecord[];
    },
    enabled: !!eventId,
  });

  // Fetch Participants List (Per Ticket / User, mendukung 1 email >1 tiket dengan data berbeda)
  const { data: participantsData, isLoading: loadingParticipants, error: participantsError } = useQuery({
    queryKey: ['event-participants-data', eventId],
    queryFn: async () => {
      const res = await apiClient.get(`/organizer/events/${eventId}/export/participants-data`);
      return res.data?.data as {
        rows: ParticipantRowRecord[];
        summary: { totalParticipants: number; uniqueEmails: number; totalRevenue: number };
      };
    },
    enabled: !!eventId,
  });

  const buyers = buyersList || [];
  const participants = participantsData?.rows || [];
  const isLoading = viewMode === 'participants' ? loadingParticipants : loadingOrders;
  const error = viewMode === 'participants' ? participantsError : ordersError;

  const normalizedQuery = search.trim().toLowerCase();

  const filteredParticipants = participants.filter((p) => {
    if (!normalizedQuery) return true;
    return (
      p.namaPengunjung.toLowerCase().includes(normalizedQuery) ||
      p.emailPengunjung.toLowerCase().includes(normalizedQuery) ||
      p.noFaktur.toLowerCase().includes(normalizedQuery) ||
      p.bookingId.toLowerCase().includes(normalizedQuery) ||
      p.nomorTelepon.toLowerCase().includes(normalizedQuery) ||
      p.tiket.toLowerCase().includes(normalizedQuery)
    );
  });

  const filteredBuyers = buyers.filter(
    (b) =>
      b.buyerName.toLowerCase().includes(normalizedQuery) ||
      b.buyerEmail.toLowerCase().includes(normalizedQuery) ||
      b.buyerPhone.includes(search)
  );

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      await downloadApiFile(
        `/organizer/events/${eventId}/export/participants-excel`,
        `data-pengunjung-${eventId}.xlsx`,
      );
      toast.success('Data pengunjung berhasil di-export ke Excel (.xlsx)!');
    } catch (err) {
      console.error(err);
      toast.error('Gagal mengekspor data pengunjung ke Excel.');
    } finally {
      setExporting(false);
    }
  };

  // Export to CSV safely using axios blob + client-side link click
  const handleExportCsv = async () => {
    setExporting(true);
    try {
      await downloadApiFile(
        `/organizer/events/${eventId}/buyers/export`,
        `buyers-event-${eventId}.csv`,
      );
      toast.success('Database buyer berhasil di-export ke CSV!');
    } catch (err) {
      console.error(err);
      toast.error('Gagal mengekspor data buyer ke CSV.');
    } finally {
      setExporting(false);
    }
  };

  const breadcrumbs = [
    { label: 'Daftar Event', href: '/dashboard/events' },
    { label: 'Database Pengunjung & Pembeli' },
  ];

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Breadcrumbs */}
      <Breadcrumb items={breadcrumbs} />

      {/* Top Navigation */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#08B4B5]" />
            Database Pengunjung & Pembeli Tiket
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Lihat detail setiap peserta per tiket (termasuk 1 email dengan banyak tiket & data berbeda) dan download format Excel.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(participants.length > 0 || buyers.length > 0) && (
            <>
              <Button
                onClick={handleExportExcel}
                disabled={exporting}
                className="bg-[#08B4B5] hover:bg-[#079b9c] text-white rounded-xl gap-2 font-bold cursor-pointer text-xs py-2.5 px-4 shadow-sm active:scale-[0.98] border-0"
              >
                {exporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileSpreadsheet className="h-4 w-4" />
                )}
                <span>Download Excel (.xlsx)</span>
              </Button>
              <Button
                onClick={handleExportCsv}
                disabled={exporting}
                variant="outline"
                className="border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl gap-2 font-bold cursor-pointer text-xs py-2.5 px-4 shadow-sm active:scale-[0.98]"
              >
                <Download className="h-4 w-4 text-slate-500" />
                <span>CSV</span>
              </Button>
            </>
          )}
          <Button
            onClick={() => router.push('/dashboard/events')}
            variant="outline"
            className="border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl gap-1.5 cursor-pointer text-xs font-bold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali</span>
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {/* Filter & View Mode Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama pengunjung, email, booking ID, no faktur, telepon..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-[#08B4B5] focus:outline-none text-xs shadow-xs transition"
            />
          </div>

          <div className="inline-flex items-center p-1 bg-slate-100 border border-slate-200 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('participants')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === 'participants'
                  ? 'bg-white text-[#08B4B5] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Per Pengunjung ({participants.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('orders')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewMode === 'orders'
                  ? 'bg-white text-[#08B4B5] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Per Transaksi ({buyers.length})
            </button>
          </div>
        </div>

        {/* Database Table */}
        <Card className="bg-white border-slate-200 overflow-hidden shadow-sm rounded-2xl">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center items-center py-24">
                <Loader2 className="h-8 w-8 text-[#08B4B5] animate-spin" />
              </div>
            ) : error ? (
              <div className="text-center py-12 text-rose-500 text-xs">
                Gagal memuat database pengunjung.
              </div>
            ) : viewMode === 'participants' ? (
              filteredParticipants.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-xs">
                  Tidak ada data pengunjung ditemukan.
                </div>
              ) : (
                <div className="overflow-x-auto text-xs">
                  <Table className="min-w-[1400px]">
                    <TableHeader className="bg-slate-50 border-b border-slate-200">
                      <TableRow className="border-b border-slate-200">
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap">Nama Pengunjung</TableHead>
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap">Email Pengunjung</TableHead>
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap">Tanggal Lahir</TableHead>
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap">Jenis Kelamin</TableHead>
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap">No Faktur</TableHead>
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap">Tiket</TableHead>
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap">Booking ID</TableHead>
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap">Penjual</TableHead>
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap">Tanggal Transaksi</TableHead>
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap">Nomor Telepon</TableHead>
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap">phone_number_only</TableHead>
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap">country_code</TableHead>
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap text-right">Harga Pembelian</TableHead>
                        <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredParticipants.map((p) => (
                        <TableRow key={p.bookingId} className="border-b border-slate-100 hover:bg-slate-50/70 transition">
                          <TableCell className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">{p.namaPengunjung}</TableCell>
                          <TableCell className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{p.emailPengunjung || '-'}</TableCell>
                          <TableCell className="py-3.5 px-4 text-slate-600 font-mono whitespace-nowrap">{p.tanggalLahir}</TableCell>
                          <TableCell className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{p.jenisKelamin}</TableCell>
                          <TableCell className="py-3.5 px-4 font-mono text-[11px] text-slate-600 whitespace-nowrap">{p.noFaktur}</TableCell>
                          <TableCell className="py-3.5 px-4 font-medium text-slate-800 whitespace-nowrap">{p.tiket}</TableCell>
                          <TableCell className="py-3.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">{p.bookingId}</TableCell>
                          <TableCell className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{p.penjual}</TableCell>
                          <TableCell className="py-3.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">{p.tanggalTransaksi}</TableCell>
                          <TableCell className="py-3.5 px-4 font-mono text-slate-700 whitespace-nowrap">{p.nomorTelepon || '-'}</TableCell>
                          <TableCell className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap">{p.phoneNumberOnly || '-'}</TableCell>
                          <TableCell className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap">{p.countryCode || '-'}</TableCell>
                          <TableCell className="py-3.5 px-4 font-mono font-bold text-slate-900 text-right whitespace-nowrap">
                            {p.hargaPembelian.toLocaleString('id-ID', {
                              style: 'currency',
                              currency: 'IDR',
                              minimumFractionDigits: 0,
                            })}
                          </TableCell>
                          <TableCell className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.aksi === 'Sudah Check-In'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : p.aksi === 'Diblokir'
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                  : 'bg-teal-50 text-[#08B4B5] border border-[#08B4B5]/20'
                            }`}>
                              {p.aksi}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )
            ) : filteredBuyers.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-xs">
                Tidak ada data pembeli ditemukan.
              </div>
            ) : (
              <div className="overflow-x-auto text-xs">
                <Table className="min-w-full">
                  <TableHeader className="bg-slate-50 border-b border-slate-200">
                    <TableRow className="border-b border-slate-200">
                      <TableHead className="py-3.5 px-6 text-slate-500 font-bold uppercase text-[10px] tracking-wider">Pembeli</TableHead>
                      <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider">Detail Pembelian</TableHead>
                      <TableHead className="py-3.5 px-4 text-slate-500 font-bold uppercase text-[10px] tracking-wider">Total Belanja</TableHead>
                      <TableHead className="py-3.5 px-6 text-slate-500 font-bold uppercase text-[10px] tracking-wider">Waktu Pembelian</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBuyers.map((buyer) => {
                      const formattedDate = format(new Date(buyer.purchaseDate), 'd MMM yyyy, HH:mm', {
                        locale: localeId,
                      });

                      return (
                        <TableRow key={buyer.orderId} className="border-b border-slate-100 hover:bg-slate-50/70 transition">
                          <TableCell className="py-4 px-6">
                            <div className="flex flex-col space-y-1">
                              <span className="font-bold text-slate-900 text-xs">{buyer.buyerName}</span>
                              <span className="flex items-center gap-1 text-[11px] text-slate-500">
                                <Mail className="h-3 w-3 text-slate-400" />
                                <span>{buyer.buyerEmail}</span>
                              </span>
                              <span className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                                <Phone className="h-3 w-3 text-slate-400" />
                                <span>{buyer.buyerPhone || '-'}</span>
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-4 px-4">
                            <div className="flex flex-col space-y-1">
                              {buyer.items.map((item, idx) => (
                                <span key={idx} className="font-medium text-slate-700">
                                  {item.ticketCategory} x {item.qty}
                                </span>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="py-4 px-4 font-mono font-bold text-slate-900">
                            {buyer.totalAmount.toLocaleString('id-ID', {
                              style: 'currency',
                              currency: 'IDR',
                              minimumFractionDigits: 0,
                            })}
                          </TableCell>
                          <TableCell className="py-4 px-6 text-[11px] text-slate-500 font-mono">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-slate-400" />
                              <span>{formattedDate} WIB</span>
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
