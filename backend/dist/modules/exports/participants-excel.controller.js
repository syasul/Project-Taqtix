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
exports.ParticipantsExcelController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const participants_excel_service_1 = require("./participants-excel.service");
let ParticipantsExcelController = class ParticipantsExcelController {
    participantsExcelService;
    constructor(participantsExcelService) {
        this.participantsExcelService = participantsExcelService;
    }
    sendExcelResponse(result, res) {
        res.setHeader('Content-Type', result.contentType);
        res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
        return res.status(common_1.HttpStatus.OK).send(result.buffer);
    }
    async getParticipantsData(eventId, userId) {
        const data = await this.participantsExcelService.getParticipantsData(eventId, userId);
        return { success: true, data };
    }
    async exportParticipantsExcel(eventId, userId, res) {
        const result = await this.participantsExcelService.exportParticipantsExcel(eventId, userId);
        return this.sendExcelResponse(result, res);
    }
    async exportOrdersExcel(eventId, userId, res) {
        const result = await this.participantsExcelService.exportOrdersExcel(eventId, userId);
        return this.sendExcelResponse(result, res);
    }
    async exportAttendanceExcel(eventId, userId, res) {
        const result = await this.participantsExcelService.exportAttendanceExcel(eventId, userId);
        return this.sendExcelResponse(result, res);
    }
    async exportFinancialSummaryExcel(eventId, userId, res) {
        const result = await this.participantsExcelService.exportFinancialSummaryExcel(eventId, userId);
        return this.sendExcelResponse(result, res);
    }
    async exportCrossEventSummaryExcel(userId, from, to, res) {
        const result = await this.participantsExcelService.exportCrossEventSummaryExcel(userId, from, to);
        return this.sendExcelResponse(result, res);
    }
};
exports.ParticipantsExcelController = ParticipantsExcelController;
__decorate([
    (0, common_1.Get)('events/:id/export/participants-data'),
    (0, swagger_1.ApiOperation)({
        summary: 'Mengambil data pengunjung lengkap per tiket/peserta dalam JSON (termasuk jika 1 email membeli lebih dari 1 tiket)',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ParticipantsExcelController.prototype, "getParticipantsData", null);
__decorate([
    (0, common_1.Get)('events/:id/export/participants-excel'),
    (0, swagger_1.ApiOperation)({
        summary: 'Export data pengunjung lengkap format Excel (.xlsx) termasuk telepon terpisah dan harga pembelian per user',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], ParticipantsExcelController.prototype, "exportParticipantsExcel", null);
__decorate([
    (0, common_1.Get)('events/:id/export/orders-excel'),
    (0, swagger_1.ApiOperation)({
        summary: 'Export seluruh daftar pesanan event dalam format Excel (.xlsx)',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], ParticipantsExcelController.prototype, "exportOrdersExcel", null);
__decorate([
    (0, common_1.Get)('events/:id/export/attendance-excel'),
    (0, swagger_1.ApiOperation)({
        summary: 'Export data kehadiran pengunjung event dalam format Excel (.xlsx)',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], ParticipantsExcelController.prototype, "exportAttendanceExcel", null);
__decorate([
    (0, common_1.Get)('events/:id/export/financial-summary-excel'),
    (0, swagger_1.ApiOperation)({
        summary: 'Export ringkasan keuangan event dalam format Excel (.xlsx)',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], ParticipantsExcelController.prototype, "exportFinancialSummaryExcel", null);
__decorate([
    (0, common_1.Get)('export/cross-event-summary-excel'),
    (0, swagger_1.ApiOperation)({
        summary: 'Export ringkasan lintas semua event organizer dalam format Excel (.xlsx)',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(1, (0, common_1.Query)('from')),
    __param(2, (0, common_1.Query)('to')),
    __param(3, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object]),
    __metadata("design:returntype", Promise)
], ParticipantsExcelController.prototype, "exportCrossEventSummaryExcel", null);
exports.ParticipantsExcelController = ParticipantsExcelController = __decorate([
    (0, swagger_1.ApiTags)('Organizer Exports'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, roles_decorator_1.Roles)('organizer', 'organizer_member'),
    (0, common_1.Controller)('organizer'),
    __metadata("design:paramtypes", [participants_excel_service_1.ParticipantsExcelService])
], ParticipantsExcelController);
//# sourceMappingURL=participants-excel.controller.js.map