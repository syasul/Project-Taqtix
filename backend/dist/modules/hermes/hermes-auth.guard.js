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
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HermesReadOnlyGuard = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const crypto = __importStar(require("crypto"));
let HermesReadOnlyGuard = class HermesReadOnlyGuard {
    configService;
    constructor(configService) {
        this.configService = configService;
    }
    extractProvidedKey(request) {
        const headerKey = request.headers['x-hermes-api-key'] || request.headers['X-Hermes-Api-Key'];
        if (typeof headerKey === 'string' && headerKey.trim()) {
            return headerKey.trim();
        }
        const authHeader = request.headers['authorization'];
        if (typeof authHeader === 'string' &&
            authHeader.toLowerCase().startsWith('bearer ')) {
            return authHeader.slice(7).trim();
        }
        return '';
    }
    isKeyMatch(provided, expected) {
        const providedBuf = Buffer.from(provided, 'utf8');
        const expectedBuf = Buffer.from(expected, 'utf8');
        if (providedBuf.length !== expectedBuf.length) {
            return false;
        }
        return crypto.timingSafeEqual(providedBuf, expectedBuf);
    }
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const method = String(request.method || '').toUpperCase();
        if (method !== 'GET' && method !== 'HEAD') {
            throw new common_1.ForbiddenException('Integrasi Hermes bersifat read-only; hanya operasi GET yang diizinkan.');
        }
        const rawConfigured = this.configService.get('HERMES_API_KEY') ||
            process.env.HERMES_API_KEY ||
            '';
        const validKeys = rawConfigured
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean);
        if (validKeys.length === 0) {
            throw new common_1.ServiceUnavailableException('HERMES_API_KEY belum dikonfigurasi pada server TAQTIX.');
        }
        const providedKey = this.extractProvidedKey(request);
        if (!providedKey) {
            throw new common_1.UnauthorizedException('Header X-Hermes-Api-Key atau Authorization Bearer wajib disertakan.');
        }
        const matched = validKeys.some((expected) => this.isKeyMatch(providedKey, expected));
        if (!matched) {
            throw new common_1.UnauthorizedException('Kredensial Hermes API Key tidak valid.');
        }
        request.hermesClient = {
            readOnly: true,
            authenticatedAt: new Date().toISOString(),
        };
        return true;
    }
};
exports.HermesReadOnlyGuard = HermesReadOnlyGuard;
exports.HermesReadOnlyGuard = HermesReadOnlyGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], HermesReadOnlyGuard);
//# sourceMappingURL=hermes-auth.guard.js.map