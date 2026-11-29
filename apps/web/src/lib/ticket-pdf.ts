export interface PrintableTicketData {
  ticketId: string;
  ticketStatus: string;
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
  eventEndDate?: string;
  isDateTba?: boolean;
  organizerName: string;
  organizerEmail?: string | null;
}

const formatRupiah = (amount?: number | null) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount || 0);
};

const formatDateId = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateStr)) + ' WIB';
  } catch {
    return dateStr;
  }
};

const escapeHtml = (str?: string | null) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

function openPrintDocument(title: string, bodyHtml: string) {
  const printWindow = window.open('', '_blank', 'width=900,height=1000');
  if (!printWindow) {
    return false;
  }

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page {
      size: A4;
      margin: 14mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      line-height: 1.5;
    }
    .page-wrap {
      max-width: 720px;
      margin: 0 auto;
    }
    .toolbar {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-bottom: 18px;
      padding-bottom: 12px;
      border-bottom: 1px solid #e2e8f0;
    }
    .btn {
      padding: 9px 16px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
    }
    .btn-primary {
      background: #08B4B5;
      border-color: #08B4B5;
      color: #ffffff;
    }
    @media print {
      .toolbar {
        display: none !important;
      }
      body {
        background: #ffffff;
      }
    }
  </style>
</head>
<body>
  <div class="page-wrap">
    <div class="toolbar">
      <button class="btn" onclick="window.close()">Tutup</button>
      <button class="btn btn-primary" onclick="window.print()">Simpan sebagai PDF / Cetak</button>
    </div>
    ${bodyHtml}
  </div>
  <script>
    window.addEventListener('load', function() {
      setTimeout(function() {
        window.print();
      }, 350);
    });
  </script>
</body>
</html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  return true;
}

/**
 * Mencetak / Menyimpan E-Ticket Resmi dalam format PDF dengan QR Code vektor tajam.
 */
