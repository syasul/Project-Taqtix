import type { Response } from 'express';
import { ParticipantsExcelService } from './participants-excel.service';
export declare class ParticipantsExcelController {
    private readonly participantsExcelService;
    constructor(participantsExcelService: ParticipantsExcelService);
    private sendExcelResponse;
    getParticipantsData(eventId: string, userId: string): Promise<{
        success: boolean;
        data: {
            rows: import("./excel-export.helper").ParticipantExcelRow[];
            summary: {
                totalParticipants: number;
                uniqueEmails: number;
                totalRevenue: number;
            };
        };
    }>;
    exportParticipantsExcel(eventId: string, userId: string, res: Response): Promise<Response<any, Record<string, any>>>;
    exportOrdersExcel(eventId: string, userId: string, res: Response): Promise<Response<any, Record<string, any>>>;
    exportAttendanceExcel(eventId: string, userId: string, res: Response): Promise<Response<any, Record<string, any>>>;
    exportFinancialSummaryExcel(eventId: string, userId: string, res: Response): Promise<Response<any, Record<string, any>>>;
    exportCrossEventSummaryExcel(userId: string, from: string, to: string, res: Response): Promise<Response<any, Record<string, any>>>;
}
