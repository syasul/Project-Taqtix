import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeader,
  ApiParam,
} from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { HermesReadOnlyGuard } from './hermes-auth.guard';
import { HermesAuditInterceptor } from './hermes-audit.interceptor';
import { HermesService } from './hermes.service';
import {
  HermesAttendanceQueryDto,
  HermesDateRangeDto,
  HermesEventsQueryDto,
  HermesOrdersQueryDto,
  HermesOrganizersQueryDto,
  HermesPaymentsSettlementsQueryDto,
  HermesSalesReportQueryDto,
  HermesTicketLookupQueryDto,
} from './dto/hermes-query.dto';

@ApiTags('Hermes Chief of AI Integration (Read-Only)')
@ApiHeader({
  name: 'X-Hermes-Api-Key',
  description:
    'Kredensial khusus read-only untuk Hermes Chief of AI (atau gunakan Bearer token)',
  required: true,
})
@Public()
@UseGuards(HermesReadOnlyGuard)
@UseInterceptors(HermesAuditInterceptor)
@Controller('hermes')
export class HermesController {
  constructor(private readonly hermesService: HermesService) {}

  @Get('health')
  @ApiOperation({
    summary: 'Cek konektivitas, autentikasi, dan mode read-only integrasi Hermes',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Koneksi valid & aktif.' })
  getHealth() {
    return this.hermesService.getHealth();
  }

  @Get('overview')
  @ApiOperation({
    summary:
      'Ringkasan eksekutif platform TAQTIX (event, EO, order, tiket, revenue, settlement)',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Ringkasan KPI platform.' })
  getOverview(@Query() query: HermesDateRangeDto) {
    return this.hermesService.getPlatformOverview(query.from, query.to);
  }

  @Get('events')
  @ApiOperation({
    summary: 'Daftar event beserta status publikasi, kuota, dan ringkasan penjualan',
  })
  getEvents(@Query() query: HermesEventsQueryDto) {
    return this.hermesService.getEvents(query);
  }

  @Get('events/:idOrSlug')
  @ApiOperation({
    summary: 'Detail event berdasarkan ID atau slug beserta metrik penjualan & kehadiran',
  })
  @ApiParam({ name: 'idOrSlug', description: 'Event UUID atau slug URL' })
  getEventDetail(@Param('idOrSlug') idOrSlug: string) {
    return this.hermesService.getEventDetail(idOrSlug);
  }

  @Get('sales-report')
  @ApiOperation({
    summary:
      'Laporan penjualan tiket dan omzet teragregasi (harian, mingguan, bulanan, atau per event)',
  })
  getSalesReport(@Query() query: HermesSalesReportQueryDto) {
    return this.hermesService.getEventSales(query);
  }

  @Get('organizers')
  @ApiOperation({
    summary: 'Daftar Event Organizer beserta status akun dan ringkasan penjualan/settlement',
  })
  getOrganizers(@Query() query: HermesOrganizersQueryDto) {
    return this.hermesService.getOrganizers(query);
  }

  @Get('orders')
  @ApiOperation({
    summary: 'Daftar transaksi order beserta status pembayaran dan item tiket',
  })
  getOrders(@Query() query: HermesOrdersQueryDto) {
    return this.hermesService.getOrders(query);
  }

  @Get('payments-settlements')
  @ApiOperation({
    summary: 'Ringkasan pembayaran gateway (DOKU) dan status pencairan settlement EO',
  })
  getPaymentsAndSettlements(@Query() query: HermesPaymentsSettlementsQueryDto) {
    return this.hermesService.getPaymentsAndSettlements(query);
  }

  @Get('attendance')
  @ApiOperation({
    summary: 'Laporan kehadiran dan status check-in tiket per event',
  })
  getAttendance(@Query() query: HermesAttendanceQueryDto) {
    return this.hermesService.getAttendanceReport(query);
  }

  @Get('revenue')
  @ApiOperation({
    summary:
      'Laporan pendapatan platform, biaya internet/platform fee, diskon, kas tunai, dan settlement',
  })
  getRevenue(@Query() query: HermesDateRangeDto) {
    return this.hermesService.getRevenueSummary(query.from, query.to);
  }

  @Get('tickets/lookup')
  @ApiOperation({
    summary:
      'Pencarian status tiket atau order berdasarkan Ticket ID, Order ID, atau No Faktur (tanpa raw QR)',
  })
  lookupTickets(@Query() query: HermesTicketLookupQueryDto) {
    return this.hermesService.lookupTickets(query.query);
  }
}
