import { AdminService } from './admin.service';
import { CreateOrganizerDto } from './dto/create-organizer.dto';
import { UpdateOrganizerDto } from './dto/update-organizer.dto';
import { CreatePartnerDto } from './dto/create-partner.dto';
import { UpdatePartnerDto } from './dto/update-partner.dto';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { UpdateEventFeeDto } from './dto/update-event-fee.dto';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getDashboard(): Promise<{
        success: boolean;
        data: {
            metrics: {
                activeOrganizers: number;
                totalOrganizers: number;
                publishedEvents: number;
                totalEvents: number;
                platformRevenue: number;
                feesCollected: number;
                pendingApprovals: number;
                pendingSettlements: number;
            };
            recentSales: {
                name: string;
                rangeLabel: string;
                sales: number;
                orderCount: number;
                revenue: number;
                platformFee: number;
            }[];
            weeklySales: {
                name: string;
                rangeLabel: string;
                sales: number;
                orderCount: number;
                revenue: number;
                platformFee: number;
            }[];
            monthlySales: {
                name: string;
                rangeLabel: string;
                sales: number;
                orderCount: number;
                revenue: number;
                platformFee: number;
            }[];
            totalOrganizers: number;
            activeOrganizers: number;
            totalEvents: number;
            publishedEvents: number;
            totalRevenue: number;
            platformFee: number;
        };
    }>;
    getOrganizers(): Promise<{
        success: boolean;
        data: {
            id: string;
            name: string;
            slug: string;
            email: string;
            phone: string;
            status: string;
            plan: string;
            segment: string | null;
            bankAccount: string | null;
            internetFee: number;
            createdAt: string;
            approvedAt: string | null;
            approvedBy: string | null;
            eventCount: number;
        }[];
    }>;
    getOrganizerById(id: string): Promise<{
        success: boolean;
        data: {
            id: string;
            name: string;
            slug: string;
            email: string;
            phone: string;
            status: string;
            plan: string;
            segment: string | null;
            bankAccount: string | null;
            internetFee: number;
            createdAt: string;
            approvedAt: string | null;
            approvedBy: string | null;
            events: {
                id: string;
                title: string;
                slug: string;
                status: string;
                location: string;
                startDate: string;
                endDate: string;
                ticketsSold: number;
                quota: number;
            }[];
        };
    }>;
    approveOrganizer(id: string, adminId: string): Promise<{
        success: boolean;
        data: {
            segment: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            userId: string;
            slug: string;
            phone: string | null;
            logoUrl: string | null;
            bannerUrl: string | null;
            bio: string | null;
            contactEmail: string | null;
            website: string | null;
            instagram: string | null;
            tiktok: string | null;
            youtube: string | null;
            bankName: string | null;
            bankAccountNumber: string | null;
            bankAccountHolder: string | null;
            status: string;
            bankAccount: string | null;
            plan: string;
            planStartedAt: Date | null;
            planExpiresAt: Date | null;
            integrations: import("@prisma/client/runtime/library").JsonValue | null;
            internetFee: number | null;
            approvedAt: Date | null;
            approvedBy: string | null;
        };
    }>;
    suspendOrganizer(id: string, adminId: string): Promise<{
        success: boolean;
        data: {
            segment: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            userId: string;
            slug: string;
            phone: string | null;
            logoUrl: string | null;
            bannerUrl: string | null;
            bio: string | null;
            contactEmail: string | null;
            website: string | null;
            instagram: string | null;
            tiktok: string | null;
            youtube: string | null;
            bankName: string | null;
            bankAccountNumber: string | null;
            bankAccountHolder: string | null;
            status: string;
            bankAccount: string | null;
            plan: string;
            planStartedAt: Date | null;
            planExpiresAt: Date | null;
            integrations: import("@prisma/client/runtime/library").JsonValue | null;
            internetFee: number | null;
            approvedAt: Date | null;
            approvedBy: string | null;
        };
    }>;
    updatePlan(id: string, dto: UpdatePlanDto, adminId: string): Promise<{
        success: boolean;
        data: {
            segment: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            userId: string;
            slug: string;
            phone: string | null;
            logoUrl: string | null;
            bannerUrl: string | null;
            bio: string | null;
            contactEmail: string | null;
            website: string | null;
            instagram: string | null;
            tiktok: string | null;
            youtube: string | null;
            bankName: string | null;
            bankAccountNumber: string | null;
            bankAccountHolder: string | null;
            status: string;
            bankAccount: string | null;
            plan: string;
            planStartedAt: Date | null;
            planExpiresAt: Date | null;
            integrations: import("@prisma/client/runtime/library").JsonValue | null;
            internetFee: number | null;
            approvedAt: Date | null;
            approvedBy: string | null;
        };
    }>;
    createOrganizer(dto: CreateOrganizerDto): Promise<{
        success: boolean;
        data: {
            id: string;
            name: string;
            email: string;
            phone: string;
            slug: string;
            plan: string;
            segment: string | null;
            bankAccount: string | null;
            status: string;
            createdAt: string;
            eventCount: number;
        };
    }>;
    deleteOrganizer(id: string): Promise<{
        success: boolean;
        data: {
            id: string;
            message: string;
        };
    }>;
    updateOrganizerById(id: string, dto: UpdateOrganizerDto): Promise<{
        success: boolean;
        data: {
            segment: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            userId: string;
            slug: string;
            phone: string | null;
            logoUrl: string | null;
            bannerUrl: string | null;
            bio: string | null;
            contactEmail: string | null;
            website: string | null;
            instagram: string | null;
            tiktok: string | null;
            youtube: string | null;
            bankName: string | null;
            bankAccountNumber: string | null;
            bankAccountHolder: string | null;
            status: string;
            bankAccount: string | null;
            plan: string;
            planStartedAt: Date | null;
            planExpiresAt: Date | null;
            integrations: import("@prisma/client/runtime/library").JsonValue | null;
            internetFee: number | null;
            approvedAt: Date | null;
            approvedBy: string | null;
        };
    }>;
    updateOrganizer(id: string, dto: UpdateOrganizerDto): Promise<{
        success: boolean;
        data: {
            segment: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            userId: string;
            slug: string;
            phone: string | null;
            logoUrl: string | null;
            bannerUrl: string | null;
            bio: string | null;
            contactEmail: string | null;
            website: string | null;
            instagram: string | null;
            tiktok: string | null;
            youtube: string | null;
            bankName: string | null;
            bankAccountNumber: string | null;
            bankAccountHolder: string | null;
            status: string;
            bankAccount: string | null;
            plan: string;
            planStartedAt: Date | null;
            planExpiresAt: Date | null;
            integrations: import("@prisma/client/runtime/library").JsonValue | null;
            internetFee: number | null;
            approvedAt: Date | null;
            approvedBy: string | null;
        };
    }>;
    getPartners(): Promise<{
        success: boolean;
        data: ({
            event: {
                title: string;
            };
        } & {
            promoCode: string | null;
            type: import("@prisma/client").$Enums.PartnerType;
            email: string | null;
            id: string;
            passwordHash: string | null;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            bankName: string | null;
            bankAccountNumber: string | null;
            uniqueCode: string;
            eventId: string;
            commissionType: string;
            commissionValue: number;
            clicks: number;
            conversions: number;
            revenueGenerated: number;
            commissionEarned: number;
            idCardNumber: string | null;
            bankAccountName: string | null;
        })[];
    }>;
    createPartner(dto: CreatePartnerDto): Promise<{
        success: boolean;
        data: {
            event: {
                title: string;
            };
        } & {
            promoCode: string | null;
            type: import("@prisma/client").$Enums.PartnerType;
            email: string | null;
            id: string;
            passwordHash: string | null;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            bankName: string | null;
            bankAccountNumber: string | null;
            uniqueCode: string;
            eventId: string;
            commissionType: string;
            commissionValue: number;
            clicks: number;
            conversions: number;
            revenueGenerated: number;
            commissionEarned: number;
            idCardNumber: string | null;
            bankAccountName: string | null;
        };
    }>;
    updatePartner(id: string, dto: UpdatePartnerDto): Promise<{
        success: boolean;
        data: {
            event: {
                title: string;
            };
        } & {
            promoCode: string | null;
            type: import("@prisma/client").$Enums.PartnerType;
            email: string | null;
            id: string;
            passwordHash: string | null;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            bankName: string | null;
            bankAccountNumber: string | null;
            uniqueCode: string;
            eventId: string;
            commissionType: string;
            commissionValue: number;
            clicks: number;
            conversions: number;
            revenueGenerated: number;
            commissionEarned: number;
            idCardNumber: string | null;
            bankAccountName: string | null;
        };
    }>;
    deletePartner(id: string): Promise<{
        success: boolean;
        data: {
            id: string;
            message: string;
        };
    }>;
    createLead(dto: CreateLeadDto): Promise<{
        success: boolean;
        data: {
            email: string;
            message: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            phone: string;
            status: string;
            organizationName: string;
            assignedTo: string | null;
        };
    }>;
    getLeads(): Promise<{
        success: boolean;
        data: {
            email: string;
            message: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            phone: string;
            status: string;
            organizationName: string;
            assignedTo: string | null;
        }[];
    }>;
    updateLeadStatus(id: string, status: string): Promise<{
        success: boolean;
        data: {
            email: string;
            message: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            phone: string;
            status: string;
            organizationName: string;
            assignedTo: string | null;
        };
    }>;
    assignLead(id: string, adminId: string): Promise<{
        success: boolean;
        data: {
            email: string;
            message: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            name: string;
            phone: string;
            status: string;
            organizationName: string;
            assignedTo: string | null;
        };
    }>;
    getBilling(): Promise<{
        success: boolean;
        data: {
            id: string;
            name: string;
            email: string;
            plan: string;
            segment: string;
            status: string;
            planStartedAt: Date | null;
            planExpiresAt: Date | null;
        }[];
    }>;
    getEvents(): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            slug: string;
            organizerName: string;
            location: string;
            status: string;
            startDate: string;
            endDate: string;
            ticketsSold: number;
            quota: number;
            allowTicketTransfer: boolean;
            internetFee: number;
            organizerInternetFee: number;
            ticketCategories: {
                id: string;
                name: string;
                price: number;
                quota: number;
                sold: number;
                ticketPerPackage: number;
                internetFee: number | null;
            }[];
        }[];
    }>;
    approveEvent(id: string): Promise<{
        success: boolean;
        data: {
            description: string | null;
            title: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            bannerUrl: string;
            status: import("@prisma/client").$Enums.EventStatus;
            internetFee: number | null;
            organizerId: string;
            capacity: number | null;
            location: string;
            isDateTba: boolean;
            startDate: Date;
            endDate: Date;
            requireLogin: boolean;
            hasSeatingLayout: boolean;
            seoTitle: string | null;
            seoDescription: string | null;
            seoKeywords: string | null;
            adminSeoKeywords: string | null;
            seoPriority: string | null;
            geofenceLat: number | null;
            geofenceLng: number | null;
            geofenceRadius: number | null;
            allowTicketTransfer: boolean;
        };
    }>;
    rejectEvent(id: string, reason?: string): Promise<{
        success: boolean;
        data: {
            description: string | null;
            title: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            bannerUrl: string;
            status: import("@prisma/client").$Enums.EventStatus;
            internetFee: number | null;
            organizerId: string;
            capacity: number | null;
            location: string;
            isDateTba: boolean;
            startDate: Date;
            endDate: Date;
            requireLogin: boolean;
            hasSeatingLayout: boolean;
            seoTitle: string | null;
            seoDescription: string | null;
            seoKeywords: string | null;
            adminSeoKeywords: string | null;
            seoPriority: string | null;
            geofenceLat: number | null;
            geofenceLng: number | null;
            geofenceRadius: number | null;
            allowTicketTransfer: boolean;
        };
    }>;
    forceUnpublishEvent(id: string, adminId: string): Promise<{
        success: boolean;
        data: {
            description: string | null;
            title: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            bannerUrl: string;
            status: import("@prisma/client").$Enums.EventStatus;
            internetFee: number | null;
            organizerId: string;
            capacity: number | null;
            location: string;
            isDateTba: boolean;
            startDate: Date;
            endDate: Date;
            requireLogin: boolean;
            hasSeatingLayout: boolean;
            seoTitle: string | null;
            seoDescription: string | null;
            seoKeywords: string | null;
            adminSeoKeywords: string | null;
            seoPriority: string | null;
            geofenceLat: number | null;
            geofenceLng: number | null;
            geofenceRadius: number | null;
            allowTicketTransfer: boolean;
        };
    }>;
    updateEventInternetFee(id: string, dto: UpdateEventFeeDto, adminId: string): Promise<{
        success: boolean;
        data: ({
            ticketCategories: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                name: string;
                internetFee: number | null;
                eventId: string;
                price: number;
                quota: number;
                sold: number;
                maxPerOrder: number;
                ticketPerPackage: number;
                saleStartAt: Date;
                saleEndAt: Date;
            }[];
        } & {
            description: string | null;
            title: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            bannerUrl: string;
            status: import("@prisma/client").$Enums.EventStatus;
            internetFee: number | null;
            organizerId: string;
            capacity: number | null;
            location: string;
            isDateTba: boolean;
            startDate: Date;
            endDate: Date;
            requireLogin: boolean;
            hasSeatingLayout: boolean;
            seoTitle: string | null;
            seoDescription: string | null;
            seoKeywords: string | null;
            adminSeoKeywords: string | null;
            seoPriority: string | null;
            geofenceLat: number | null;
            geofenceLng: number | null;
            geofenceRadius: number | null;
            allowTicketTransfer: boolean;
        }) | null;
    }>;
    toggleEventTransfer(id: string, allowTicketTransfer: boolean, adminId: string): Promise<{
        success: boolean;
        data: {
            description: string | null;
            title: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            bannerUrl: string;
            status: import("@prisma/client").$Enums.EventStatus;
            internetFee: number | null;
            organizerId: string;
            capacity: number | null;
            location: string;
            isDateTba: boolean;
            startDate: Date;
            endDate: Date;
            requireLogin: boolean;
            hasSeatingLayout: boolean;
            seoTitle: string | null;
            seoDescription: string | null;
            seoKeywords: string | null;
            adminSeoKeywords: string | null;
            seoPriority: string | null;
            geofenceLat: number | null;
            geofenceLng: number | null;
            geofenceRadius: number | null;
            allowTicketTransfer: boolean;
        };
    }>;
    searchOrders(q?: string): Promise<{
        success: boolean;
        data: {
            id: string;
            eventId: string;
            eventTitle: string;
            organizerName: string;
            buyerName: string;
            buyerEmail: string;
            buyerPhone: string;
            status: string;
            totalAmount: number;
            discountAmount: number;
            promoCode: string | null;
            createdAt: string;
            expiredAt: string | null;
            items: {
                id: string;
                name: string;
                categoryName: string;
                qty: number;
                price: number;
                unitPrice: number;
                attendeeName: string;
                attendeePhone: string;
            }[];
        }[];
    }>;
    syncOrderPayment(id: string): Promise<{
        success: boolean;
        data: {
            orderId: string;
            status: string | undefined;
            paymentStatus: string | undefined;
            gatewayResult: import("../payments/doku/doku.service").DokuCheckStatusResult | {
                success: boolean;
                transactionStatus: string;
                data: any;
            };
        };
    }>;
    markOrderPaid(id: string, adminId: string): Promise<{
        success: boolean;
        data: {
            success: boolean;
            message: string;
        };
    }>;
    getSettlements(): Promise<{
        success: boolean;
        data: {
            eventTitle: string;
            organizerName: string;
            bankAccount: string | null;
            organizer: {
                user: {
                    email: string;
                };
                id: string;
                name: string;
                phone: string | null;
                bankAccount: string | null;
            };
            event: {
                title: string;
                id: string;
                location: string;
                endDate: Date;
            };
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            organizerId: string;
            eventId: string;
            paidAt: Date | null;
            grossRevenue: number;
            platformFee: number;
            affiliateCommissionTotal: number;
            netAmount: number;
            paidBy: string | null;
        }[];
    }>;
    calculateSettlements(): Promise<{
        success: boolean;
        data: {
            processed: number;
            settlements: any[];
        };
    }>;
    markSettlementPaid(id: string, adminId: string): Promise<{
        success: boolean;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            organizerId: string;
            eventId: string;
            paidAt: Date | null;
            grossRevenue: number;
            platformFee: number;
            affiliateCommissionTotal: number;
            netAmount: number;
            paidBy: string | null;
        };
    }>;
    getAuditLogs(): Promise<{
        success: boolean;
        data: {
            id: string;
            adminId: string;
            action: string;
            targetId: string;
            targetType: string;
            details: import("@prisma/client/runtime/library").JsonValue | null;
            timestamp: Date;
        }[];
    }>;
}
