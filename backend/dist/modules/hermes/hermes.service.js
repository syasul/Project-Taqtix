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
exports.HermesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let HermesService = class HermesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    parseDateRange(from, to) {
        const range = {};
        if (from) {
            const parsedFrom = new Date(from);
            if (Number.isNaN(parsedFrom.getTime())) {
                throw new common_1.BadRequestException(`Format tanggal "from" tidak valid: ${from}`);
            }
            range.gte = parsedFrom;
        }
        if (to) {
            const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(to.trim());
            const parsedTo = new Date(isDateOnly ? `${to.trim()}T23:59:59.999Z` : to);
            if (Number.isNaN(parsedTo.getTime())) {
                throw new common_1.BadRequestException(`Format tanggal "to" tidak valid: ${to}`);
            }
            range.lte = parsedTo;
        }
        return range;
    }
    maskAccountNumber(accountNumber) {
        if (!accountNumber)
            return null;
        const clean = accountNumber.trim();
        if (clean.length <= 4)
            return clean;
        return `${'*'.repeat(Math.max(4, clean.length - 4))}${clean.slice(-4)}`;
    }
    getGroupKey(date, groupBy) {
        const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000);
        const year = wib.getUTCFullYear();
        const month = String(wib.getUTCMonth() + 1).padStart(2, '0');
        const day = String(wib.getUTCDate()).padStart(2, '0');
        if (groupBy === 'month') {
            return `${year}-${month}`;
        }
        if (groupBy === 'week') {
            const temp = new Date(Date.UTC(year, wib.getUTCMonth(), wib.getUTCDate()));
            const dayOfWeek = temp.getUTCDay() || 7;
            temp.setUTCDate(temp.getUTCDate() - dayOfWeek + 1);
            const wYear = temp.getUTCFullYear();
            const wMonth = String(temp.getUTCMonth() + 1).padStart(2, '0');
            const wDay = String(temp.getUTCDate()).padStart(2, '0');
            return `Minggu ${wYear}-${wMonth}-${wDay}`;
        }
        return `${year}-${month}-${day}`;
    }
    getHealth() {
        return {
            status: 'ok',
            service: 'TAQTIX Hermes Read-Only Integration Layer',
            readOnly: true,
            environment: process.env.NODE_ENV || 'development',
            paymentGatewayEnv: process.env.DOKU_ENV || 'sandbox',
            timestamp: new Date().toISOString(),
        };
    }
    async getPlatformOverview(from, to) {
        const dateRange = this.parseDateRange(from, to);
        const hasDateFilter = Boolean(dateRange.gte || dateRange.lte);
        const createdAtFilter = hasDateFilter ? { createdAt: dateRange } : {};
        const [organizerGroups, eventGroups, orderGroups, paidOrders, ticketGroups, cashAgg, settlementGroups,] = await Promise.all([
            this.prisma.organizer.groupBy({
                by: ['status'],
                _count: { _all: true },
            }),
            this.prisma.event.groupBy({
                by: ['status'],
                _count: { _all: true },
            }),
            this.prisma.order.groupBy({
                by: ['status'],
                where: createdAtFilter,
                _count: { _all: true },
            }),
            this.prisma.order.findMany({
                where: { status: 'PAID', ...createdAtFilter },
                select: {
                    totalAmount: true,
                    discountAmount: true,
                    internetFee: true,
                    orderItems: { select: { qty: true } },
                },
            }),
            this.prisma.ticket.groupBy({
                by: ['status'],
                where: hasDateFilter ? { orderItem: { order: createdAtFilter } } : {},
                _count: { _all: true },
            }),
            this.prisma.cashTransaction.aggregate({
                where: createdAtFilter,
                _sum: { amount: true },
                _count: { _all: true },
            }),
            this.prisma.settlement.groupBy({
                by: ['status'],
                _count: { _all: true },
                _sum: { grossRevenue: true, platformFee: true, netAmount: true },
            }),
        ]);
        const countBy = (rows) => rows.reduce((acc, r) => {
            acc[r.status] = r._count._all;
            return acc;
        }, {});
        const orgByStatus = countBy(organizerGroups);
        const eventByStatus = countBy(eventGroups);
        const orderByStatus = countBy(orderGroups);
        const ticketByStatus = countBy(ticketGroups);
        const onlineGrossSales = paidOrders.reduce((s, o) => s + o.totalAmount, 0);
        const totalInternetFees = paidOrders.reduce((s, o) => s + (o.internetFee || 0), 0);
        const totalDiscounts = paidOrders.reduce((s, o) => s + (o.discountAmount || 0), 0);
        const totalTicketsSoldOnline = paidOrders.reduce((s, o) => s + o.orderItems.reduce((q, it) => q + (it.qty || 0), 0), 0);
        const cashPosSales = Number(cashAgg._sum.amount || 0);
        const totalGrossRevenue = onlineGrossSales + cashPosSales;
        const estimatedPlatformFee5Pct = Math.round(onlineGrossSales * 0.05);
        const totalTicketsIssued = Object.values(ticketByStatus).reduce((a, b) => a + b, 0);
        const checkedInCount = ticketByStatus['CHECKED_IN'] || 0;
        return {
            period: {
                from: dateRange.gte?.toISOString() || null,
                to: dateRange.lte?.toISOString() || null,
            },
            organizers: {
                total: Object.values(orgByStatus).reduce((a, b) => a + b, 0),
                active: orgByStatus['active'] || 0,
                pending: orgByStatus['pending'] || 0,
                suspended: orgByStatus['suspended'] || 0,
            },
            events: {
                total: Object.values(eventByStatus).reduce((a, b) => a + b, 0),
                published: eventByStatus['PUBLISHED'] || 0,
                draft: eventByStatus['DRAFT'] || 0,
                ended: eventByStatus['ENDED'] || 0,
                cancelled: eventByStatus['CANCELLED'] || 0,
            },
            orders: {
                total: Object.values(orderByStatus).reduce((a, b) => a + b, 0),
                paid: orderByStatus['PAID'] || 0,
                pending: orderByStatus['PENDING'] || 0,
                expired: orderByStatus['EXPIRED'] || 0,
                cancelled: orderByStatus['CANCELLED'] || 0,
                refunded: orderByStatus['REFUNDED'] || 0,
            },
            attendance: {
                totalTicketsIssued,
                valid: ticketByStatus['VALID'] || 0,
                checkedIn: checkedInCount,
                transferPending: ticketByStatus['TRANSFER_PENDING'] || 0,
                cancelled: ticketByStatus['CANCELLED'] || 0,
                checkInRatePercent: totalTicketsIssued > 0
                    ? Number(((checkedInCount / totalTicketsIssued) * 100).toFixed(2))
                    : 0,
            },
            financials: {
                currency: 'IDR',
                onlineGrossSales,
                cashPosSales,
                cashPosTransactionsCount: cashAgg._count._all,
                totalGrossRevenue,
                totalTicketsSoldOnline,
                totalInternetFees,
                totalDiscounts,
                estimatedPlatformFee5Pct,
            },
            settlements: settlementGroups.map((s) => ({
                status: s.status,
                count: s._count._all,
                grossRevenue: Number(s._sum.grossRevenue || 0),
                platformFee: Number(s._sum.platformFee || 0),
                netAmount: Number(s._sum.netAmount || 0),
            })),
        };
    }
    async getEvents(query) {
        const page = query.page || 1;
        const limit = query.limit || 25;
        const skip = (page - 1) * limit;
        const dateRange = this.parseDateRange(query.from, query.to);
        const where = {};
        if (query.status)
            where.status = query.status;
        if (query.organizerId)
            where.organizerId = query.organizerId;
        if (dateRange.gte || dateRange.lte) {
            where.startDate = dateRange;
        }
        if (query.search) {
            where.OR = [
                { title: { contains: query.search, mode: 'insensitive' } },
                { slug: { contains: query.search, mode: 'insensitive' } },
                { location: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [total, events] = await Promise.all([
            this.prisma.event.count({ where }),
            this.prisma.event.findMany({
                where,
                skip,
                take: limit,
                include: {
                    organizer: {
                        select: { id: true, name: true, slug: true, status: true },
                    },
                    ticketCategories: {
                        select: { id: true, name: true, price: true, quota: true, sold: true },
                    },
                    orders: {
                        where: { status: 'PAID' },
                        select: { totalAmount: true },
                    },
                    tickets: {
                        select: { status: true },
                    },
                },
                orderBy: { startDate: 'desc' },
            }),
        ]);
        const data = events.map((ev) => {
            const totalQuota = ev.ticketCategories.reduce((s, c) => s + c.quota, 0);
            const totalSold = ev.ticketCategories.reduce((s, c) => s + c.sold, 0);
            const checkedIn = ev.tickets.filter((t) => t.status === 'CHECKED_IN').length;
            const grossRevenue = ev.orders.reduce((s, o) => s + o.totalAmount, 0);
            return {
                id: ev.id,
                title: ev.title,
                slug: ev.slug,
                status: ev.status,
                location: ev.location,
                capacity: ev.capacity,
                startDate: ev.startDate,
                endDate: ev.endDate,
                isDateTba: ev.isDateTba,
                hasSeatingLayout: ev.hasSeatingLayout,
                organizer: ev.organizer,
                ticketSummary: {
                    categoriesCount: ev.ticketCategories.length,
                    totalQuota,
                    totalSold,
                    remainingQuota: Math.max(0, totalQuota - totalSold),
                },
                salesSummary: {
                    paidOrdersCount: ev.orders.length,
                    grossRevenue,
                },
                attendanceSummary: {
                    totalTicketsIssued: ev.tickets.length,
                    checkedIn,
                },
            };
        });
        return {
            data,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getEventDetail(idOrSlug) {
        const event = await this.prisma.event.findFirst({
            where: {
                OR: [{ id: idOrSlug }, { slug: idOrSlug }],
            },
            include: {
                organizer: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        status: true,
                        plan: true,
                        contactEmail: true,
                    },
                },
                ticketCategories: {
                    orderBy: { price: 'asc' },
                },
                orders: {
                    select: {
                        status: true,
                        totalAmount: true,
                        discountAmount: true,
                        internetFee: true,
                    },
                },
                tickets: {
                    select: { status: true, isBlocked: true },
                },
                cashTransactions: {
                    select: { amount: true, type: true },
                },
                settlements: {
                    select: {
                        id: true,
                        grossRevenue: true,
                        platformFee: true,
                        affiliateCommissionTotal: true,
                        netAmount: true,
                        status: true,
                        paidAt: true,
                    },
                },
            },
        });
        if (!event) {
            throw new common_1.NotFoundException(`Event "${idOrSlug}" tidak ditemukan.`);
        }
        const paidOrders = event.orders.filter((o) => o.status === 'PAID');
        const onlineGross = paidOrders.reduce((s, o) => s + o.totalAmount, 0);
        const cashTotal = event.cashTransactions.reduce((s, c) => s + c.amount, 0);
        return {
            id: event.id,
            title: event.title,
            slug: event.slug,
            status: event.status,
            location: event.location,
            capacity: event.capacity,
            startDate: event.startDate,
            endDate: event.endDate,
            isDateTba: event.isDateTba,
            hasSeatingLayout: event.hasSeatingLayout,
            requireLogin: event.requireLogin,
            allowTicketTransfer: event.allowTicketTransfer,
            organizer: event.organizer,
            ticketCategories: event.ticketCategories.map((c) => ({
                id: c.id,
                name: c.name,
                price: c.price,
                quota: c.quota,
                sold: c.sold,
                remaining: Math.max(0, c.quota - c.sold),
                ticketPerPackage: c.ticketPerPackage,
                internetFee: c.internetFee,
                saleStartAt: c.saleStartAt,
                saleEndAt: c.saleEndAt,
            })),
            metrics: {
                totalOrders: event.orders.length,
                paidOrders: paidOrders.length,
                onlineGrossRevenue: onlineGross,
                cashPosRevenue: cashTotal,
                totalGrossRevenue: onlineGross + cashTotal,
                ticketsIssued: event.tickets.length,
                ticketsCheckedIn: event.tickets.filter((t) => t.status === 'CHECKED_IN')
                    .length,
                ticketsBlocked: event.tickets.filter((t) => t.isBlocked).length,
            },
            settlements: event.settlements,
        };
    }
    async getEventSales(query) {
        const dateRange = this.parseDateRange(query.from, query.to);
        const where = { status: 'PAID' };
        if (query.eventId)
            where.eventId = query.eventId;
        if (query.organizerId) {
            where.event = { organizerId: query.organizerId };
        }
        if (dateRange.gte || dateRange.lte) {
            where.createdAt = dateRange;
        }
        const cashWhere = {};
        if (query.eventId)
            cashWhere.eventId = query.eventId;
        if (query.organizerId)
            cashWhere.event = { organizerId: query.organizerId };
        if (dateRange.gte || dateRange.lte)
            cashWhere.createdAt = dateRange;
        const [orders, cashAgg] = await Promise.all([
            this.prisma.order.findMany({
                where,
                include: {
                    event: { select: { id: true, title: true, slug: true, status: true } },
                    orderItems: { select: { qty: true } },
                },
                orderBy: { createdAt: 'asc' },
            }),
            this.prisma.cashTransaction.aggregate({
                where: cashWhere,
                _sum: { amount: true },
                _count: { _all: true },
            }),
        ]);
        const groupBy = query.groupBy || 'day';
        const buckets = new Map();
        let totalTicketsSold = 0;
        let totalGrossRevenue = 0;
        let totalInternetFees = 0;
        let totalDiscounts = 0;
        for (const ord of orders) {
            const ticketsInOrd = ord.orderItems.reduce((s, it) => s + (it.qty || 0), 0);
            totalTicketsSold += ticketsInOrd;
            totalGrossRevenue += ord.totalAmount;
            totalInternetFees += ord.internetFee || 0;
            totalDiscounts += ord.discountAmount || 0;
            const key = groupBy === 'event'
                ? ord.eventId
                : this.getGroupKey(ord.createdAt, groupBy);
            const label = groupBy === 'event' ? ord.event?.title || ord.eventId : key;
            const existing = buckets.get(key) || {
                key,
                label,
                ordersCount: 0,
                ticketsSold: 0,
                grossRevenue: 0,
                internetFees: 0,
                discounts: 0,
                estimatedPlatformFee5Pct: 0,
            };
            existing.ordersCount += 1;
            existing.ticketsSold += ticketsInOrd;
            existing.grossRevenue += ord.totalAmount;
            existing.internetFees += ord.internetFee || 0;
            existing.discounts += ord.discountAmount || 0;
            existing.estimatedPlatformFee5Pct = Math.round(existing.grossRevenue * 0.05);
            buckets.set(key, existing);
        }
        const cashPosRevenue = Number(cashAgg._sum.amount || 0);
        return {
            period: {
                from: dateRange.gte?.toISOString() || null,
                to: dateRange.lte?.toISOString() || null,
            },
            groupBy,
            totals: {
                paidOrdersCount: orders.length,
                totalTicketsSold,
                onlineGrossRevenue: totalGrossRevenue,
                cashPosRevenue,
                combinedGrossRevenue: totalGrossRevenue + cashPosRevenue,
                totalInternetFees,
                totalDiscounts,
                estimatedPlatformFee5Pct: Math.round(totalGrossRevenue * 0.05),
            },
            breakdown: Array.from(buckets.values()),
        };
    }
    async getOrganizers(query) {
        const page = query.page || 1;
        const limit = query.limit || 25;
        const skip = (page - 1) * limit;
        const where = {};
        if (query.status)
            where.status = query.status;
        if (query.search) {
            where.OR = [
                { name: { contains: query.search, mode: 'insensitive' } },
                { slug: { contains: query.search, mode: 'insensitive' } },
                { contactEmail: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [total, organizers] = await Promise.all([
            this.prisma.organizer.count({ where }),
            this.prisma.organizer.findMany({
                where,
                skip,
                take: limit,
                include: {
                    events: {
                        select: {
                            id: true,
                            status: true,
                            orders: {
                                where: { status: 'PAID' },
                                select: { totalAmount: true },
                            },
                        },
                    },
                    settlements: {
                        select: { status: true, netAmount: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
        ]);
        const data = organizers.map((org) => {
            const paidOrdersCount = org.events.reduce((s, e) => s + e.orders.length, 0);
            const grossSales = org.events.reduce((s, e) => s + e.orders.reduce((os, o) => os + o.totalAmount, 0), 0);
            const settledPaid = org.settlements
                .filter((st) => st.status === 'paid')
                .reduce((s, st) => s + st.netAmount, 0);
            const settledPending = org.settlements
                .filter((st) => st.status !== 'paid')
                .reduce((s, st) => s + st.netAmount, 0);
            return {
                id: org.id,
                name: org.name,
                slug: org.slug,
                status: org.status,
                plan: org.plan,
                segment: org.segment,
                contactEmail: org.contactEmail,
                approvedAt: org.approvedAt,
                createdAt: org.createdAt,
                bankSummary: {
                    bankName: org.bankName,
                    maskedAccountNumber: this.maskAccountNumber(org.bankAccountNumber),
                },
                metrics: {
                    eventsTotal: org.events.length,
                    eventsPublished: org.events.filter((e) => e.status === 'PUBLISHED')
                        .length,
                    paidOrdersCount,
                    grossSales,
                    settledPaidAmount: settledPaid,
                    pendingSettlementAmount: settledPending,
                },
            };
        });
        return {
            data,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getOrders(query) {
        const page = query.page || 1;
        const limit = query.limit || 25;
        const skip = (page - 1) * limit;
        const dateRange = this.parseDateRange(query.from, query.to);
        const where = {};
        if (query.eventId)
            where.eventId = query.eventId;
        if (query.status)
            where.status = query.status;
        if (query.organizerId)
            where.event = { organizerId: query.organizerId };
        if (dateRange.gte || dateRange.lte)
            where.createdAt = dateRange;
        const [total, orders] = await Promise.all([
            this.prisma.order.count({ where }),
            this.prisma.order.findMany({
                where,
                skip,
                take: limit,
                include: {
                    event: {
                        select: {
                            id: true,
                            title: true,
                            slug: true,
                            organizer: { select: { id: true, name: true } },
                        },
                    },
                    payment: {
                        select: {
                            id: true,
                            provider: true,
                            externalId: true,
                            amount: true,
                            status: true,
                            paidAt: true,
                        },
                    },
                    partner: { select: { id: true, name: true, type: true } },
                    orderItems: {
                        include: {
                            ticketCategory: { select: { id: true, name: true } },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
        ]);
        const data = orders.map((ord) => ({
            orderId: ord.id,
            invoiceNumber: ord.payment?.externalId || `TAQTIX-ORD-${ord.id}`,
            status: ord.status,
            totalAmount: ord.totalAmount,
            discountAmount: ord.discountAmount,
            internetFee: ord.internetFee,
            createdAt: ord.createdAt,
            event: {
                id: ord.event.id,
                title: ord.event.title,
                slug: ord.event.slug,
            },
            organizer: ord.event.organizer,
            channel: ord.partner ? `partner:${ord.partner.name}` : 'online',
            payment: ord.payment,
            items: ord.orderItems.map((it) => ({
                categoryName: it.ticketCategory?.name || '-',
                qty: it.qty,
                unitPrice: it.unitPrice,
                internetFee: it.internetFee,
            })),
        }));
        return {
            data,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getPaymentsAndSettlements(query) {
        const page = query.page || 1;
        const limit = query.limit || 25;
        const skip = (page - 1) * limit;
        const dateRange = this.parseDateRange(query.from, query.to);
        const paymentWhere = {};
        if (query.paymentStatus)
            paymentWhere.status = query.paymentStatus;
        if (query.organizerId) {
            paymentWhere.order = { event: { organizerId: query.organizerId } };
        }
        if (dateRange.gte || dateRange.lte)
            paymentWhere.createdAt = dateRange;
        const settlementWhere = {};
        if (query.settlementStatus)
            settlementWhere.status = query.settlementStatus;
        if (query.organizerId)
            settlementWhere.organizerId = query.organizerId;
        if (dateRange.gte || dateRange.lte)
            settlementWhere.createdAt = dateRange;
        const [paymentTotals, payments, settlementTotals, settlements,] = await Promise.all([
            this.prisma.payment.groupBy({
                by: ['status'],
                where: paymentWhere,
                _count: { _all: true },
                _sum: { amount: true },
            }),
            this.prisma.payment.findMany({
                where: paymentWhere,
                skip,
                take: limit,
                include: {
                    order: {
                        select: {
                            id: true,
                            status: true,
                            event: { select: { id: true, title: true } },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.settlement.groupBy({
                by: ['status'],
                where: settlementWhere,
                _count: { _all: true },
                _sum: {
                    grossRevenue: true,
                    platformFee: true,
                    affiliateCommissionTotal: true,
                    netAmount: true,
                },
            }),
            this.prisma.settlement.findMany({
                where: settlementWhere,
                skip,
                take: limit,
                include: {
                    organizer: { select: { id: true, name: true } },
                    event: { select: { id: true, title: true } },
                },
                orderBy: { createdAt: 'desc' },
            }),
        ]);
        return {
            paymentsSummary: paymentTotals.map((p) => ({
                status: p.status,
                count: p._count._all,
                amount: Number(p._sum.amount || 0),
            })),
            recentPayments: payments.map((p) => ({
                id: p.id,
                orderId: p.orderId,
                invoiceNumber: p.externalId || `TAQTIX-ORD-${p.orderId}`,
                provider: p.provider,
                amount: p.amount,
                status: p.status,
                paidAt: p.paidAt,
                createdAt: p.createdAt,
                event: p.order?.event || null,
            })),
            settlementsSummary: settlementTotals.map((s) => ({
                status: s.status,
                count: s._count._all,
                grossRevenue: Number(s._sum.grossRevenue || 0),
                platformFee: Number(s._sum.platformFee || 0),
                affiliateCommissionTotal: Number(s._sum.affiliateCommissionTotal || 0),
                netAmount: Number(s._sum.netAmount || 0),
            })),
            settlements: settlements.map((s) => ({
                id: s.id,
                organizer: s.organizer,
                event: s.event,
                grossRevenue: s.grossRevenue,
                platformFee: s.platformFee,
                affiliateCommissionTotal: s.affiliateCommissionTotal,
                netAmount: s.netAmount,
                status: s.status,
                paidAt: s.paidAt,
                createdAt: s.createdAt,
            })),
        };
    }
    async getAttendanceReport(query) {
        const page = query.page || 1;
        const limit = query.limit || 25;
        const skip = (page - 1) * limit;
        const dateRange = this.parseDateRange(query.from, query.to);
        const eventWhere = {};
        if (query.eventId)
            eventWhere.id = query.eventId;
        if (dateRange.gte || dateRange.lte)
            eventWhere.startDate = dateRange;
        const [total, events] = await Promise.all([
            this.prisma.event.count({ where: eventWhere }),
            this.prisma.event.findMany({
                where: eventWhere,
                skip,
                take: limit,
                include: {
                    organizer: { select: { id: true, name: true } },
                    tickets: {
                        select: {
                            status: true,
                            isBlocked: true,
                            checkedInAt: true,
                            transferCount: true,
                        },
                    },
                },
                orderBy: { startDate: 'desc' },
            }),
        ]);
        const data = events.map((ev) => {
            const totalIssued = ev.tickets.length;
            const checkedIn = ev.tickets.filter((t) => t.status === 'CHECKED_IN').length;
            const validNotCheckedIn = ev.tickets.filter((t) => t.status === 'VALID' && !t.isBlocked).length;
            const transferred = ev.tickets.filter((t) => t.status === 'TRANSFER_PENDING' || t.transferCount > 0).length;
            const blocked = ev.tickets.filter((t) => t.isBlocked).length;
            return {
                eventId: ev.id,
                eventTitle: ev.title,
                eventStatus: ev.status,
                organizerName: ev.organizer.name,
                startDate: ev.startDate,
                totalTicketsIssued: totalIssued,
                checkedIn,
                validNotCheckedIn,
                transferred,
                blocked,
                checkInRatePercent: totalIssued > 0
                    ? Number(((checkedIn / totalIssued) * 100).toFixed(2))
                    : 0,
            };
        });
        return {
            data,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getRevenueSummary(from, to) {
        const dateRange = this.parseDateRange(from, to);
        const createdAtFilter = dateRange.gte || dateRange.lte ? { createdAt: dateRange } : {};
        const [paidOrders, cashAgg, settlements] = await Promise.all([
            this.prisma.order.findMany({
                where: { status: 'PAID', ...createdAtFilter },
                select: {
                    totalAmount: true,
                    discountAmount: true,
                    internetFee: true,
                    payment: { select: { provider: true, amount: true } },
                },
            }),
            this.prisma.cashTransaction.aggregate({
                where: createdAtFilter,
                _sum: { amount: true },
                _count: { _all: true },
            }),
            this.prisma.settlement.findMany({
                where: createdAtFilter,
                select: {
                    grossRevenue: true,
                    platformFee: true,
                    affiliateCommissionTotal: true,
                    netAmount: true,
                    status: true,
                },
            }),
        ]);
        const onlineGross = paidOrders.reduce((s, o) => s + o.totalAmount, 0);
        const totalInternetFee = paidOrders.reduce((s, o) => s + (o.internetFee || 0), 0);
        const totalDiscounts = paidOrders.reduce((s, o) => s + (o.discountAmount || 0), 0);
        const cashSales = Number(cashAgg._sum.amount || 0);
        const estimatedPlatformFee5Pct = Math.round(onlineGross * 0.05);
        const byProvider = {};
        for (const o of paidOrders) {
            const provider = o.payment?.provider || 'unknown';
            if (!byProvider[provider])
                byProvider[provider] = { count: 0, amount: 0 };
            byProvider[provider].count += 1;
            byProvider[provider].amount += o.totalAmount;
        }
        const settlementPlatformFeeRecorded = settlements.reduce((s, st) => s + st.platformFee, 0);
        const settlementNetToEo = settlements.reduce((s, st) => s + st.netAmount, 0);
        return {
            period: {
                from: dateRange.gte?.toISOString() || null,
                to: dateRange.lte?.toISOString() || null,
            },
            currency: 'IDR',
            onlineGrossSales: onlineGross,
            cashPosSales: cashSales,
            combinedGrossRevenue: onlineGross + cashSales,
            totalInternetFeesCollected: totalInternetFee,
            estimatedPlatformFee5Pct,
            totalDiscountsGiven: totalDiscounts,
            settlementsRecorded: {
                count: settlements.length,
                platformFeeTotal: settlementPlatformFeeRecorded,
                netToOrganizersTotal: settlementNetToEo,
            },
            paymentProviders: byProvider,
        };
    }
    async lookupTickets(query) {
        const trimmed = (query || '').trim();
        if (!trimmed) {
            throw new common_1.BadRequestException('Parameter "query" wajib diisi.');
        }
        const tickets = await this.prisma.ticket.findMany({
            where: {
                OR: [
                    { id: trimmed },
                    { wristbandCode: trimmed },
                    {
                        orderItem: {
                            OR: [
                                { orderId: trimmed },
                                {
                                    order: {
                                        payment: { externalId: trimmed },
                                    },
                                },
                            ],
                        },
                    },
                ],
            },
            include: {
                event: { select: { id: true, title: true, slug: true } },
                orderItem: {
                    include: {
                        ticketCategory: { select: { id: true, name: true, price: true } },
                        order: {
                            select: {
                                id: true,
                                status: true,
                                totalAmount: true,
                                createdAt: true,
                                payment: { select: { externalId: true, status: true, paidAt: true } },
                            },
                        },
                    },
                },
            },
            take: 25,
        });
        return tickets.map((t) => ({
            ticketId: t.id,
            status: t.status,
            isBlocked: t.isBlocked,
            wristbandCode: t.wristbandCode,
            attendeeName: t.attendeeName || t.orderItem.attendeeName,
            attendeeGender: t.attendeeGender,
            checkedInAt: t.checkedInAt,
            category: t.orderItem.ticketCategory?.name || '-',
            event: t.event,
            orderId: t.orderItem.order.id,
            orderStatus: t.orderItem.order.status,
            invoiceNumber: t.orderItem.order.payment?.externalId ||
                `TAQTIX-ORD-${t.orderItem.order.id}`,
        }));
    }
};
exports.HermesService = HermesService;
exports.HermesService = HermesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], HermesService);
//# sourceMappingURL=hermes.service.js.map