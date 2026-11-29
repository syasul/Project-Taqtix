'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { QRCodeSVG } from 'qrcode.react';
import {
  Calendar,
  MapPin,
  Ticket,
  ShieldAlert,
  ArrowLeft,
  Download,
  User,
  Share2,
  Copy,
  Check,
  Lock,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
  MessageCircle,
  FileText,
  Armchair,
} from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { downloadETicketPdf, downloadInvoicePdf } from '@/lib/ticket-pdf';

interface TicketDetails {
  ticketId: string;
  ticketStatus: 'VALID' | 'CHECKED_IN' | 'CANCELLED' | 'TRANSFER_PENDING';
  ticketCategory: string;
  unitPrice?: number;
  qty?: number;
  seatNumber?: string | null;
  buyerName: string;
  buyerEmail: string;
  buyerPhone?: string | null;
  orderId?: string;
  orderStatus?: string;
  orderTotalAmount?: number;
  orderDiscountAmount?: number;
  orderInternetFee?: number;
  orderCreatedAt?: string;
  paymentProvider?: string | null;
  paymentPaidAt?: string;
  eventTitle: string;
  eventLocation: string;
  eventStartDate: string;
  eventEndDate: string;
  isDateTba?: boolean;
  organizerName: string;
  organizerEmail?: string | null;
  signedQrPayload: string;
  transferCount?: number;
  allowTicketTransfer?: boolean;
}

