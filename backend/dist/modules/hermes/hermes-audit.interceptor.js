"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.HermesAuditInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const crypto = __importStar(require("crypto"));
let HermesAuditInterceptor = class HermesAuditInterceptor {
    logger = new common_1.Logger('HermesAudit');
    intercept(context, next) {
        const req = context.switchToHttp().getRequest();
        const res = context.switchToHttp().getResponse();
        const requestId = req.headers['x-request-id'] || crypto.randomUUID();
        const startedAt = Date.now();
        res.setHeader('X-Hermes-Read-Only', 'true');
        res.setHeader('X-Request-Id', requestId);
        const logEntry = {
            requestId,
            method: req.method,
            path: req.originalUrl || req.url,
            ip: req.ip || req.socket?.remoteAddress || 'unknown',
            userAgent: req.headers['user-agent'] || 'hermes-client',
        };
        return next.handle().pipe((0, operators_1.tap)({
            next: () => {
                this.logger.log(JSON.stringify({
                    ...logEntry,
                    status: res.statusCode || 200,
                    durationMs: Date.now() - startedAt,
                }));
            },
            error: (err) => {
                this.logger.warn(JSON.stringify({
                    ...logEntry,
                    status: err?.status || 500,
                    durationMs: Date.now() - startedAt,
                    error: err?.message || 'Unknown error',
                }));
            },
        }));
    }
};
exports.HermesAuditInterceptor = HermesAuditInterceptor;
exports.HermesAuditInterceptor = HermesAuditInterceptor = __decorate([
    (0, common_1.Injectable)()
], HermesAuditInterceptor);
//# sourceMappingURL=hermes-audit.interceptor.js.map