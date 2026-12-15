import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsInt,
  Min,
  Max,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';

export class HermesDateRangeDto {
  @ApiPropertyOptional({
    description: 'Tanggal awal filter (ISO 8601, misal 2026-12-01)',
  })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({
    description: 'Tanggal akhir filter (ISO 8601, misal 2026-12-31)',
  })
  @IsOptional()
  @IsString()
  to?: string;
}

export class HermesPaginationDto extends HermesDateRangeDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 25, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 25;
}

export class HermesEventsQueryDto extends HermesPaginationDto {
  @ApiPropertyOptional({
    enum: ['DRAFT', 'PUBLISHED', 'ENDED', 'CANCELLED'],
  })
  @IsOptional()
  @IsIn(['DRAFT', 'PUBLISHED', 'ENDED', 'CANCELLED'])
  status?: string;

  @ApiPropertyOptional({ description: 'Pencarian judul, slug, atau lokasi' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Filter ID organizer tertentu' })
  @IsOptional()
  @IsString()
  organizerId?: string;
}

export class HermesOrganizersQueryDto extends HermesPaginationDto {
  @ApiPropertyOptional({
    enum: ['pending', 'active', 'suspended'],
    description: 'Filter status akun organizer',
  })
  @IsOptional()
  @IsIn(['pending', 'active', 'suspended'])
  status?: string;

  @ApiPropertyOptional({ description: 'Pencarian nama atau slug EO' })
  @IsOptional()
  @IsString()
  search?: string;
}

export class HermesOrdersQueryDto extends HermesPaginationDto {
  @ApiPropertyOptional({ description: 'Filter berdasarkan eventId' })
  @IsOptional()
  @IsString()
  eventId?: string;

  @ApiPropertyOptional({ description: 'Filter berdasarkan organizerId' })
  @IsOptional()
  @IsString()
  organizerId?: string;

  @ApiPropertyOptional({
    enum: ['PENDING', 'PAID', 'EXPIRED', 'CANCELLED', 'REFUNDED'],
  })
  @IsOptional()
  @IsIn(['PENDING', 'PAID', 'EXPIRED', 'CANCELLED', 'REFUNDED'])
  status?: string;
}

export class HermesSalesReportQueryDto extends HermesDateRangeDto {
  @ApiPropertyOptional({
    enum: ['day', 'week', 'month', 'event'],
    default: 'day',
    description: 'Pengelompokan agregasi laporan penjualan',
  })
  @IsOptional()
  @IsIn(['day', 'week', 'month', 'event'])
  groupBy?: 'day' | 'week' | 'month' | 'event' = 'day';

  @ApiPropertyOptional({ description: 'Filter berdasarkan eventId' })
  @IsOptional()
  @IsString()
  eventId?: string;

  @ApiPropertyOptional({ description: 'Filter berdasarkan organizerId' })
  @IsOptional()
  @IsString()
  organizerId?: string;
}

export class HermesPaymentsSettlementsQueryDto extends HermesPaginationDto {
  @ApiPropertyOptional({
    enum: ['PENDING', 'SUCCESS', 'FAILED', 'EXPIRED'],
  })
  @IsOptional()
  @IsIn(['PENDING', 'SUCCESS', 'FAILED', 'EXPIRED'])
  paymentStatus?: string;

  @ApiPropertyOptional({
    enum: ['pending', 'processing', 'paid'],
  })
  @IsOptional()
  @IsIn(['pending', 'processing', 'paid'])
  settlementStatus?: string;

  @ApiPropertyOptional({ description: 'Filter organizerId' })
  @IsOptional()
  @IsString()
  organizerId?: string;
}

export class HermesAttendanceQueryDto extends HermesPaginationDto {
  @ApiPropertyOptional({ description: 'Filter berdasarkan eventId' })
  @IsOptional()
  @IsString()
  eventId?: string;
}

export class HermesTicketLookupQueryDto {
  @ApiPropertyOptional({
    description: 'Ticket ID, Order ID, atau No Faktur (TAQTIX-ORD-...)',
  })
  @IsString()
  query!: string;
}