export default function ETicketPage() {
  const router = useRouter();
  const params = useParams();
  const ticketId = params?.id as string;
  const qrContainerRef = React.useRef<HTMLDivElement>(null);

  const { data: ticketResponse, isLoading, error } = useQuery({
    queryKey: ['public-ticket', ticketId],
    queryFn: async () => {
      const res = await apiClient.get(`/tickets/${ticketId}`);
      return res.data;
    },
    enabled: !!ticketId,
  });

  const ticket: TicketDetails | null = ticketResponse?.data || null;

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator
        .share({
          title: `E-Ticket ${ticket?.eventTitle}`,
          text: `Ini e-ticket untuk ${ticket?.buyerName} di acara ${ticket?.eventTitle}`,
          url: window.location.href,
        })
        .catch(console.error);
    } else {
      if (typeof window !== 'undefined') {
        navigator.clipboard.writeText(window.location.href);
        toast.success('Link e-ticket berhasil disalin ke clipboard!');
      }
    }
  };

  const handleDownloadTicketPdf = () => {
    if (!ticket) return;
    const svgEl = qrContainerRef.current?.querySelector('svg');
    const qrSvgHtml = svgEl ? svgEl.outerHTML : '';
    const opened = downloadETicketPdf(ticket, qrSvgHtml);
    if (!opened) {
      toast.error('Pop-up diblokir browser. Izinkan pop-up untuk menyimpan PDF.');
    }
  };

  const handleDownloadInvoicePdf = () => {
    if (!ticket) return;
    const opened = downloadInvoicePdf(ticket);
    if (!opened) {
      toast.error('Pop-up diblokir browser. Izinkan pop-up untuk menyimpan PDF.');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 space-y-6">
        <Skeleton className="h-8 w-1/3 bg-slate-100 mx-auto" />
        <Skeleton className="h-[480px] w-full bg-slate-100 rounded-3xl" />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="max-w-md mx-auto py-24 px-4 text-center space-y-4">
        <ShieldAlert className="h-16 w-16 text-rose-500 mx-auto" />
        <h2 className="text-2xl font-bold text-slate-900">Tiket Tidak Ditemukan</h2>
        <p className="text-slate-500 text-sm">ID e-ticket tidak valid atau tiket telah dibatalkan.</p>
        <Button onClick={() => router.push('/')} className="bg-[#08B4B5] hover:bg-[#079b9c] text-white rounded-xl cursor-pointer">
          Kembali ke Discovery
        </Button>
      </div>
    );
  }

  const formattedDateRange = `${format(new Date(ticket.eventStartDate), 'd MMMM yyyy, HH:mm', {
    locale: localeId,
  })} WIB`;

  return (
    <div className="max-w-md mx-auto py-12 px-4 sm:px-6 space-y-6">
      {/* Back Button */}
      <div className="flex justify-between items-center">
        <Button
          onClick={() => router.push('/')}
          variant="ghost"
          className="text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl -ml-2 gap-2 cursor-pointer text-xs"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Ke Discovery</span>
        </Button>
        <div className="flex gap-2">
          <Button
            onClick={handleShare}
            variant="outline"
            className="border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl gap-1.5 cursor-pointer text-xs p-2 h-9"
          >
            <Share2 className="h-3.5 w-3.5 text-[#08B4B5]" />
            <span>Bagikan</span>
          </Button>
        </div>
      </div>

      {/* Ticket Card */}
      <Card className="bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden">
        <CardContent className="p-6 space-y-6 flex flex-col items-center">
          {/* Header */}
          <div className="text-center w-full pb-4 border-b border-dashed border-slate-200">
            <h2 className="text-base font-extrabold text-slate-900 truncate">{ticket.eventTitle}</h2>
            <p className="text-[10px] text-slate-500 font-mono mt-1">ID TIKET: {ticket.ticketId}</p>
          </div>

          {/* QR Display */}
          <div
            ref={qrContainerRef}
            className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-center relative shadow-sm"
          >
            {ticket.ticketStatus === 'CHECKED_IN' && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl z-10 border border-slate-200">
                <CheckBadge />
                <span className="text-xs font-extrabold text-emerald-700 uppercase tracking-widest mt-2 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  Checked In
                </span>
                <span className="text-[9px] text-slate-500 mt-1 font-mono">
                  Tiket sudah digunakan masuk gerbang
                </span>
              </div>
            )}

            {ticket.ticketStatus === 'CANCELLED' && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl z-10 border border-slate-200">
                <ShieldAlert className="h-10 w-10 text-rose-500" />
                <span className="text-xs font-extrabold text-rose-700 uppercase tracking-widest mt-2 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                  Cancelled
                </span>
              </div>
            )}

            <QRCodeSVG
              value={ticket.signedQrPayload}
              size={200}
              bgColor="#ffffff"
              fgColor="#0f172a"
              level="M"
              includeMargin={false}
            />
          </div>

          {/* Ticket status badge */}
          {ticket.ticketStatus === 'VALID' && (
            <span className="text-[10px] font-bold text-[#08B4B5] bg-[#08B4B5]/10 border border-[#08B4B5]/20 px-3 py-1 rounded-full uppercase tracking-wider">
              Tiket Valid — Siap di-Scan
            </span>
          )}

          {/* Ticket Information */}
          <div className="w-full space-y-4 pt-2 text-sm text-slate-700">
            {/* Kategori & Pemilik */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Kategori</span>
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Ticket className="h-3.5 w-3.5 text-[#08B4B5]" />
                  <span>{ticket.ticketCategory}</span>
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Pemilik</span>
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 truncate">
                  <User className="h-3.5 w-3.5 text-[#08B4B5]" />
                  <span className="truncate">{ticket.buyerName}</span>
                </span>
              </div>
            </div>

            {/* Nomor Kursi jika ada */}
            {ticket.seatNumber && (
              <div className="flex items-center justify-between bg-teal-50/70 border border-teal-200/80 px-4 py-2.5 rounded-xl">
                <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Armchair className="h-3.5 w-3.5 text-[#08B4B5]" />
                  Nomor Kursi
                </span>
                <span className="text-xs font-extrabold text-slate-900 font-mono">
                  {ticket.seatNumber}
                </span>
              </div>
            )}

            {/* Download PDF E-Ticket & Invoice Buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Button
                type="button"
                onClick={handleDownloadTicketPdf}
                className="bg-[#08B4B5] hover:bg-[#079b9c] text-white rounded-xl h-10 text-xs font-semibold gap-1.5 cursor-pointer shadow-xs"
              >
                <Download className="h-3.5 w-3.5" />
                <span>E-Ticket (PDF)</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleDownloadInvoicePdf}
                className="border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl h-10 text-xs font-semibold gap-1.5 cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5 text-[#08B4B5]" />
                <span>Invoice (PDF)</span>
              </Button>
            </div>

            {/* Waktu & Tempat */}
            <div className="space-y-3 text-xs">
              <div className="flex items-start space-x-3">
                <Calendar className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">Waktu Mulai</h4>
                  <p className="text-slate-800 font-semibold">{formattedDateRange}</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">Lokasi</h4>
                  <p className="text-slate-800 font-semibold leading-relaxed">{ticket.eventLocation}</p>
                </div>
              </div>
            </div>

            {/* Transfer Ticket Status & Action */}
            {ticket.ticketStatus === 'TRANSFER_PENDING' && (
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-xs space-y-1">
                <span className="font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Transfer Sedang Berjalan</span>
                </span>
                <p className="text-[11px] text-amber-800 leading-normal">
                  QR Code lama Anda telah dinonaktifkan sementara. Tiket akan berpindah akun setelah penerima melakukan konfirmasi klaim.
                </p>
              </div>
            )}

            {/* Resell / Transfer Status & Action */}
            {ticket.allowTicketTransfer === false ? (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-500 flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-[11px] leading-tight">
                  Fitur transfer & resell tiket dinonaktifkan oleh platform/penyelenggara untuk event ini.
                </span>
              </div>
            ) : (
              <>
                {ticket.transferCount && ticket.transferCount > 0 ? (
                  <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-[11px] leading-tight font-medium">
                      Tiket Terverifikasi Resmi — Pernah dipindahtangankan {ticket.transferCount}x dengan QR baru berotentikasi.
                    </span>
                  </div>
                ) : null}

                {ticket.ticketStatus === 'VALID' && (
                  <div className="pt-3 border-t border-slate-100 w-full">
                    <TransferModal
                      ticketId={ticket.ticketId}
                      eventTitle={ticket.eventTitle}
                      currentEmail={ticket.buyerEmail}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TransferModal({
  ticketId,
  eventTitle,
  currentEmail,
}: {
  ticketId: string;
  eventTitle: string;
  currentEmail: string;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [isOpen, setIsOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [toName, setToName] = React.useState('');
  const [toEmail, setToEmail] = React.useState('');
  const [toPhone, setToPhone] = React.useState('');
  const [transferData, setTransferData] = React.useState<{ requestToken: string } | null>(null);
  const [copied, setCopied] = React.useState(false);

  const handleOpenModal = () => {
    if (!user) {
      toast.info('Silakan masuk (login) ke akun Anda terlebih dahulu untuk memproses transfer tiket.');
      router.push(`/login?redirect=${encodeURIComponent(`/e-ticket/${ticketId}`)}`);
      return;
    }
    setIsOpen(true);
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Anda harus masuk (login) ke akun TAQtix untuk mentransfer tiket.');
      router.push(`/login?redirect=${encodeURIComponent(`/e-ticket/${ticketId}`)}`);
      return;
    }

    try {
      setSubmitting(true);
      const res = await apiClient.post(`/tickets/${ticketId}/transfer`, {
        toName: toName.trim(),
        toEmail: toEmail.trim(),
        toPhone: toPhone.trim(),
      });
      const token =
        res.data?.requestToken ||
        res.data?.data?.requestToken ||
        res.data?.transfer?.requestToken ||
        res.data?.data?.transfer?.requestToken;
      setTransferData({ requestToken: token });
      toast.success('Permintaan transfer tiket berhasil dibuat!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Gagal mengajukan transfer tiket');
    } finally {
      setSubmitting(false);
    }
  };

  const claimUrl =
    typeof window !== 'undefined' && transferData?.requestToken
      ? `${window.location.origin}/tickets/transfer/${transferData.requestToken}`
      : '';

  const handleCopy = () => {
    if (claimUrl) {
      navigator.clipboard.writeText(claimUrl);
      setCopied(true);
      toast.success('Tautan klaim tiket berhasil disalin!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <>
      <Button
        onClick={handleOpenModal}
        variant="outline"
        className="w-full border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold gap-2 cursor-pointer"
      >
        <Share2 className="h-3.5 w-3.5 text-[#08B4B5]" />
        <span>Transfer Kepemilikan Tiket Ini (Resell/Pindah Nama)</span>
      </Button>

      {isOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 text-slate-900 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Share2 className="h-4 w-4 text-[#08B4B5]" />
              Transfer / Resell Kepemilikan Tiket
            </h3>

            {transferData ? (
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                  <ShieldCheck className="w-8 h-8 text-emerald-600 mx-auto" />
                  <p className="font-bold text-emerald-800 text-sm">Permintaan Transfer Siap Diklaim!</p>
                  <p className="text-slate-600 leading-relaxed text-[11px]">
                    QR Code lama Anda telah dinonaktifkan. Kirim tautan di bawah ini ke calon penerima untuk mengklaim tiket ke akun miliknya.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700 block text-[11px]">Tautan Klaim Penerima:</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      readOnly
                      value={claimUrl}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[11px] font-mono text-slate-700 select-all"
                    />
                    <Button
                      type="button"
                      onClick={handleCopy}
                      size="sm"
                      className="bg-[#08B4B5] hover:bg-[#079b9c] text-white rounded-xl text-xs font-bold shrink-0 border-0"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </Button>
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <a
                    href={`https://wa.me/${toPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                      `Halo ${toName}, berikut tautan resmi untuk mengklaim e-tiket acara "${eventTitle}" di TAQtix: ${claimUrl}\n\n*Catatan: Anda wajib masuk (login) ke akun TAQtix untuk mengklaim tiket ini.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-center flex items-center justify-center gap-2 transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Kirim via WhatsApp ke {toName}</span>
                  </a>

                  <Button
                    onClick={() => {
                      setIsOpen(false);
                      window.location.reload();
                    }}
                    variant="outline"
                    className="w-full border-slate-200 text-slate-600 rounded-xl text-xs cursor-pointer"
                  >
                    Tutup & Perbarui Status
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleTransfer} className="space-y-3.5 text-xs">
                <div className="p-3 bg-teal-50/60 border border-[#08B4B5]/20 rounded-2xl text-[11px] text-teal-900 space-y-1">
                  <span className="font-bold flex items-center gap-1 text-[#08B4B5]">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>Perlindungan Keamanan TAQtix:</span>
                  </span>
                  <p className="leading-relaxed">
                    Sistem akan segera menonaktifkan QR Code lama Anda dan menerbitkan QR Code baru kriptografis untuk akun penerima setelah klaim dikonfirmasi. Menjamin tiket sah dan tidak dapat digandakan.
                  </p>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nama Lengkap Penerima</label>
                  <input
                    type="text"
                    required
                    placeholder="Budi Santoso"
                    value={toName}
                    onChange={(e) => setToName(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:border-[#08B4B5] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Email Penerima (Akun TAQtix)</label>
                  <input
                    type="email"
                    required
                    placeholder="budi@example.com"
                    value={toEmail}
                    onChange={(e) => setToEmail(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:border-[#08B4B5] focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    Penerima wajib login ke akun dengan email ini untuk mengklaim.
                  </span>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">No. WhatsApp Penerima</label>
                  <input
                    type="tel"
                    required
                    placeholder="081234567890"
                    value={toPhone}
                    onChange={(e) => setToPhone(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:border-[#08B4B5] focus:outline-none"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setIsOpen(false)}
                    className="w-1/2 text-slate-600 hover:text-slate-900 rounded-xl cursor-pointer"
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-1/2 bg-[#08B4B5] hover:bg-[#079b9c] rounded-xl font-bold text-white cursor-pointer border-0"
                  >
                    {submitting ? 'Memproses...' : 'Buat Tautan Transfer'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function CheckBadge() {
  return (
    <div className="h-10 w-10 bg-emerald-500/10 border border-emerald-500/25 rounded-full flex items-center justify-center">
      <svg
        className="h-6 w-6 text-emerald-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    </div>
  );
}
