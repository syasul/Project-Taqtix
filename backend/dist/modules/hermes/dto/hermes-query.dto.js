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
exports.HermesTicketLookupQueryDto = exports.HermesAttendanceQueryDto = exports.HermesPaymentsSettlementsQueryDto = exports.HermesSalesReportQueryDto = exports.HermesOrdersQueryDto = exports.HermesOrganizersQueryDto = exports.HermesEventsQueryDto = exports.HermesPaginationDto = exports.HermesDateRangeDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class HermesDateRangeDto {
    from;
    to;
}
exports.HermesDateRangeDto = HermesDateRangeDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Tanggal awal filter (ISO 8601, misal 2026-12-01)',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HermesDateRangeDto.prototype, "from", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Tanggal akhir filter (ISO 8601, misal 2026-12-31)',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HermesDateRangeDto.prototype, "to", void 0);
class HermesPaginationDto extends HermesDateRangeDto {
    page = 1;
    limit = 25;
}
exports.HermesPaginationDto = HermesPaginationDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: 1, minimum: 1 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], HermesPaginationDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: 25, minimum: 1, maximum: 100 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], HermesPaginationDto.prototype, "limit", void 0);
class HermesEventsQueryDto extends HermesPaginationDto {
    status;
    search;
    organizerId;
}
exports.HermesEventsQueryDto = HermesEventsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: ['DRAFT', 'PUBLISHED', 'ENDED', 'CANCELLED'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['DRAFT', 'PUBLISHED', 'ENDED', 'CANCELLED']),
    __metadata("design:type", String)
], HermesEventsQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Pencarian judul, slug, atau lokasi' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HermesEventsQueryDto.prototype, "search", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter ID organizer tertentu' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HermesEventsQueryDto.prototype, "organizerId", void 0);
class HermesOrganizersQueryDto extends HermesPaginationDto {
    status;
    search;
}
exports.HermesOrganizersQueryDto = HermesOrganizersQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: ['pending', 'active', 'suspended'],
        description: 'Filter status akun organizer',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['pending', 'active', 'suspended']),
    __metadata("design:type", String)
], HermesOrganizersQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Pencarian nama atau slug EO' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HermesOrganizersQueryDto.prototype, "search", void 0);
class HermesOrdersQueryDto extends HermesPaginationDto {
    eventId;
    organizerId;
    status;
}
exports.HermesOrdersQueryDto = HermesOrdersQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter berdasarkan eventId' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HermesOrdersQueryDto.prototype, "eventId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter berdasarkan organizerId' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HermesOrdersQueryDto.prototype, "organizerId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: ['PENDING', 'PAID', 'EXPIRED', 'CANCELLED', 'REFUNDED'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['PENDING', 'PAID', 'EXPIRED', 'CANCELLED', 'REFUNDED']),
    __metadata("design:type", String)
], HermesOrdersQueryDto.prototype, "status", void 0);
class HermesSalesReportQueryDto extends HermesDateRangeDto {
    groupBy = 'day';
    eventId;
    organizerId;
}
exports.HermesSalesReportQueryDto = HermesSalesReportQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: ['day', 'week', 'month', 'event'],
        default: 'day',
        description: 'Pengelompokan agregasi laporan penjualan',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['day', 'week', 'month', 'event']),
    __metadata("design:type", String)
], HermesSalesReportQueryDto.prototype, "groupBy", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter berdasarkan eventId' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HermesSalesReportQueryDto.prototype, "eventId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter berdasarkan organizerId' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HermesSalesReportQueryDto.prototype, "organizerId", void 0);
class HermesPaymentsSettlementsQueryDto extends HermesPaginationDto {
    paymentStatus;
    settlementStatus;
    organizerId;
}
exports.HermesPaymentsSettlementsQueryDto = HermesPaymentsSettlementsQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: ['PENDING', 'SUCCESS', 'FAILED', 'EXPIRED'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['PENDING', 'SUCCESS', 'FAILED', 'EXPIRED']),
    __metadata("design:type", String)
], HermesPaymentsSettlementsQueryDto.prototype, "paymentStatus", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: ['pending', 'processing', 'paid'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['pending', 'processing', 'paid']),
    __metadata("design:type", String)
], HermesPaymentsSettlementsQueryDto.prototype, "settlementStatus", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter organizerId' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HermesPaymentsSettlementsQueryDto.prototype, "organizerId", void 0);
class HermesAttendanceQueryDto extends HermesPaginationDto {
    eventId;
}
exports.HermesAttendanceQueryDto = HermesAttendanceQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter berdasarkan eventId' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HermesAttendanceQueryDto.prototype, "eventId", void 0);
class HermesTicketLookupQueryDto {
    query;
}
exports.HermesTicketLookupQueryDto = HermesTicketLookupQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Ticket ID, Order ID, atau No Faktur (TAQTIX-ORD-...)',
    }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HermesTicketLookupQueryDto.prototype, "query", void 0);
//# sourceMappingURL=hermes-query.dto.js.map