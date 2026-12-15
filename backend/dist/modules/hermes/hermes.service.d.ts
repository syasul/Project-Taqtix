import { PrismaService } from '../prisma/prisma.service';
import { HermesAttendanceQueryDto, HermesEventsQueryDto, HermesOrdersQueryDto, HermesOrganizersQueryDto, HermesPaymentsSettlementsQueryDto, HermesSalesReportQueryDto } from './dto/hermes-query.dto';
export declare class HermesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private parseDateRange;
    private maskAccountNumber;
    private getGroupKey;
    getHealth(): {
        status: string;
        service: string;
        readOnly: boolean;
        environment: string;
        paymentGatewayEnv: string;
        timestamp: string;
    };
    getPlatformOverview(from?: string, to?: string): Promise<{
        period: {
            from: string | null;
            to: string | null;
        };
        organizers: {
            total: number;
            active: number;
            pending: number;
            suspended: number;
        };
        events: {
            total: number;
            published: number;
            draft: number;
            ended: number;
            cancelled: number;
        };
        orders: {
            total: number;
            paid: number;
            pending: number;
            expired: number;
            cancelled: number;
            refunded: number;
        };
        attendance: {
            totalTicketsIssued: number;
            valid: number;
            checkedIn: number;
            transferPending: number;
            cancelled: number;
            checkInRatePercent: number;
        };
        financials: {
            currency: string;
            onlineGrossSales: number;
            cashPosSales: number;
            cashPosTransactionsCount: number;
            totalGrossRevenue: number;
            totalTicketsSoldOnline: number;
            totalInternetFees: number;
            totalDiscounts: number;
            estimatedPlatformFee5Pct: number;
        };
        settlements: {
            status: string;
            count: number;
            grossRevenue: number;
            platformFee: number;
            netAmount: number;
        }[];
    }>;
    getEvents(query: HermesEventsQueryDto): Promise<{
        data: {
            id: string;
            title: string;
            slug: string;
            status: import("@prisma/client").$Enums.EventStatus;
            location: string;
            capacity: number | null;
            startDate: Date;
            endDate: Date;
            isDateTba: boolean;
            hasSeatingLayout: boolean;
            organizer: {
                id: string;
                name: string;
                slug: string;
                status: string;
            };
            ticketSummary: {
                categoriesCount: number;
                totalQuota: number;
                totalSold: number;
                remainingQuota: number;
            };
            salesSummary: {
                paidOrdersCount: number;
                grossRevenue: number;
            };
            attendanceSummary: {
                totalTicketsIssued: number;
                checkedIn: number;
            };
        }[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getEventDetail(idOrSlug: string): Promise<{
        id: string;
        title: string;
        slug: string;
        status: import("@prisma/client").$Enums.EventStatus;
        location: string;
        capacity: number | null;
        startDate: Date;
        endDate: Date;
        isDateTba: boolean;
        hasSeatingLayout: boolean;
        requireLogin: boolean;
        allowTicketTransfer: boolean;
        organizer: {
            id: string;
            name: string;
            slug: string;
            contactEmail: string | null;
            status: string;
            plan: string;
        };
        ticketCategories: {
            id: string;
            name: string;
            price: number;
            quota: number;
            sold: number;
            remaining: number;
            ticketPerPackage: number;
            internetFee: number | null;
            saleStartAt: Date;
            saleEndAt: Date;
        }[];
        metrics: {
            totalOrders: number;
            paidOrders: number;
            onlineGrossRevenue: number;
            cashPosRevenue: number;
            totalGrossRevenue: number;
            ticketsIssued: number;
            ticketsCheckedIn: number;
            ticketsBlocked: number;
        };
        settlements: {
            id: string;
            status: string;
            paidAt: Date | null;
            grossRevenue: number;
            platformFee: number;
            affiliateCommissionTotal: number;
            netAmount: number;
        }[];
    }>;
    getEventSales(query: HermesSalesReportQueryDto): Promise<{
        period: {
            from: string | null;
            to: string | null;
        };
        groupBy: "event" | "week" | "day" | "month";
        totals: {
            paidOrdersCount: number;
            totalTicketsSold: number;
            onlineGrossRevenue: number;
            cashPosRevenue: number;
            combinedGrossRevenue: number;
            totalInternetFees: number;
            totalDiscounts: number;
            estimatedPlatformFee5Pct: number;
        };
        breakdown: {
            key: string;
            label: string;
            ordersCount: number;
            ticketsSold: number;
            grossRevenue: number;
            internetFees: number;
            discounts: number;
            estimatedPlatformFee5Pct: number;
        }[];
    }>;
    getOrganizers(query: HermesOrganizersQueryDto): Promise<{
        data: {
            id: string;
            name: string;
            slug: string;
            status: string;
            plan: string;
            segment: string | null;
            contactEmail: string | null;
            approvedAt: Date | null;
            createdAt: Date;
            bankSummary: {
                bankName: string | null;
                maskedAccountNumber: string | null;
            };
            metrics: {
                eventsTotal: number;
                eventsPublished: number;
                paidOrdersCount: number;
                grossSales: number;
                settledPaidAmount: number;
                pendingSettlementAmount: number;
            };
        }[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getOrders(query: HermesOrdersQueryDto): Promise<{
        data: {
            orderId: string;
            invoiceNumber: string;
            status: import("@prisma/client").$Enums.OrderStatus;
            totalAmount: number;
            discountAmount: number;
            internetFee: number;
            createdAt: Date;
            event: {
                id: string;
                title: string;
                slug: string;
            };
            organizer: {
                id: string;
                name: string;
            };
            channel: string;
            payment: {
                id: string;
                status: import("@prisma/client").$Enums.PaymentStatus;
                provider: string;
                externalId: string | null;
                amount: number;
                paidAt: Date | null;
            } | null;
            items: {
                categoryName: string;
                qty: number;
                unitPrice: number;
                internetFee: number;
            }[];
        }[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getPaymentsAndSettlements(query: HermesPaymentsSettlementsQueryDto): Promise<{
        paymentsSummary: {
            status: import("@prisma/client").$Enums.PaymentStatus;
            count: number;
            amount: number;
        }[];
        recentPayments: {
            id: string;
            orderId: string;
            invoiceNumber: string;
            provider: string;
            amount: number;
            status: import("@prisma/client").$Enums.PaymentStatus;
            paidAt: Date | null;
            createdAt: Date;
            event: {
                title: string;
                id: string;
            };
        }[];
        settlementsSummary: {
            status: string;
            count: number;
            grossRevenue: number;
            platformFee: number;
            affiliateCommissionTotal: number;
            netAmount: number;
        }[];
        settlements: {
            id: string;
            organizer: {
                id: string;
                name: string;
            };
            event: {
                title: string;
                id: string;
            };
            grossRevenue: number;
            platformFee: number;
            affiliateCommissionTotal: number;
            netAmount: number;
            status: string;
            paidAt: Date | null;
            createdAt: Date;
        }[];
    }>;
    getAttendanceReport(query: HermesAttendanceQueryDto): Promise<{
        data: {
            eventId: string;
            eventTitle: string;
            eventStatus: import("@prisma/client").$Enums.EventStatus;
            organizerName: string;
            startDate: Date;
            totalTicketsIssued: number;
            checkedIn: number;
            validNotCheckedIn: number;
            transferred: number;
            blocked: number;
            checkInRatePercent: number;
        }[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getRevenueSummary(from?: string, to?: string): Promise<{
        period: {
            from: string | null;
            to: string | null;
        };
        currency: string;
        onlineGrossSales: number;
        cashPosSales: number;
        combinedGrossRevenue: number;
        totalInternetFeesCollected: number;
        estimatedPlatformFee5Pct: number;
        totalDiscountsGiven: number;
        settlementsRecorded: {
            count: number;
            platformFeeTotal: number;
            netToOrganizersTotal: number;
        };
        paymentProviders: Record<string, {
            count: number;
            amount: number;
        }>;
    }>;
    lookupTickets(query: string): Promise<{
        ticketId: string;
        status: import("@prisma/client").$Enums.TicketStatus;
        isBlocked: boolean;
        wristbandCode: string | null;
        attendeeName: string;
        attendeeGender: string | null;
        checkedInAt: Date | null;
        category: string;
        event: {
            title: string;
            id: string;
            slug: string;
        };
        orderId: string;
        orderStatus: import("@prisma/client").$Enums.OrderStatus;
        invoiceNumber: string;
    }[]>;
}