export function downloadETicketPdf(ticket: PrintableTicketData, qrSvgHtml: string): boolean {
  const eventTime = ticket.isDateTba ? 'Akan Diumumkan (TBA)' : formatDateId(ticket.eventStartDate);
  const statusLabel =
    ticket.ticketStatus === 'VALID'
      ? 'VALID'
      : ticket.ticketStatus === 'CHECKED_IN'
        ? 'CHECKED IN'
        : ticket.ticketStatus;

  const bodyHtml = `
    <div style="border: 1.5px solid #e2e8f0; border-radius: 20px; overflow: hidden; background: #fff;">
      <!-- Top Brand Bar -->
      <div style="background: linear-gradient(135deg, #0f172a 0%, #0d4a4b 100%); color: #fff; padding: 24px 28px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div style="font-size: 20px; font-weight: 800; letter-spacing: -0.5px;">TAQtix <span style="font-weight: 400; font-size: 12px; opacity: 0.8;">OFFICIAL E-TICKET</span></div>
          <div style="font-size: 12px; color: #94a3b8; margin-top: 4px;">Diselenggarakan oleh ${escapeHtml(ticket.organizerName)}</div>
        </div>
        <div style="background: rgba(8, 180, 181, 0.2); border: 1px solid #08B4B5; color: #5eead4; font-size: 11px; font-weight: 700; padding: 5px 12px; border-radius: 999px; letter-spacing: 0.8px;">
          ${escapeHtml(statusLabel)}
        </div>
      </div>

      <!-- Main Body -->
      <div style="padding: 28px; display: flex; gap: 28px; align-items: flex-start; border-bottom: 1.5px dashed #cbd5e1;">
        <div style="flex: 1;">
          <div style="font-size: 11px; font-weight: 700; color: #08B4B5; text-transform: uppercase; letter-spacing: 1px;">Nama Acara</div>
          <h1 style="margin: 6px 0 18px 0; font-size: 22px; font-weight: 800; color: #0f172a; line-height: 1.25;">${escapeHtml(ticket.eventTitle)}</h1>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px; margin-bottom: 18px;">
            <div>
              <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase;">Kategori Tiket</div>
              <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 3px;">${escapeHtml(ticket.ticketCategory)}</div>
            </div>
            <div>
              <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase;">Nomor Kursi</div>
              <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 3px;">${escapeHtml(ticket.seatNumber || 'Free Seating / Standing')}</div>
            </div>
            <div>
              <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase;">Nama Pemegang Tiket</div>
              <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-top: 3px;">${escapeHtml(ticket.buyerName)}</div>
            </div>
            <div>
              <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase;">Email Terdaftar</div>
              <div style="font-size: 12px; font-weight: 600; color: #334155; margin-top: 3px; word-break: break-all;">${escapeHtml(ticket.buyerEmail)}</div>
            </div>
          </div>

          <div style="margin-bottom: 10px;">
            <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase;">Jadwal Acara</div>
            <div style="font-size: 13px; font-weight: 600; color: #0f172a; margin-top: 2px;">${escapeHtml(eventTime)}</div>
          </div>
          <div>
            <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase;">Lokasi Venue</div>
            <div style="font-size: 13px; font-weight: 600; color: #0f172a; margin-top: 2px;">${escapeHtml(ticket.eventLocation)}</div>
          </div>
        </div>

        <!-- QR Column -->
        <div style="width: 210px; flex-shrink: 0; text-align: center; background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 16px; padding: 16px;">
          <div style="display: flex; justify-content: center; align-items: center;">
            ${qrSvgHtml}
          </div>
          <div style="font-size: 10px; color: #64748b; font-weight: 700; margin-top: 12px; text-transform: uppercase;">ID Tiket</div>
          <div style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px; color: #0f172a; word-break: break-all; margin-top: 2px;">${escapeHtml(ticket.ticketId)}</div>
        </div>
      </div>

      <!-- Entry Rules Footer -->
      <div style="padding: 20px 28px; background: #f8fafc; font-size: 11px; color: #475569;">
        <div style="font-weight: 700; color: #0f172a; margin-bottom: 6px;">Ketentuan Masuk Acara:</div>
        <ul style="margin: 0; padding-left: 18px; line-height: 1.6;">
          <li>Tunjukkan E-Ticket ini (versi digital di layar HP atau hasil cetak PDF) kepada petugas gerbang untuk pemindaian QR Code.</li>
          <li>QR Code ini bersifat rahasia dan hanya berlaku untuk <strong>satu kali</strong> pemindaian check-in.</li>
          <li>Harap membawa kartu identitas asli (KTP/SIM/Paspor) sesuai nama pemegang tiket jika diminta oleh penyelenggara.</li>
        </ul>
        <div style="margin-top: 14px; padding-top: 10px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 10px; color: #94a3b8;">
          <span>Diterbitkan secara digital oleh TAQtix (taqtix.id)</span>
          <span>Order Ref: ${escapeHtml(ticket.orderId || '-')}</span>
        </div>
      </div>
    </div>
  `;

  return openPrintDocument(`E-Ticket - ${ticket.eventTitle}`, bodyHtml);
}

/**
 * Mencetak / Menyimpan Invoice / Bukti Pembayaran Resmi dalam format PDF.
 */
