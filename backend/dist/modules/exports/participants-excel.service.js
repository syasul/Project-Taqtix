"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParticipantsExcelService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const excel_export_helper_1 = require("./excel-export.helper");
const XLSX_CONTENT_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
let ParticipantsExcelService = class ParticipantsExcelService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getOrganizerOrThrow(userId) {
        const member = await this.prisma.organizerMember.findFirst({
            where: { userId, status: 'active' },
            include: { organizer: true },
        });
        if (member?.organizer)
            return member.organizer;
        const organizer = await this.prisma.organizer.findUnique({
            where: { userId },
        });
        if (!organizer) {
            throw new common_1.ForbiddenException('Pengguna tidak memiliki profil organizer');
        }
        return organizer;
    }
    async verifyEventOwnership(eventId, userId) {
        const organizer = await this.getOrganizerOrThrow(userId);
        const event = await this.prisma.event.findUnique({
            where: { id: eventId },
        });
        if (!event || event.organizerId !== organizer.id) {
            throw new common_1.NotFoundException('Event tidak ditemukan atau bukan milik Anda');
        }
        return { event, organizer };
    }
    extractCustomValue(answers, fieldMatchers, fallbackKeys) {
        for (const matcher of fieldMatchers) {
            const val = answers[matcher.id] ?? answers[matcher.label];
            if (val !== undefined && val !== null && String(val).trim() !== '') {
                return String(val).trim();
            }
        }
        const answerEntries = Object.entries(answers);
        for (const key of fallbackKeys) {
            const direct = answers[key];
            if (direct !== undefined &&
                direct !== null &&
                String(direct).trim() !== '') {
                return String(direct).trim();
            }
            const lowerKey = key.toLowerCase();
            const matchedEntry = answerEntries.find(([k, v]) => k.toLowerCase() === lowerKey &&
                v !== undefined &&
                v !== null &&
                String(v).trim() !== '');
            if (matchedEntry) {
                return String(matchedEntry[1]).trim();
            }
        }
        return '';
    }
    formatBirthDate(rawDob) {
        if (!rawDob)
            return '-';
        if (/^\d{4}-\d{2}-\d{2}$/.test(rawDob)) {
            const [year, month, day] = rawDob.split('-');
            return `${day}/${month}/${year}`;
        }
        return rawDob;
    }
    formatTicketActionStatus(ticket) {
        if (!ticket)
            return 'Menunggu Tiket';
        if (ticket.isBlocked)
            return 'Diblokir';
        if (ticket.status === 'CHECKED_IN')
            return 'Sudah Check-In';
        if (ticket.status === 'TRANSFERRED')
            return 'Ditransfer';
        return 'Tiket Valid (Belum Check-In)';
    }
    async buildParticipantRows(eventId, userId) {
        const { event, organizer } = await this.verifyEventOwnership(eventId, userId);
        const [orders, customFields] = await Promise.all([
            this.prisma.order.findMany({
                where: { eventId, status: 'PAID' },
                include: {
                    buyer: true,
                    payment: true,
                    partner: true,
                    orderItems: {
                        include: {
                            ticketCategory: true,
                            tickets: {
                                orderBy: { createdAt: 'asc' },
                            },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.customFormField.findMany({
                where: { eventId },
                orderBy: { order: 'asc' },
            }),
        ]);
        const dobFields = customFields
            .filter((f) => /lahir|dob|birth|ttl/i.test(f.label) ||
            (f.fieldType === 'date' && !/event|acara|kunjungan/i.test(f.label)))
            .map((f) => ({ id: f.id, label: f.label }));
        const genderFields = customFields
            .filter((f) => /kelamin|gender|sex/i.test(f.label))
            .map((f) => ({ id: f.id, label: f.label }));
        const rows = [];
        for (const ord of orders) {
            const noFaktur = ord.payment?.externalId || `TAQTIX-ORD-${ord.id}`;
            const tanggalTransaksi = (0, excel_export_helper_1.formatWibDateTime)(ord.payment?.paidAt || ord.createdAt);
            const itemGrossList = ord.orderItems.map((item) => {
                const facilitiesArr = Array.isArray(item.facilities)
                    ? item.facilities
                    : [];
                const facilitiesCost = facilitiesArr.reduce((sum, f) => sum + (Number(f?.price) || 0) * (Number(f?.qty) || 0), 0);
                return ((Number(item.unitPrice) + Number(item.internetFee || 0)) *
                    Number(item.qty) +
                    facilitiesCost);
            });
            const totalOrderGross = itemGrossList.reduce((acc, g) => acc + g, 0);
            let allocatedNetSoFar = 0;
            const itemNetTotals = itemGrossList.map((gross, idx) => {
                if (idx === itemGrossList.length - 1) {
                    return Math.max(0, Number(ord.totalAmount) - allocatedNetSoFar);
                }
                const net = totalOrderGross > 0
                    ? Math.round((gross / totalOrderGross) * Number(ord.totalAmount))
                    : 0;
                allocatedNetSoFar += net;
                return net;
            });
            for (let itemIdx = 0; itemIdx < ord.orderItems.length; itemIdx++) {
                const item = ord.orderItems[itemIdx];
                const itemNetTotal = itemNetTotals[itemIdx] ?? 0;
                const answersObj = item.customFieldAnswers || {};
                const packageAttendees = Array.isArray(answersObj.attendees)
                    ? answersObj.attendees
                    : [];
                const hasPackageAttendees = packageAttendees.length > 0;
                const tickets = item.tickets || [];
                const ticketPerPackage = Number(item.ticketCategory?.ticketPerPackage) || 1;
                const rowCount = Math.max(tickets.length, Number(item.qty) * ticketPerPackage, 1);
                const basePricePerUser = Math.floor(itemNetTotal / rowCount);
                const remainder = itemNetTotal % rowCount;
                const isPosOrder = Boolean(item.attendeeEmail?.startsWith('pos-')) || !ord.payment;
                const penjual = ord.partner
                    ? `${ord.partner.name} (${ord.partner.type})`
                    : isPosOrder
                        ? `POS / Kasir (${organizer.name})`
                        : `Online (${organizer.name})`;
                for (let i = 0; i < rowCount; i++) {
                    const ticket = tickets[i];
                    const attendeeInfo = packageAttendees[i] || {};
                    const perAttendeeAnswers = hasPackageAttendees && packageAttendees[i]
                        ? {
                            ...(attendeeInfo.customAnswers || {}),
                            ...(attendeeInfo.dob ? { dob: attendeeInfo.dob } : {}),
                            ...(attendeeInfo.tanggalLahir
                                ? { tanggalLahir: attendeeInfo.tanggalLahir }
                                : {}),
                            ...(attendeeInfo.birthDate
                                ? { birthDate: attendeeInfo.birthDate }
                                : {}),
                            ...(attendeeInfo.gender
                                ? { gender: attendeeInfo.gender }
                                : {}),
                        }
                        : { ...answersObj };
                    const namaPengunjung = ticket?.attendeeName ||
                        attendeeInfo.name ||
                        item.attendeeName ||
                        ord.buyer?.email ||
                        'Pengunjung';
                    const emailPengunjung = attendeeInfo.email || item.attendeeEmail || ord.buyer?.email || '';
                    const rawDob = this.extractCustomValue(perAttendeeAnswers, dobFields, [
                        'dob',
                        'tanggalLahir',
                        'tanggal_lahir',
                        'birthDate',
                        'dateOfBirth',
                        'Tanggal Lahir',
                    ]);
                    const rawGender = ticket?.attendeeGender ||
                        attendeeInfo.gender ||
                        this.extractCustomValue(perAttendeeAnswers, genderFields, [
                            'gender',
                            'jenisKelamin',
                            'jenis_kelamin',
                            'Jenis Kelamin',
                        ]);
                    const rawPhone = attendeeInfo.phone || item.attendeePhone || '';
                    const phoneParts = (0, excel_export_helper_1.splitPhoneParts)(rawPhone);
                    const hargaPembelian = basePricePerUser + (i < remainder ? 1 : 0);
                    rows.push({
                        namaPengunjung,
                        emailPengunjung,
                        tanggalLahir: this.formatBirthDate(rawDob),
                        jenisKelamin: rawGender || '-',
                        noFaktur,
                        tiket: item.ticketCategory?.name || '-',
                        bookingId: ticket?.id || `${item.id}-${i + 1}`,
                        penjual,
                        tanggalTransaksi,
                        nomorTelepon: phoneParts.fullPhone,
                        phoneNumberOnly: phoneParts.phoneNumberOnly,
                        countryCode: phoneParts.countryCode,
                        hargaPembelian,
                        aksi: this.formatTicketActionStatus(ticket),
                    });
                }
            }
        }
        return { event, rows };
    }
    async getParticipantsData(eventId, userId) {
        const { rows } = await this.buildParticipantRows(eventId, userId);
        const totalRevenue = rows.reduce((sum, r) => sum + r.hargaPembelian, 0);
        const uniqueEmails = new Set(rows.map((r) => r.emailPengunjung.trim().toLowerCase()).filter(Boolean)).size;
        return {
            rows,
            summary: {
                totalParticipants: rows.length,
                uniqueEmails,
                totalRevenue,
            },
        };
    }
    async exportParticipantsExcel(eventId, userId) {
        const { event, rows } = await this.buildParticipantRows(eventId, userId);
        const buffer = await (0, excel_export_helper_1.buildParticipantsWorkbookBuffer)(rows, `Pengunjung - ${event.title}`);
        const safeSlug = event.slug || eventId;
        return {
            filename: `data-pengunjung-${safeSlug}-${Date.now()}.xlsx`,
            buffer,
            contentType: XLSX_CONTENT_TYPE,
        };
    }
    async exportOrdersExcel(eventId, userId) {
        const { event } = await this.verifyEventOwnership(eventId, userId);
        const [orders, customFields] = await Promise.all([
            this.prisma.order.findMany({
                where: { eventId },
                include: {
                    buyer: true,
                    orderItems: { include: { ticketCategory: true } },
                    payment: true,
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.customFormField.findMany({
                where: { eventId },
                orderBy: { order: 'asc' },
            }),
        ]);
        const headers = [
            'Order ID',
            'No Faktur',
            'Email Pembeli',
            'Status',
            'Total Transaksi (Rp)',
            'Diskon (Rp)',
            'Kategori Tiket',
            'Qty',
            'Harga Satuan (Rp)',
            'Nama Peserta',
            'No Telepon',
            'Kota',
            'Metode Pembayaran',
            ...customFields.map((f) => f.label),
            'Tanggal Transaksi',
        ];
        const rows = [];
        for (const ord of orders) {
            const noFaktur = ord.payment?.externalId || `TAQTIX-ORD-${ord.id}`;
            for (const item of ord.orderItems) {
                const customAnswers = item.customFieldAnswers || {};
                const customValues = customFields.map((f) => String(customAnswers[f.id] ?? customAnswers[f.label] ?? ''));
                rows.push([
                    ord.id,
                    noFaktur,
                    ord.buyer?.email || '',
                    ord.status,
                    Number(ord.totalAmount),
                    Number(ord.discountAmount),
                    item.ticketCategory?.name || '',
                    Number(item.qty),
                    Number(item.unitPrice),
                    item.attendeeName || '',
                    item.attendeePhone || '',
                    item.city || '',
                    ord.payment?.provider || '',
                    ...customValues,
                    (0, excel_export_helper_1.formatWibDateTime)(ord.createdAt),
                ]);
            }
        }
        const buffer = await (0, excel_export_helper_1.buildTableWorkbookBuffer)(`Orders - ${event.title}`, headers, rows, [5, 6, 9]);
        return {
            filename: `orders-${event.slug || eventId}-${Date.now()}.xlsx`,
            buffer,
            contentType: XLSX_CONTENT_TYPE,
        };
    }
    async exportAttendanceExcel(eventId, userId) {
        const { event } = await this.verifyEventOwnership(eventId, userId);
        const tickets = await this.prisma.ticket.findMany({
            where: { eventId },
            include: {
                orderItem: {
                    include: {
                        ticketCategory: true,
                    },
                },
                staff: true,
            },
            orderBy: { createdAt: 'asc' },
        });
        const headers = [
            'Booking / Ticket ID',
            'Nama Pengunjung',
            'Email Pengunjung',
            'No Telepon',
            'Kategori Tiket',
            'Status Kehadiran',
            'Waktu Check-In',
            'Email Petugas Gate',
            'Kode Gelang',
            'Diblokir',
        ];
        const rows = tickets.map((t) => [
            t.id,
            t.attendeeName || t.orderItem.attendeeName || '',
            t.orderItem.attendeeEmail || '',
            t.orderItem.attendeePhone || '',
            t.orderItem.ticketCategory?.name || '',
            t.status,
            t.checkedInAt ? (0, excel_export_helper_1.formatWibDateTime)(t.checkedInAt) : '-',
            t.staff?.email || '-',
            t.wristbandCode || '-',
            t.isBlocked ? 'YA' : 'TIDAK',
        ]);
        const buffer = await (0, excel_export_helper_1.buildTableWorkbookBuffer)(`Attendance - ${event.title}`, headers, rows);
        return {
            filename: `attendance-${event.slug || eventId}-${Date.now()}.xlsx`,
            buffer,
            contentType: XLSX_CONTENT_TYPE,
        };
    }
    async exportFinancialSummaryExcel(eventId, userId) {
        const { event } = await this.verifyEventOwnership(eventId, userId);
        const [orders, cashTxs] = await Promise.all([
            this.prisma.order.findMany({
                where: { eventId, status: 'PAID' },
            }),
            this.prisma.cashTransaction.findMany({
                where: { eventId },
            }),
        ]);
        const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0);
        const totalDiscount = orders.reduce((acc, o) => acc + o.discountAmount, 0);
        const totalCashIn = cashTxs.reduce((acc, c) => acc + c.amount, 0);
        const headers = [
            'Nama Event',
            'Total Transaksi Lunas',
            'Pendapatan Online (Rp)',
            'Total Diskon (Rp)',
            'Pemasukan Tunai / POS (Rp)',
            'Total Penjualan Kotor (Rp)',
        ];
        const rows = [
            [
                event.title,
                orders.length,
                totalRevenue,
                totalDiscount,
                totalCashIn,
                totalRevenue + totalCashIn,
            ],
        ];
        const buffer = await (0, excel_export_helper_1.buildTableWorkbookBuffer)(`Keuangan - ${event.title}`, headers, rows, [3, 4, 5, 6]);
        return {
            filename: `financial-summary-${event.slug || eventId}-${Date.now()}.xlsx`,
            buffer,
            contentType: XLSX_CONTENT_TYPE,
        };
    }
    async exportCrossEventSummaryExcel(userId, from, to) {
        const organizer = await this.getOrganizerOrThrow(userId);
        const where = { organizerId: organizer.id };
        if (from || to) {
            where.startDate = {};
            if (from)
                where.startDate.gte = new Date(from);
            if (to)
                where.startDate.lte = new Date(to);
        }
        const events = await this.prisma.event.findMany({
            where,
            include: {
                orders: { where: { status: 'PAID' } },
                tickets: true,
                cashTransactions: true,
            },
            orderBy: { startDate: 'desc' },
        });
        const headers = [
            'Event ID',
            'Nama Event',
            'Status',
            'Tanggal Mulai',
            'Transaksi Lunas',
            'Tiket Terjual',
            'Tiket Check-In',
            'Pendapatan Online (Rp)',
            'Pendapatan Tunai (Rp)',
            'Total Pendapatan (Rp)',
        ];
        const rows = events.map((ev) => {
            const onlineRev = ev.orders.reduce((acc, o) => acc + o.totalAmount, 0);
            const cashRev = ev.cashTransactions.reduce((acc, c) => acc + c.amount, 0);
            const checkedIn = ev.tickets.filter((t) => t.status === 'CHECKED_IN').length;
            return [
                ev.id,
                ev.title,
                ev.status,
                (0, excel_export_helper_1.formatWibDateTime)(ev.startDate),
                ev.orders.length,
                ev.tickets.length,
                checkedIn,
                onlineRev,
                cashRev,
                onlineRev + cashRev,
            ];
        });
        const buffer = await (0, excel_export_helper_1.buildTableWorkbookBuffer)('Rekap Lintas Event', headers, rows, [8, 9, 10]);
        return {
            filename: `cross-event-summary-${organizer.id}-${Date.now()}.xlsx`,
            buffer,
            contentType: XLSX_CONTENT_TYPE,
        };
    }
};
exports.ParticipantsExcelService = ParticipantsExcelService;
exports.ParticipantsExcelService = ParticipantsExcelService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ParticipantsExcelService);
//# sourceMappingURL=participants-excel.service.js.map