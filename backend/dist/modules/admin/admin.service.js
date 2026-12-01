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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const settlements_service_1 = require("../settlements/settlements.service");
const payments_service_1 = require("../payments/payments.service");
const bcrypt = __importStar(require("bcrypt"));
let AdminService = class AdminService {
    prisma;
    settlementsService;
    paymentsService;
    constructor(prisma, settlementsService, paymentsService) {
        this.prisma = prisma;
        this.settlementsService = settlementsService;
        this.paymentsService = paymentsService;
    }
    async getOrganizers() {
        const orgs = await this.prisma.organizer.findMany({
            include: {
                user: {
                    select: {
                        email: true,
                    },
                },
                _count: {
                    select: {
                        events: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        return orgs.map((o) => ({
            id: o.id,
            name: o.name,
            slug: o.slug,
            email: o.user.email,
            phone: o.phone || '08123456789',
            status: o.status || 'pending',
            plan: o.plan,
            segment: o.segment,
            bankAccount: o.bankAccount,
            internetFee: o.internetFee ?? 0,
            createdAt: o.createdAt.toISOString(),
            approvedAt: o.approvedAt ? o.approvedAt.toISOString() : null,
            approvedBy: o.approvedBy || null,
            eventCount: o._count.events,
        }));
    }
    async createOrganizer(dto) {
        const existingUser = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (existingUser) {
            throw new common_1.BadRequestException('Email sudah terdaftar dalam sistem.');
        }
        const password = dto.password || 'Taqtix2026!';
        const passwordHash = await bcrypt.hash(password, 10);
        const user = await this.prisma.user.create({
            data: {
                email: dto.email,
                passwordHash,
                role: 'organizer',
            },
        });
        const slug = dto.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') + `-${Date.now().toString().slice(-4)}`;
        const organizer = await this.prisma.organizer.create({
            data: {
                userId: user.id,
                name: dto.name,
                slug,
                phone: dto.phone || null,
                segment: dto.segment || 'event_builder',
                plan: dto.plan || 'starter',
                bankAccount: dto.bankAccount || '',
                status: 'active',
                approvedAt: new Date(),
                approvedBy: 'mainadmin',
            },
        });
        await this.prisma.organizerMember.create({
            data: {
                organizerId: organizer.id,
                userId: user.id,
                email: user.email,
                role: 'owner',
                status: 'active',
                invitedBy: user.id,
                joinedAt: new Date(),
            },
        });
        return {
            id: organizer.id,
            name: organizer.name,
            email: user.email,
            phone: organizer.phone || '08123456789',
            slug: organizer.slug,
            plan: organizer.plan,
            segment: organizer.segment,
            bankAccount: organizer.bankAccount,
            status: organizer.status,
            createdAt: organizer.createdAt.toISOString(),
            eventCount: 0,
        };
    }
    async deleteOrganizer(id) {
        const org = await this.prisma.organizer.findUnique({
            where: { id },
        });
        if (!org) {
            throw new common_1.NotFoundException('Organizer tidak ditemukan');
        }
        await this.prisma.organizer.delete({
            where: { id },
        });
        await this.prisma.user
            .delete({
            where: { id: org.userId },
        })
            .catch(() => { });
        return { id, message: 'Organizer berhasil dihapus' };
    }
    async updateOrganizerSegmentAndPlan(organizerId, dto) {
        const organizer = await this.prisma.organizer.findUnique({
            where: { id: organizerId },
        });
        if (!organizer) {
            throw new common_1.NotFoundException('Organizer tidak ditemukan');
        }
        return this.prisma.organizer.update({
            where: { id: organizerId },
            data: {
                name: dto.name !== undefined ? dto.name : organizer.name,
                phone: dto.phone !== undefined ? dto.phone : organizer.phone,
                status: dto.status !== undefined ? dto.status : organizer.status,
                segment: dto.segment !== undefined ? dto.segment : organizer.segment,
                plan: dto.plan !== undefined ? dto.plan : organizer.plan,
                bankAccount: dto.bankAccount !== undefined ? dto.bankAccount : organizer.bankAccount,
                internetFee: dto.internetFee !== undefined
                    ? dto.internetFee
                    : organizer.internetFee,
                planStartedAt: dto.plan && dto.plan !== organizer.plan
                    ? new Date()
                    : organizer.planStartedAt,
                planExpiresAt: dto.planExpiresAt
                    ? new Date(dto.planExpiresAt)
                    : organizer.planExpiresAt,
            },
        });
    }
    async createPartner(dto) {
        let passwordHash = undefined;
        if (dto.password) {
            passwordHash = await bcrypt.hash(dto.password, 10);
        }
        return this.prisma.partner.create({
            data: {
                eventId: dto.eventId,
                name: dto.name,
                type: dto.type || 'COMMUNITY',
                uniqueCode: dto.uniqueCode.toUpperCase(),
                promoCode: dto.promoCode ? dto.promoCode.toUpperCase() : null,
                commissionType: dto.commissionType || 'percentage',
                commissionValue: dto.commissionValue ?? 10.0,
                email: dto.email || null,
                passwordHash,
                idCardNumber: dto.idCardNumber || null,
                bankName: dto.bankName || null,
                bankAccountNumber: dto.bankAccountNumber || null,
                bankAccountName: dto.bankAccountName || null,
            },
            include: {
                event: {
                    select: {
                        title: true,
                    },
                },
            },
        });
    }
    async updatePartner(partnerId, dto) {
        const partner = await this.prisma.partner.findUnique({
            where: { id: partnerId },
        });
        if (!partner) {
            throw new common_1.NotFoundException('Partner tidak ditemukan');
        }
        return this.prisma.partner.update({
            where: { id: partnerId },
            data: {
                name: dto.name ?? partner.name,
                eventId: dto.eventId ?? partner.eventId,
                type: dto.type ?? partner.type,
                uniqueCode: dto.uniqueCode
                    ? dto.uniqueCode.toUpperCase()
                    : partner.uniqueCode,
                promoCode: dto.promoCode !== undefined
                    ? dto.promoCode?.toUpperCase()
                    : partner.promoCode,
                commissionType: dto.commissionType ?? partner.commissionType,
                commissionValue: dto.commissionValue ?? partner.commissionValue,
                email: dto.email ?? partner.email,
                idCardNumber: dto.idCardNumber !== undefined
                    ? dto.idCardNumber
                    : partner.idCardNumber,
                bankName: dto.bankName !== undefined ? dto.bankName : partner.bankName,
                bankAccountNumber: dto.bankAccountNumber !== undefined
                    ? dto.bankAccountNumber
                    : partner.bankAccountNumber,
                bankAccountName: dto.bankAccountName !== undefined
                    ? dto.bankAccountName
                    : partner.bankAccountName,
            },
            include: {
                event: {
                    select: {
                        title: true,
                    },
                },
            },
        });
    }
    async deletePartner(id) {
        const p = await this.prisma.partner.findUnique({
            where: { id },
        });
        if (!p) {
            throw new common_1.NotFoundException('Partner tidak ditemukan');
        }
        await this.prisma.partner.delete({
            where: { id },
        });
        return { id, message: 'Partner berhasil dihapus' };
    }
    async createLead(dto) {
        return this.prisma.enterpriseLead.create({
            data: {
                name: dto.name,
                organizationName: dto.organizationName,
                email: dto.email,
                phone: dto.phone,
                message: dto.message,
                status: 'new',
            },
        });
    }
    async getLeads() {
        return this.prisma.enterpriseLead.findMany({
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateLeadStatus(leadId, status) {
        const lead = await this.prisma.enterpriseLead.findUnique({
            where: { id: leadId },
        });
        if (!lead) {
            throw new common_1.NotFoundException('Lead tidak ditemukan');
        }
        return this.prisma.enterpriseLead.update({
            where: { id: leadId },
            data: { status },
        });
    }
    async assignLead(leadId, adminId) {
        const lead = await this.prisma.enterpriseLead.findUnique({
            where: { id: leadId },
        });
        if (!lead) {
            throw new common_1.NotFoundException('Lead tidak ditemukan');
        }
        return this.prisma.enterpriseLead.update({
            where: { id: leadId },
            data: { assignedTo: adminId },
        });
    }
    async getBillingOversight() {
        const organizers = await this.prisma.organizer.findMany({
            include: {
                user: {
                    select: {
                        email: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        return organizers.map((org) => {
            const now = new Date();
            let status = 'active';
            if (org.planExpiresAt && org.planExpiresAt < now) {
                status = 'expired';
            }
            return {
                id: org.id,
                name: org.name,
                email: org.user.email,
                plan: org.plan,
                segment: org.segment || 'event_builder',
                status,
                planStartedAt: org.planStartedAt,
                planExpiresAt: org.planExpiresAt,
            };
        });
    }
    async getPartnersOversight() {
        return this.prisma.partner.findMany({
            include: {
                event: {
                    select: {
                        title: true,
                    },
                },
            },
            orderBy: { revenueGenerated: 'desc' },
        });
    }
    async getEvents() {
        const events = await this.prisma.event.findMany({
            include: {
                organizer: true,
                ticketCategories: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        return events.map((e) => ({
            id: e.id,
            title: e.title,
            slug: e.slug,
            organizerName: e.organizer.name,
            location: e.location,
            status: e.status.toLowerCase(),
            startDate: e.startDate.toISOString(),
            endDate: e.endDate.toISOString(),
            ticketsSold: e.ticketCategories.reduce((s, tc) => s + tc.sold, 0),
            quota: e.ticketCategories.reduce((s, tc) => s + tc.quota, 0),
            allowTicketTransfer: e.allowTicketTransfer ?? true,
            internetFee: e.internetFee ?? 0,
            organizerInternetFee: e.organizer.internetFee ?? 0,
            ticketCategories: e.ticketCategories.map((tc) => ({
                id: tc.id,
                name: tc.name,
                price: tc.price,
                quota: tc.quota,
                sold: tc.sold,
                ticketPerPackage: tc.ticketPerPackage,
                internetFee: tc.internetFee,
            })),
        }));
    }
    async approveEvent(eventId) {
        const event = await this.prisma.event.findUnique({
            where: { id: eventId },
        });
        if (!event)
            throw new common_1.NotFoundException('Event tidak ditemukan');
        return this.prisma.event.update({
            where: { id: eventId },
            data: { status: 'PUBLISHED' },
        });
    }
    async rejectEvent(eventId, reason) {
        const event = await this.prisma.event.findUnique({
            where: { id: eventId },
        });
        if (!event)
            throw new common_1.NotFoundException('Event tidak ditemukan');
        return this.prisma.event.update({
            where: { id: eventId },
            data: { status: 'CANCELLED' },
        });
    }
    async getDashboard() {
        const [totalOrganizers, activeOrganizers, pendingApprovals, totalEvents, publishedEvents, paidOrders,] = await Promise.all([
            this.prisma.organizer.count(),
            this.prisma.organizer.count({ where: { status: 'active' } }),
            this.prisma.organizer.count({ where: { status: 'pending' } }),
            this.prisma.event.count(),
            this.prisma.event.count({ where: { status: 'PUBLISHED' } }),
            this.prisma.order.findMany({
                where: { status: 'PAID' },
                select: {
                    totalAmount: true,
                    createdAt: true,
                    orderItems: {
                        select: { qty: true },
                    },
                },
            }),
        ]);
        const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
        const platformFee = Math.round(totalRevenue * 0.05);
        let pendingSettlements = 0;
        try {
            pendingSettlements = await this.prisma.settlement.count({
                where: { status: 'pending' },
            });
        }
        catch { }
        const metrics = {
            activeOrganizers,
            totalOrganizers,
            publishedEvents,
            totalEvents,
            platformRevenue: totalRevenue,
            feesCollected: platformFee,
            pendingApprovals,
            pendingSettlements,
        };
        const now = new Date();
        const monthNames = [
            'Jan',
            'Feb',
            'Mar',
            'Apr',
            'Mei',
            'Jun',
            'Jul',
            'Agu',
            'Sep',
            'Okt',
            'Nov',
            'Des',
        ];
        const weeklySales = Array.from({ length: 4 }, (_, i) => {
            const weeksAgo = 3 - i;
            const end = new Date(now);
            end.setHours(23, 59, 59, 999);
            end.setDate(end.getDate() - weeksAgo * 7);
            const start = new Date(end);
            start.setDate(start.getDate() - 6);
            start.setHours(0, 0, 0, 0);
            let revenue = 0;
            let sales = 0;
            let orderCount = 0;
            for (const order of paidOrders) {
                const orderDate = new Date(order.createdAt);
                if (orderDate >= start && orderDate <= end) {
                    revenue += order.totalAmount || 0;
                    sales += order.orderItems.reduce((s, item) => s + (item.qty || 0), 0);
                    orderCount += 1;
                }
            }
            const rangeLabel = `${start.getDate()} ${monthNames[start.getMonth()]} - ${end.getDate()} ${monthNames[end.getMonth()]}`;
            return {
                name: `Minggu ${i + 1}`,
                rangeLabel,
                sales,
                orderCount,
                revenue: Math.round(revenue),
                platformFee: Math.round(revenue * 0.05),
            };
        });
        const monthlySales = Array.from({ length: 6 }, (_, i) => {
            const monthsAgo = 5 - i;
            const targetDate = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
            const targetYear = targetDate.getFullYear();
            const targetMonth = targetDate.getMonth();
            let revenue = 0;
            let sales = 0;
            let orderCount = 0;
            for (const order of paidOrders) {
                const orderDate = new Date(order.createdAt);
                if (orderDate.getFullYear() === targetYear &&
                    orderDate.getMonth() === targetMonth) {
                    revenue += order.totalAmount || 0;
                    sales += order.orderItems.reduce((s, item) => s + (item.qty || 0), 0);
                    orderCount += 1;
                }
            }
            return {
                name: `${monthNames[targetMonth]} ${String(targetYear).slice(-2)}`,
                rangeLabel: `${monthNames[targetMonth]} ${targetYear}`,
                sales,
                orderCount,
                revenue: Math.round(revenue),
                platformFee: Math.round(revenue * 0.05),
            };
        });
        return {
            metrics,
            recentSales: weeklySales,
            weeklySales,
            monthlySales,
            totalOrganizers,
            activeOrganizers,
            totalEvents,
            publishedEvents,
            totalRevenue,
            platformFee,
        };
    }
    async getOrganizerById(id) {
        const o = await this.prisma.organizer.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        email: true,
                    },
                },
                events: {
                    include: {
                        ticketCategories: true,
                    },
                    orderBy: { createdAt: 'desc' },
                },
            },
        });
        if (!o)
            throw new common_1.NotFoundException('Organizer tidak ditemukan');
        return {
            id: o.id,
            name: o.name,
            slug: o.slug,
            email: o.user.email,
            phone: o.phone || '08123456789',
            status: o.status || 'pending',
            plan: o.plan,
            segment: o.segment,
            bankAccount: o.bankAccount,
            internetFee: o.internetFee ?? 0,
            createdAt: o.createdAt.toISOString(),
            approvedAt: o.approvedAt ? o.approvedAt.toISOString() : null,
            approvedBy: o.approvedBy || null,
            events: o.events.map((e) => ({
                id: e.id,
                title: e.title,
                slug: e.slug,
                status: e.status.toLowerCase(),
                location: e.location,
                startDate: e.startDate.toISOString(),
                endDate: e.endDate.toISOString(),
                ticketsSold: e.ticketCategories.reduce((s, tc) => s + tc.sold, 0),
                quota: e.ticketCategories.reduce((s, tc) => s + tc.quota, 0),
            })),
        };
    }
    async approveOrganizer(id, adminId) {
        const organizer = await this.prisma.organizer.findUnique({ where: { id } });
        if (!organizer)
            throw new common_1.NotFoundException('Organizer tidak ditemukan');
        const updated = await this.prisma.organizer.update({
            where: { id },
            data: {
                status: 'active',
                approvedAt: new Date(),
                approvedBy: adminId || 'admin',
            },
        });
        await this.recordAuditLog(adminId || 'admin', 'approve_organizer', id, 'organizer', { organizerName: organizer.name, previousStatus: organizer.status });
        return updated;
    }
    async suspendOrganizer(id, adminId) {
        const organizer = await this.prisma.organizer.findUnique({ where: { id } });
        if (!organizer)
            throw new common_1.NotFoundException('Organizer tidak ditemukan');
        const updated = await this.prisma.organizer.update({
            where: { id },
            data: {
                status: 'suspended',
            },
        });
        await this.recordAuditLog(adminId || 'admin', 'suspend_organizer', id, 'organizer', { organizerName: organizer.name, previousStatus: organizer.status });
        return updated;
    }
    async updatePlan(id, plan, adminId) {
        const organizer = await this.prisma.organizer.findUnique({ where: { id } });
        if (!organizer)
            throw new common_1.NotFoundException('Organizer tidak ditemukan');
        const updated = await this.prisma.organizer.update({
            where: { id },
            data: {
                plan,
                planStartedAt: new Date(),
            },
        });
        await this.recordAuditLog(adminId || 'admin', 'change_plan', id, 'organizer', { previousPlan: organizer.plan, newPlan: plan });
        return updated;
    }
    async forceUnpublishEvent(id, adminId) {
        const event = await this.prisma.event.findUnique({ where: { id } });
        if (!event)
            throw new common_1.NotFoundException('Event tidak ditemukan');
        const updated = await this.prisma.event.update({
            where: { id },
            data: {
                status: 'DRAFT',
            },
        });
        await this.recordAuditLog(adminId || 'admin', 'force_unpublish', id, 'event', { eventTitle: event.title, previousStatus: event.status });
        return updated;
    }
    async searchOrders(query) {
        const where = {};
        if (query) {
            where.OR = [
                { id: { contains: query, mode: 'insensitive' } },
                { buyer: { email: { contains: query, mode: 'insensitive' } } },
                {
                    orderItems: {
                        some: { attendeeName: { contains: query, mode: 'insensitive' } },
                    },
                },
            ];
        }
        const orders = await this.prisma.order.findMany({
            where,
            include: {
                buyer: { select: { email: true } },
                event: {
                    select: {
                        id: true,
                        title: true,
                        organizer: { select: { name: true } },
                    },
                },
                orderItems: { include: { ticketCategory: true } },
                payment: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });
        return orders.map((o) => {
            const firstItem = o.orderItems[0];
            return {
                id: o.id,
                eventId: o.eventId,
                eventTitle: o.event?.title || 'Event',
                organizerName: o.event?.organizer?.name || 'Organizer',
                buyerName: firstItem?.attendeeName || 'Pembeli',
                buyerEmail: o.buyer?.email || firstItem?.attendeeEmail || '-',
                buyerPhone: firstItem?.attendeePhone || '-',
                status: o.status.toLowerCase(),
                totalAmount: Number(o.totalAmount) || 0,
                discountAmount: Number(o.discountAmount) || 0,
                promoCode: o.promoCodeId,
                createdAt: o.createdAt.toISOString(),
                expiredAt: o.expiredAt ? o.expiredAt.toISOString() : null,
                items: o.orderItems.map((it) => ({
                    id: it.id,
                    name: it.ticketCategory?.name || 'Tiket',
                    categoryName: it.ticketCategory?.name || 'Tiket',
                    qty: Number(it.qty) || 1,
                    price: Number(it.unitPrice ?? it.ticketCategory?.price ?? 0),
                    unitPrice: Number(it.unitPrice ?? it.ticketCategory?.price ?? 0),
                    attendeeName: it.attendeeName,
                    attendeePhone: it.attendeePhone,
                })),
            };
        });
    }
    async calculateSettlements() {
        return this.settlementsService.calculatePendingSettlements();
    }
    async getSettlements() {
        return this.settlementsService.getSettlements();
    }
    async markSettlementPaid(id, adminId) {
        return this.settlementsService.markSettlementPaid(id, adminId || 'admin');
    }
    async getAuditLogs() {
        return this.prisma.auditLog.findMany({
            orderBy: { timestamp: 'desc' },
            take: 100,
        });
    }
    async updateEventInternetFee(eventId, dto, adminId) {
        const event = await this.prisma.event.findUnique({
            where: { id: eventId },
            include: { ticketCategories: true },
        });
        if (!event)
            throw new common_1.NotFoundException('Event tidak ditemukan');
        await this.prisma.$transaction(async (tx) => {
            await tx.event.update({
                where: { id: eventId },
                data: { internetFee: dto.internetFee },
            });
            if (dto.applyToAllCategories) {
                await tx.ticketCategory.updateMany({
                    where: { eventId },
                    data: { internetFee: dto.internetFee },
                });
            }
            else if (dto.categories && dto.categories.length > 0) {
                for (const cat of dto.categories) {
                    await tx.ticketCategory.update({
                        where: { id: cat.id },
                        data: { internetFee: cat.internetFee },
                    });
                }
            }
        });
        await this.recordAuditLog(adminId || 'admin', 'update_event_internet_fee', eventId, 'event', {
            internetFee: dto.internetFee,
            applyToAllCategories: dto.applyToAllCategories,
            categoriesCount: dto.categories?.length || 0,
        });
        return this.prisma.event.findUnique({
            where: { id: eventId },
            include: { ticketCategories: true },
        });
    }
    async toggleEventTransfer(eventId, allowTicketTransfer, adminId) {
        const event = await this.prisma.event.findUnique({
            where: { id: eventId },
        });
        if (!event)
            throw new common_1.NotFoundException('Event tidak ditemukan');
        const updated = await this.prisma.event.update({
            where: { id: eventId },
            data: { allowTicketTransfer },
        });
        await this.recordAuditLog(adminId || 'admin', 'toggle_event_transfer', eventId, 'event', { allowTicketTransfer });
        return updated;
    }
    async recordAuditLog(adminId, action, targetId, targetType, details) {
        try {
            return await this.prisma.auditLog.create({
                data: {
                    adminId,
                    action,
                    targetId,
                    targetType,
                    details: details || null,
                },
            });
        }
        catch (err) {
            console.error('Gagal mencatat audit log:', err);
        }
    }
    async syncOrderPayment(orderId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: { payment: true },
        });
        if (!order) {
            throw new common_1.NotFoundException('Pesanan tidak ditemukan');
        }
        const invoiceNumber = `TAQTIX-ORD-${order.id}`;
        const result = await this.paymentsService.checkDokuOrderStatus(invoiceNumber);
        const refreshed = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: { payment: true },
        });
        return {
            orderId,
            status: refreshed?.status.toLowerCase(),
            paymentStatus: refreshed?.payment?.status.toLowerCase(),
            gatewayResult: result,
        };
    }
    async markOrderPaid(orderId, adminId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: { payment: true },
        });
        if (!order) {
            throw new common_1.NotFoundException('Pesanan tidak ditemukan');
        }
        if (order.status === 'PAID') {
            return { success: true, message: 'Pesanan sudah berstatus LUNAS' };
        }
        await this.paymentsService.processPaymentSuccess(order.id, `MANUAL_ADMIN_${adminId || 'SUPERADMIN'}_${Date.now()}`, new Date());
        await this.recordAuditLog(adminId || 'admin', 'manual_mark_order_paid', orderId, 'order', { orderId, previousStatus: order.status });
        return {
            success: true,
            message: 'Pesanan berhasil diverifikasi dan ditandai LUNAS secara manual',
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        settlements_service_1.SettlementsService,
        payments_service_1.PaymentsService])
], AdminService);
//# sourceMappingURL=admin.service.js.map