export function downloadInvoicePdf(ticket: PrintableTicketData): boolean {
  const invoiceNumber = `INV-${(ticket.orderId || ticket.ticketId).slice(0, 8).toUpperCase()}`;
  const unitPrice = ticket.unitPrice ?? 0;
  const qty = ticket.qty ?? 1;
  const subtotal = unitPrice * qty;
  const discount = ticket.orderDiscountAmount ?? 0;
  const internetFee = ticket.orderInternetFee ?? 0;
  const grandTotal =
    ticket.orderTotalAmount !== undefined ? ticket.orderTotalAmount : Math.max(0, subtotal - discount + internetFee);

  const bodyHtml = `
    <div style="border: 1px solid #e2e8f0; border-radius: 18px; overflow: hidden; background: #fff;">
      <!-- Invoice Header -->
      <div style="padding: 28px 32px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: flex-start;">
        <div>
          <div style="font-size: 24px; font-weight: 900; color: #08B4B5; letter-spacing: -0.5px;">TAQtix</div>
          <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Event Ticketing & Growth Infrastructure</div>
          <div style="font-size: 11px; color: #94a3b8; margin-top: 2px;">https://taqtix.id • support@taqtix.id</div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 20px; font-weight: 800; color: #0f172a; letter-spacing: 0.5px;">INVOICE</div>
          <div style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #334155; font-weight: 700; margin-top: 4px;">${escapeHtml(invoiceNumber)}</div>
          <div style="display: inline-block; margin-top: 8px; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 999px;">
            LUNAS / ${escapeHtml(ticket.orderStatus || 'PAID')}
          </div>
        </div>
      </div>

      <!-- Billing Info -->
      <div style="padding: 24px 32px; display: grid; grid-template-columns: 1fr 1fr; gap: 24px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; font-size: 12px;">
        <div>
          <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.8px;">Ditagihkan Kepada</div>
          <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 4px;">${escapeHtml(ticket.buyerName)}</div>
          <div style="color: #475569; margin-top: 2px;">${escapeHtml(ticket.buyerEmail)}</div>
          ${ticket.buyerPhone ? `<div style="color: #475569; margin-top: 2px;">${escapeHtml(ticket.buyerPhone)}</div>` : ''}
        </div>
        <div style="text-align: right;">
          <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.8px;">Detail Transaksi</div>
          <div style="margin-top: 4px; color: #334155;">Tanggal: <strong>${escapeHtml(formatDateId(ticket.paymentPaidAt || ticket.orderCreatedAt))}</strong></div>
          <div style="margin-top: 2px; color: #334155;">Penyelenggara: <strong>${escapeHtml(ticket.organizerName)}</strong></div>
          <div style="margin-top: 2px; color: #334155;">Metode Bayar: <strong>${escapeHtml(ticket.paymentProvider || 'Online Payment Gateway')}</strong></div>
        </div>
      </div>

      <!-- Line Items Table -->
      <div style="padding: 24px 32px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 12.5px;">
          <thead>
            <tr style="border-bottom: 2px solid #e2e8f0; text-align: left; color: #64748b; font-size: 11px; text-transform: uppercase;">
              <th style="padding: 10px 8px;">Deskripsi Item</th>
              <th style="padding: 10px 8px; text-align: center;">Qty</th>
              <th style="padding: 10px 8px; text-align: right;">Harga Satuan</th>
              <th style="padding: 10px 8px; text-align: right;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 14px 8px;">
                <div style="font-weight: 700; color: #0f172a;">${escapeHtml(ticket.eventTitle)}</div>
                <div style="font-size: 11.5px; color: #64748b; margin-top: 2px;">
                  Kategori: ${escapeHtml(ticket.ticketCategory)}${ticket.seatNumber ? ` • Kursi ${escapeHtml(ticket.seatNumber)}` : ''}
                </div>
              </td>
              <td style="padding: 14px 8px; text-align: center; font-weight: 600;">${qty}</td>
              <td style="padding: 14px 8px; text-align: right;">${escapeHtml(formatRupiah(unitPrice))}</td>
              <td style="padding: 14px 8px; text-align: right; font-weight: 700;">${escapeHtml(formatRupiah(subtotal))}</td>
            </tr>
          </tbody>
        </table>

        <!-- Summary Totals -->
        <div style="margin-top: 20px; display: flex; justify-content: flex-end;">
          <div style="width: 280px; font-size: 12.5px;">
            <div style="display: flex; justify-content: space-between; padding: 6px 0; color: #475569;">
              <span>Subtotal Tiket</span>
              <span>${escapeHtml(formatRupiah(subtotal))}</span>
            </div>
            ${
              discount > 0
                ? `<div style="display: flex; justify-content: space-between; padding: 6px 0; color: #059669;">
                    <span>Diskon Promo / Voucher</span>
                    <span>-${escapeHtml(formatRupiah(discount))}</span>
                  </div>`
                : ''
            }
            ${
              internetFee > 0
                ? `<div style="display: flex; justify-content: space-between; padding: 6px 0; color: #475569;">
                    <span>Biaya Layanan & Internet</span>
                    <span>${escapeHtml(formatRupiah(internetFee))}</span>
                  </div>`
                : ''
            }
            <div style="display: flex; justify-content: space-between; padding: 12px 0; margin-top: 6px; border-top: 2px solid #0f172a; font-size: 15px; font-weight: 800; color: #0f172a;">
              <span>Total Dibayar</span>
              <span style="color: #08B4B5;">${escapeHtml(formatRupiah(grandTotal))}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div style="padding: 18px 32px; background: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; align-items: center;">
        <span>Invoice ini sah dan diterbitkan secara otomatis oleh sistem TAQtix tanpa memerlukan tanda tangan basah.</span>
        <span style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px;">ID: ${escapeHtml(ticket.orderId || ticket.ticketId)}</span>
      </div>
    </div>
  `;

  return openPrintDocument(`Invoice ${invoiceNumber} - ${ticket.eventTitle}`, bodyHtml);
}
