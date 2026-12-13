'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { downloadApiFile } from '@/lib/download-file';
import {
  Download,
  FileSpreadsheet,
  QrCode,
  Users,
  Banknote,
  Sparkles,
  Loader2,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Breadcrumb } from '@/components/ui/breadcrumb';

export default function EventExportHubPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params?.id as string;

  const [generatingWristbands, setGeneratingWristbands] = useState(false);
  const [downloadingSection, setDownloadingSection] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  const handleGenerateWristbands = async () => {
    try {
      setGeneratingWristbands(true);
      const res = await apiClient.post(
        `/organizer/events/${eventId}/tickets/generate-wristband-codes`,
      );
      setSuccessMsg(res.data?.message || 'Kode gelang berhasil di-generate!');
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Gagal generate wristband');
    } finally {
      setGeneratingWristbands(false);
    }
  };

  const handleDownload = async (
    type: 'participants' | 'orders' | 'attendance' | 'finance' | 'wristband',
    format: 'excel' | 'csv' = 'excel',
  ) => {
    const key = `${type}-${format}`;
    try {
      setDownloadingSection(key);
      let endpoint = '';
      let defaultFilename = `export-${type}-${eventId}.${format === 'excel' ? 'xlsx' : 'csv'}`;

      if (type === 'participants') {
        endpoint = `/organizer/events/${eventId}/export/participants-excel`;
        defaultFilename = `data-pengunjung-${eventId}.xlsx`;
      } else if (type === 'orders') {
        endpoint =
          format === 'excel'
            ? `/organizer/events/${eventId}/export/orders-excel`
            : `/organizer/events/${eventId}/export/orders?format=csv`;
      } else if (type === 'attendance') {
        endpoint =
          format === 'excel'
            ? `/organizer/events/${eventId}/export/attendance-excel`
            : `/organizer/events/${eventId}/export/attendance?format=csv`;
      } else if (type === 'finance') {
        endpoint =
          format === 'excel'
            ? `/organizer/events/${eventId}/export/financial-summary-excel`
            : `/organizer/events/${eventId}/export/financial-summary?format=csv`;
      } else if (type === 'wristband') {
        endpoint = `/organizer/events/${eventId}/tickets/wristband-export`;
        defaultFilename = `wristbands-${eventId}.csv`;
      }

      await downloadApiFile(endpoint, defaultFilename);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Gagal mengunduh laporan');
    } finally {
      setDownloadingSection(null);
    }
  };

  const exportCards = [
    {
      id: 'orders',
      title: 'Rekap Semua Pesanan (Orders)',
      icon: FileSpreadsheet,
      color: 'text-[#08B4B5] bg-teal-50 border-[#08B4B5]/20',
      description:
        'Seluruh histori transaksi pembeli: ID order, email, nama peserta, nomor kontak, kategori tiket, kota, total bayar, dan status.',
      buttonText: 'Download CSV Pesanan',
    },
    {
      id: 'attendance',
      title: 'Laporan Kehadiran (Attendance)',
      icon: Users,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
      description:
        'Data penonton hadir dan belum hadir: ID tiket, waktu scan check-in, identitas staf scanner, kode gelang, dan status blokir.',
      buttonText: 'Download CSV Kehadiran',
    },
    {
      id: 'finance',
      title: 'Ringkasan Keuangan (Financial)',
      icon: Banknote,
      color: 'text-amber-600 bg-amber-50 border-amber-200',
      description:
        'Rekapitulasi total pendapatan tiket online, kas tunai on-site, total diskon voucher yang terpakai, dan gross sales.',
      buttonText: 'Download CSV Keuangan',
    },
    {
      id: 'wristband',
      title: 'Data Kode Gelang (Wristbands)',
      icon: QrCode,
      color: 'text-[#08B4B5] bg-teal-50 border-[#08B4B5]/20',
      description:
        'Daftar kode wristband unik yang siap dicetak ke gelang barcode fisik untuk penukaran tiket di meja registrasi.',
      buttonText: 'Download CSV Wristband',
    },
  ];

  const breadcrumbs = [
    { label: 'Daftar Event', href: '/dashboard/events' },
    { label: 'Pusat Rekap & Export' },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Breadcrumbs */}
      <Breadcrumb items={breadcrumbs} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5 tracking-tight">
            <Download className="h-6 w-6 text-[#08B4B5]" />
            Pusat Rekap Data & Export Laporan
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Unduh laporan lengkap aktivitas tiket, kehadiran penonton, kas tunai, dan kode gelang dalam format CSV/Excel.
          </p>
        </div>

        <Button
          onClick={() => router.push('/dashboard/events')}
          variant="outline"
          className="border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl gap-1.5 cursor-pointer text-xs font-bold self-start sm:self-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali</span>
        </Button>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs flex items-center gap-2 font-medium">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Batch Wristband Generator Banner */}
      <div className="p-6 bg-white border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#08B4B5] bg-teal-50 px-2.5 py-0.5 rounded-full border border-[#08B4B5]/20 inline-block mb-1.5">
            Persiapan Gelang Fisik On-site
          </span>
          <h3 className="text-base font-bold text-slate-900">
            Generate Kode Wristband Batch untuk Tiket
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Otomatis berikan kode 6-8 digit alphanumeric untuk seluruh tiket yang belum memiliki kode gelang.
          </p>
        </div>

        <button
          onClick={handleGenerateWristbands}
          disabled={generatingWristbands}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#08B4B5] hover:bg-[#079b9c] text-white rounded-xl text-xs font-bold transition shadow-sm shrink-0 cursor-pointer disabled:opacity-50 border-0"
        >
          {generatingWristbands ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          <span>Generate Kode Gelang Sekarang</span>
        </button>
      </div>

      {/* Featured Participants Excel Export Banner */}
      <div className="p-6 bg-gradient-to-br from-teal-50/80 via-white to-white border border-[#08B4B5]/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#08B4B5] bg-teal-50 px-2.5 py-0.5 rounded-full border border-[#08B4B5]/20 inline-block mb-1.5">
            Format Excel (.xlsx) Terstruktur
          </span>
          <h3 className="text-base font-bold text-slate-900">
            Data Pengunjung & Pembeli Lengkap per User
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl leading-relaxed">
            Berisi Nama Pengunjung, Email, Tanggal Lahir, Jenis Kelamin, No Faktur, Tiket, Booking ID, Penjual, Tanggal Transaksi, Nomor Telepon, <code className="text-[11px] bg-slate-100 px-1 rounded">phone_number_only</code>, <code className="text-[11px] bg-slate-100 px-1 rounded">country_code</code>, Harga Pembelian per user, dan Status/Aksi.
          </p>
        </div>

        <button
          onClick={() => handleDownload('participants', 'excel')}
          disabled={downloadingSection === 'participants-excel'}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#08B4B5] hover:bg-[#079b9c] text-white rounded-xl text-xs font-bold transition shadow-sm shrink-0 cursor-pointer disabled:opacity-50 border-0"
        >
          {downloadingSection === 'participants-excel' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileSpreadsheet className="h-4 w-4" />
          )}
          <span>Download Excel Pengunjung (.xlsx)</span>
        </button>
      </div>

      {/* Export Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {exportCards.map((card) => {
          const Icon = card.icon;
          const isDownloadingExcel = downloadingSection === `${card.id}-excel`;
          const isDownloadingCsv = downloadingSection === `${card.id}-csv`;
          const supportsExcel = card.id !== 'wristband';

          return (
            <div
              key={card.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-300 transition shadow-sm"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className={`p-2.5 rounded-xl border ${card.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{card.title}</h3>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mb-6">
                  {card.description}
                </p>
              </div>

              <div className={supportsExcel ? 'grid grid-cols-2 gap-2.5' : ''}>
                {supportsExcel && (
                  <button
                    onClick={() => handleDownload(card.id as any, 'excel')}
                    disabled={isDownloadingExcel || isDownloadingCsv}
                    className="w-full py-2.5 bg-[#08B4B5] hover:bg-[#079b9c] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 border-0 shadow-sm"
                  >
                    {isDownloadingExcel ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileSpreadsheet className="h-4 w-4" />
                    )}
                    <span>Excel (.xlsx)</span>
                  </button>
                )}

                <button
                  onClick={() => handleDownload(card.id as any, 'csv')}
                  disabled={isDownloadingExcel || isDownloadingCsv}
                  className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isDownloadingCsv ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#08B4B5]" />
                  ) : (
                    <Download className="h-4 w-4 text-slate-500" />
                  )}
                  <span>{supportsExcel ? 'CSV' : card.buttonText}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
