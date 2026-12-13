import {
  Controller,
  Get,
  HttpStatus,
  Param,
  Query,
  Res,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import {
  ExcelExportResult,
  ParticipantsExcelService,
} from './participants-excel.service';

@ApiTags('Organizer Exports')
@ApiBearerAuth()
@Roles('organizer', 'organizer_member')
@Controller('organizer')
export class ParticipantsExcelController {
  constructor(
    private readonly participantsExcelService: ParticipantsExcelService,
  ) {}

  private sendExcelResponse(result: ExcelExportResult, res: Response) {
    res.setHeader('Content-Type', result.contentType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${result.filename}"`,
    );
    return res.status(HttpStatus.OK).send(result.buffer);
  }

  @Get('events/:id/export/participants-data')
  @ApiOperation({
    summary:
      'Mengambil data pengunjung lengkap per tiket/peserta dalam JSON (termasuk jika 1 email membeli lebih dari 1 tiket)',
  })
  async getParticipantsData(
    @Param('id') eventId: string,
    @CurrentUser('id') userId: string,
  ) {
    const data = await this.participantsExcelService.getParticipantsData(
      eventId,
      userId,
    );
    return { success: true, data };
  }

  @Get('events/:id/export/participants-excel')
  @ApiOperation({
    summary:
      'Export data pengunjung lengkap format Excel (.xlsx) termasuk telepon terpisah dan harga pembelian per user',
  })
  async exportParticipantsExcel(
    @Param('id') eventId: string,
    @CurrentUser('id') userId: string,
    @Res() res: Response,
  ) {
    const result =
      await this.participantsExcelService.exportParticipantsExcel(
        eventId,
        userId,
      );
    return this.sendExcelResponse(result, res);
  }

  @Get('events/:id/export/orders-excel')
  @ApiOperation({
    summary: 'Export seluruh daftar pesanan event dalam format Excel (.xlsx)',
  })
  async exportOrdersExcel(
    @Param('id') eventId: string,
    @CurrentUser('id') userId: string,
    @Res() res: Response,
  ) {
    const result = await this.participantsExcelService.exportOrdersExcel(
      eventId,
      userId,
    );
    return this.sendExcelResponse(result, res);
  }

  @Get('events/:id/export/attendance-excel')
  @ApiOperation({
    summary: 'Export data kehadiran pengunjung event dalam format Excel (.xlsx)',
  })
  async exportAttendanceExcel(
    @Param('id') eventId: string,
    @CurrentUser('id') userId: string,
    @Res() res: Response,
  ) {
    const result = await this.participantsExcelService.exportAttendanceExcel(
      eventId,
      userId,
    );
    return this.sendExcelResponse(result, res);
  }

  @Get('events/:id/export/financial-summary-excel')
  @ApiOperation({
    summary: 'Export ringkasan keuangan event dalam format Excel (.xlsx)',
  })
  async exportFinancialSummaryExcel(
    @Param('id') eventId: string,
    @CurrentUser('id') userId: string,
    @Res() res: Response,
  ) {
    const result =
      await this.participantsExcelService.exportFinancialSummaryExcel(
        eventId,
        userId,
      );
    return this.sendExcelResponse(result, res);
  }

  @Get('export/cross-event-summary-excel')
  @ApiOperation({
    summary:
      'Export ringkasan lintas semua event organizer dalam format Excel (.xlsx)',
  })
  async exportCrossEventSummaryExcel(
    @CurrentUser('id') userId: string,
    @Query('from') from: string,
    @Query('to') to: string,
    @Res() res: Response,
  ) {
    const result =
      await this.participantsExcelService.exportCrossEventSummaryExcel(
        userId,
        from,
        to,
      );
    return this.sendExcelResponse(result, res);
  }
}
