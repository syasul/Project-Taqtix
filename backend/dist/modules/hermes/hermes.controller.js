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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HermesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const public_decorator_1 = require("../../common/decorators/public.decorator");
const hermes_auth_guard_1 = require("./hermes-auth.guard");
const hermes_audit_interceptor_1 = require("./hermes-audit.interceptor");
const hermes_service_1 = require("./hermes.service");
const hermes_query_dto_1 = require("./dto/hermes-query.dto");
let HermesController = class HermesController {
    hermesService;
    constructor(hermesService) {
        this.hermesService = hermesService;
    }
    getHealth() {
        return this.hermesService.getHealth();
    }
    getOverview(query) {
        return this.hermesService.getPlatformOverview(query.from, query.to);
    }
    getEvents(query) {
        return this.hermesService.getEvents(query);
    }
    getEventDetail(idOrSlug) {
        return this.hermesService.getEventDetail(idOrSlug);
    }
    getSalesReport(query) {
        return this.hermesService.getEventSales(query);
    }
    getOrganizers(query) {
        return this.hermesService.getOrganizers(query);
    }
    getOrders(query) {
        return this.hermesService.getOrders(query);
    }
    getPaymentsAndSettlements(query) {
        return this.hermesService.getPaymentsAndSettlements(query);
    }
    getAttendance(query) {
        return this.hermesService.getAttendanceReport(query);
    }
    getRevenue(query) {
        return this.hermesService.getRevenueSummary(query.from, query.to);
    }
    lookupTickets(query) {
        return this.hermesService.lookupTickets(query.query);
    }
};
exports.HermesController = HermesController;
__decorate([
    (0, common_1.Get)('health'),
    (0, swagger_1.ApiOperation)({
        summary: 'Cek konektivitas, autentikasi, dan mode read-only integrasi Hermes',
    }),
    (0, swagger_1.ApiResponse)({ status: common_1.HttpStatus.OK, description: 'Koneksi valid & aktif.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], HermesController.prototype, "getHealth", null);
__decorate([
    (0, common_1.Get)('overview'),
    (0, swagger_1.ApiOperation)({
        summary: 'Ringkasan eksekutif platform TAQTIX (event, EO, order, tiket, revenue, settlement)',
    }),
    (0, swagger_1.ApiResponse)({ status: common_1.HttpStatus.OK, description: 'Ringkasan KPI platform.' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hermes_query_dto_1.HermesDateRangeDto]),
    __metadata("design:returntype", void 0)
], HermesController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Get)('events'),
    (0, swagger_1.ApiOperation)({
        summary: 'Daftar event beserta status publikasi, kuota, dan ringkasan penjualan',
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hermes_query_dto_1.HermesEventsQueryDto]),
    __metadata("design:returntype", void 0)
], HermesController.prototype, "getEvents", null);
__decorate([
    (0, common_1.Get)('events/:idOrSlug'),
    (0, swagger_1.ApiOperation)({
        summary: 'Detail event berdasarkan ID atau slug beserta metrik penjualan & kehadiran',
    }),
    (0, swagger_1.ApiParam)({ name: 'idOrSlug', description: 'Event UUID atau slug URL' }),
    __param(0, (0, common_1.Param)('idOrSlug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], HermesController.prototype, "getEventDetail", null);
__decorate([
    (0, common_1.Get)('sales-report'),
    (0, swagger_1.ApiOperation)({
        summary: 'Laporan penjualan tiket dan omzet teragregasi (harian, mingguan, bulanan, atau per event)',
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hermes_query_dto_1.HermesSalesReportQueryDto]),
    __metadata("design:returntype", void 0)
], HermesController.prototype, "getSalesReport", null);
__decorate([
    (0, common_1.Get)('organizers'),
    (0, swagger_1.ApiOperation)({
        summary: 'Daftar Event Organizer beserta status akun dan ringkasan penjualan/settlement',
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hermes_query_dto_1.HermesOrganizersQueryDto]),
    __metadata("design:returntype", void 0)
], HermesController.prototype, "getOrganizers", null);
__decorate([
    (0, common_1.Get)('orders'),
    (0, swagger_1.ApiOperation)({
        summary: 'Daftar transaksi order beserta status pembayaran dan item tiket',
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hermes_query_dto_1.HermesOrdersQueryDto]),
    __metadata("design:returntype", void 0)
], HermesController.prototype, "getOrders", null);
__decorate([
    (0, common_1.Get)('payments-settlements'),
    (0, swagger_1.ApiOperation)({
        summary: 'Ringkasan pembayaran gateway (DOKU) dan status pencairan settlement EO',
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hermes_query_dto_1.HermesPaymentsSettlementsQueryDto]),
    __metadata("design:returntype", void 0)
], HermesController.prototype, "getPaymentsAndSettlements", null);
__decorate([
    (0, common_1.Get)('attendance'),
    (0, swagger_1.ApiOperation)({
        summary: 'Laporan kehadiran dan status check-in tiket per event',
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hermes_query_dto_1.HermesAttendanceQueryDto]),
    __metadata("design:returntype", void 0)
], HermesController.prototype, "getAttendance", null);
__decorate([
    (0, common_1.Get)('revenue'),
    (0, swagger_1.ApiOperation)({
        summary: 'Laporan pendapatan platform, biaya internet/platform fee, diskon, kas tunai, dan settlement',
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hermes_query_dto_1.HermesDateRangeDto]),
    __metadata("design:returntype", void 0)
], HermesController.prototype, "getRevenue", null);
__decorate([
    (0, common_1.Get)('tickets/lookup'),
    (0, swagger_1.ApiOperation)({
        summary: 'Pencarian status tiket atau order berdasarkan Ticket ID, Order ID, atau No Faktur (tanpa raw QR)',
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [hermes_query_dto_1.HermesTicketLookupQueryDto]),
    __metadata("design:returntype", void 0)
], HermesController.prototype, "lookupTickets", null);
exports.HermesController = HermesController = __decorate([
    (0, swagger_1.ApiTags)('Hermes Chief of AI Integration (Read-Only)'),
    (0, swagger_1.ApiHeader)({
        name: 'X-Hermes-Api-Key',
        description: 'Kredensial khusus read-only untuk Hermes Chief of AI (atau gunakan Bearer token)',
        required: true,
    }),
    (0, public_decorator_1.Public)(),
    (0, common_1.UseGuards)(hermes_auth_guard_1.HermesReadOnlyGuard),
    (0, common_1.UseInterceptors)(hermes_audit_interceptor_1.HermesAuditInterceptor),
    (0, common_1.Controller)('hermes'),
    __metadata("design:paramtypes", [hermes_service_1.HermesService])
], HermesController);
//# sourceMappingURL=hermes.controller.js.map