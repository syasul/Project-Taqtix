export declare class HermesDateRangeDto {
    from?: string;
    to?: string;
}
export declare class HermesPaginationDto extends HermesDateRangeDto {
    page?: number;
    limit?: number;
}
export declare class HermesEventsQueryDto extends HermesPaginationDto {
    status?: string;
    search?: string;
    organizerId?: string;
}
export declare class HermesOrganizersQueryDto extends HermesPaginationDto {
    status?: string;
    search?: string;
}
export declare class HermesOrdersQueryDto extends HermesPaginationDto {
    eventId?: string;
    organizerId?: string;
    status?: string;
}
export declare class HermesSalesReportQueryDto extends HermesDateRangeDto {
    groupBy?: 'day' | 'week' | 'month' | 'event';
    eventId?: string;
    organizerId?: string;
}
export declare class HermesPaymentsSettlementsQueryDto extends HermesPaginationDto {
    paymentStatus?: string;
    settlementStatus?: string;
    organizerId?: string;
}
export declare class HermesAttendanceQueryDto extends HermesPaginationDto {
    eventId?: string;
}
export declare class HermesTicketLookupQueryDto {
    query: string;
}
