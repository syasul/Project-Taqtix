import * as ExcelJS from 'exceljs';

export interface ParticipantExcelRow {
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

const KNOWN_COUNTRY_CODES = [
  '62',
  '65',
  '60',
  '61',
  '66',
  '63',
  '81',
  '82',
  '84',
  '86',
  '91',
  '44',
  '1',
];

/**
 * Memisahkan nomor telepon menjadi format lengkap, kode negara, dan nomor lokal tanpa kode negara.
 */
export function splitPhoneParts(rawPhone?: string | null): {
  fullPhone: string;
  countryCode: string;
  phoneNumberOnly: string;
} {
  if (!rawPhone) {
    return { fullPhone: '', countryCode: '', phoneNumberOnly: '' };
  }

  const trimmed = String(rawPhone).trim();
  const cleaned = trimmed.replace(/[^\d+]/g, '');
  if (!cleaned) {
    return { fullPhone: '', countryCode: '', phoneNumberOnly: '' };
  }

  if (cleaned.startsWith('+')) {
    const digits = cleaned.slice(1);
    const matchedCode = KNOWN_COUNTRY_CODES.find((code) =>
      digits.startsWith(code),
    );
    if (matchedCode) {
      return {
        fullPhone: `+${digits}`,
        countryCode: matchedCode,
        phoneNumberOnly: digits.slice(matchedCode.length),
      };
    }
    return {
      fullPhone: `+${digits}`,
      countryCode: digits.slice(0, 2),
      phoneNumberOnly: digits.slice(2),
    };
  }

  if (cleaned.startsWith('0')) {
    const localDigits = cleaned.replace(/^0+/, '');
    return {
      fullPhone: localDigits ? `+62${localDigits}` : trimmed,
      countryCode: '62',
      phoneNumberOnly: localDigits,
    };
  }

  const matchedDirectCode = KNOWN_COUNTRY_CODES.find((code) =>
    cleaned.startsWith(code),
  );
  if (matchedDirectCode && cleaned.length > matchedDirectCode.length + 6) {
    return {
      fullPhone: `+${cleaned}`,
      countryCode: matchedDirectCode,
      phoneNumberOnly: cleaned.slice(matchedDirectCode.length),
    };
  }

  return {
    fullPhone: cleaned.startsWith('8') ? `+62${cleaned}` : cleaned,
    countryCode: '62',
    phoneNumberOnly: cleaned,
  };
}

/**
 * Memformat tanggal ke zona waktu WIB (Asia/Jakarta).
 */
export function formatWibDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return '';

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(d);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.day}/${map.month}/${map.year} ${map.hour}:${map.minute} WIB`;
}

function applyHeaderAndBorderStyles(
  worksheet: ExcelJS.Worksheet,
  headerRowNumber = 1,
  currencyColumnNumbers: number[] = [],
) {
  const headerRow = worksheet.getRow(headerRowNumber);
  headerRow.height = 26;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF08B4B5' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FF069495' } },
      bottom: { style: 'thin', color: { argb: 'FF069495' } },
      left: { style: 'thin', color: { argb: 'FF069495' } },
      right: { style: 'thin', color: { argb: 'FF069495' } },
    };
  });

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber <= headerRowNumber) return;
    row.height = 22;
    row.eachCell((cell, colNumber) => {
      cell.alignment = {
        vertical: 'middle',
        horizontal: currencyColumnNumbers.includes(colNumber) ? 'right' : 'left',
      };
      if (currencyColumnNumbers.includes(colNumber)) {
        cell.numFmt = '#,##0';
      }
      cell.border = {
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      };
      if (rowNumber % 2 === 0) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8FAFC' },
        };
      }
    });
  });

  if (worksheet.columnCount > 0) {
    worksheet.views = [{ state: 'frozen', ySplit: headerRowNumber }];
    worksheet.autoFilter = {
      from: { row: headerRowNumber, column: 1 },
      to: { row: headerRowNumber, column: worksheet.columnCount },
    };
  }
}

/**
 * Membangun file Excel (.xlsx) daftar pengunjung dengan kolom terstruktur + harga pembelian per user.
 */
export async function buildParticipantsWorkbookBuffer(
  rows: ParticipantExcelRow[],
  sheetTitle = 'Data Pengunjung',
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'TAQtix';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet(
    sheetTitle.replace(/[*?:\\/\[\]]/g, '').slice(0, 31) || 'Data Pengunjung',
  );

  worksheet.columns = [
    { header: 'Nama Pengunjung', key: 'namaPengunjung', width: 26 },
    { header: 'Email Pengunjung', key: 'emailPengunjung', width: 28 },
    { header: 'Tanggal Lahir', key: 'tanggalLahir', width: 16 },
    { header: 'Jenis Kelamin', key: 'jenisKelamin', width: 16 },
    { header: 'No Faktur', key: 'noFaktur', width: 32 },
    { header: 'Tiket', key: 'tiket', width: 22 },
    { header: 'Booking ID', key: 'bookingId', width: 38 },
    { header: 'Penjual', key: 'penjual', width: 24 },
    { header: 'Tanggal Transaksi', key: 'tanggalTransaksi', width: 22 },
    { header: 'Nomor Telepon', key: 'nomorTelepon', width: 18 },
    {
      header: 'participant_detail.phone_number_only',
      key: 'phoneNumberOnly',
      width: 28,
    },
    {
      header: 'participant_detail.country_code',
      key: 'countryCode',
      width: 26,
    },
    { header: 'Harga Pembelian (Rp)', key: 'hargaPembelian', width: 20 },
    { header: 'Aksi', key: 'aksi', width: 26 },
  ];

  for (const row of rows) {
    worksheet.addRow({
      ...row,
      // Pastikan angka telepon & kode negara tetap bertipe teks di Excel
      nomorTelepon: row.nomorTelepon ? String(row.nomorTelepon) : '',
      phoneNumberOnly: row.phoneNumberOnly ? String(row.phoneNumberOnly) : '',
      countryCode: row.countryCode ? String(row.countryCode) : '',
    });
  }

  applyHeaderAndBorderStyles(worksheet, 1, [13]);

  const rawBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.isBuffer(rawBuffer) ? rawBuffer : Buffer.from(rawBuffer);
}

/**
 * Membangun file Excel (.xlsx) generik untuk tabel rekap / laporan lainnya.
 */
export async function buildTableWorkbookBuffer(
  sheetTitle: string,
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][],
  currencyColumnNumbers: number[] = [],
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'TAQtix';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet(
    sheetTitle.replace(/[*?:\\/\[\]]/g, '').slice(0, 31) || 'Laporan',
  );

  worksheet.columns = headers.map((header, idx) => {
    const maxLen = Math.max(
      header.length,
      ...rows.map((r) => String(r[idx] ?? '').length),
    );
    return {
      header,
      key: `col_${idx}`,
      width: Math.min(45, Math.max(14, maxLen + 4)),
    };
  });

  for (const r of rows) {
    worksheet.addRow(r.map((val) => val ?? ''));
  }

  applyHeaderAndBorderStyles(worksheet, 1, currencyColumnNumbers);

  const rawBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.isBuffer(rawBuffer) ? rawBuffer : Buffer.from(rawBuffer);
}
