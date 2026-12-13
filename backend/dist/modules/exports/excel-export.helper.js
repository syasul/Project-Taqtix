"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.splitPhoneParts = splitPhoneParts;
exports.formatWibDateTime = formatWibDateTime;
exports.buildParticipantsWorkbookBuffer = buildParticipantsWorkbookBuffer;
exports.buildTableWorkbookBuffer = buildTableWorkbookBuffer;
const ExcelJS = __importStar(require("exceljs"));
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
function splitPhoneParts(rawPhone) {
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
        const matchedCode = KNOWN_COUNTRY_CODES.find((code) => digits.startsWith(code));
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
    const matchedDirectCode = KNOWN_COUNTRY_CODES.find((code) => cleaned.startsWith(code));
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
function formatWibDateTime(date) {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (Number.isNaN(d.getTime()))
        return '';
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
function applyHeaderAndBorderStyles(worksheet, headerRowNumber = 1, currencyColumnNumbers = []) {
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
        if (rowNumber <= headerRowNumber)
            return;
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
async function buildParticipantsWorkbookBuffer(rows, sheetTitle = 'Data Pengunjung') {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'TAQtix';
    workbook.created = new Date();
    const worksheet = workbook.addWorksheet(sheetTitle.replace(/[*?:\\/\[\]]/g, '').slice(0, 31) || 'Data Pengunjung');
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
            nomorTelepon: row.nomorTelepon ? String(row.nomorTelepon) : '',
            phoneNumberOnly: row.phoneNumberOnly ? String(row.phoneNumberOnly) : '',
            countryCode: row.countryCode ? String(row.countryCode) : '',
        });
    }
    applyHeaderAndBorderStyles(worksheet, 1, [13]);
    const rawBuffer = await workbook.xlsx.writeBuffer();
    return Buffer.isBuffer(rawBuffer) ? rawBuffer : Buffer.from(rawBuffer);
}
async function buildTableWorkbookBuffer(sheetTitle, headers, rows, currencyColumnNumbers = []) {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'TAQtix';
    workbook.created = new Date();
    const worksheet = workbook.addWorksheet(sheetTitle.replace(/[*?:\\/\[\]]/g, '').slice(0, 31) || 'Laporan');
    worksheet.columns = headers.map((header, idx) => {
        const maxLen = Math.max(header.length, ...rows.map((r) => String(r[idx] ?? '').length));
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
//# sourceMappingURL=excel-export.helper.js.map