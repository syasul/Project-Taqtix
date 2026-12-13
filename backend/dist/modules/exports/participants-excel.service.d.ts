import { PrismaService } from '../prisma/prisma.service';
import { ParticipantExcelRow } from './excel-export.helper';
export interface ExcelExportResult {
    filename: string;
    buffer: Buffer;
    contentType: string;
}
export declare class ParticipantsExcelService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getOrganizerOrThrow;
    private verifyEventOwnership;
    private extractCustomValue;
    private formatBirthDate;
    private formatTicketActionStatus;
    private buildParticipantRows;
    getParticipantsData(eventId: string, userId: string): Promise<{
        rows: ParticipantExcelRow[];
        summary: {
            totalParticipants: number;
            uniqueEmails: number;
            totalRevenue: number;
        };
    }>;
    exportParticipantsExcel(eventId: string, userId: string): Promise<ExcelExportResult>;
    exportOrdersExcel(eventId: string, userId: string): Promise<ExcelExportResult>;
    exportAttendanceExcel(eventId: string, userId: string): Promise<ExcelExportResult>;
    exportFinancialSummaryExcel(eventId: string, userId: string): Promise<ExcelExportResult>;
    exportCrossEventSummaryExcel(userId: string, from?: string, to?: string): Promise<ExcelExportResult>;
}
