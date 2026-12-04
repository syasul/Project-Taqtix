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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = __importStar(require("bcrypt"));
let AuthService = class AuthService {
    prisma;
    jwtService;
    configService;
    constructor(prisma, jwtService, configService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async register(dto) {
        const cleanEmail = dto.email.trim().toLowerCase();
        const existingUser = await this.prisma.user.findFirst({
            where: { email: { equals: cleanEmail, mode: 'insensitive' } },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Email ini sudah terdaftar');
        }
        const hashedPassword = await bcrypt.hash(dto.password, 10);
        return this.prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email: cleanEmail,
                    passwordHash: hashedPassword,
                    role: dto.role,
                },
            });
            if (dto.role === 'organizer') {
                const slug = cleanEmail.split('@')[0] + '-' + Math.floor(Math.random() * 1000);
                const org = await tx.organizer.create({
                    data: {
                        userId: user.id,
                        name: 'Penyelenggara Baru',
                        slug,
                        status: 'pending',
                    },
                });
                await tx.organizerMember.create({
                    data: {
                        organizerId: org.id,
                        userId: user.id,
                        email: cleanEmail,
                        role: 'owner',
                        status: 'active',
                        invitedBy: user.id,
                        joinedAt: new Date(),
                    },
                });
            }
            return {
                id: user.id,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt,
            };
        });
    }
    async login(dto) {
        const cleanEmail = dto.email.trim().toLowerCase();
        const user = await this.prisma.user.findFirst({
            where: { email: { equals: cleanEmail, mode: 'insensitive' } },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Kredensial login salah');
        }
        const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
        if (!passwordMatches) {
            throw new common_1.UnauthorizedException('Kredensial login salah');
        }
        return this.generateTokenPair(user.id, user.email, user.role);
    }
    async gateLogin(dto) {
        const cleanEmail = dto.email.trim().toLowerCase();
        const user = await this.prisma.user.findFirst({
            where: { email: { equals: cleanEmail, mode: 'insensitive' } },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Kredensial login salah');
        }
        const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
        if (!passwordMatches) {
            throw new common_1.UnauthorizedException('Kredensial login salah');
        }
        if (user.role !== 'gate_staff' && user.role !== 'organizer') {
            throw new common_1.UnauthorizedException('Akses ditolak: Hanya untuk akun Gate Staff atau Organizer');
        }
        if (dto.deviceId &&
            user.activeDeviceId &&
            user.activeDeviceId !== dto.deviceId) {
            throw new common_1.UnauthorizedException('Akun ini sedang aktif di perangkat lain');
        }
        await this.prisma.user.update({
            where: { id: user.id },
            data: {
                activeDeviceId: dto.deviceId || null,
                lastLoginAt: new Date(),
            },
        });
        return this.generateTokenPair(user.id, user.email, user.role);
    }
    async refresh(dto) {
        try {
            const refreshSecret = this.configService.get('JWT_REFRESH_SECRET') ||
                this.configService.get('TAQTIX_JWT_REFRESH_SECRET') ||
                'super-secret-refresh-token-key-change-me';
            const payload = await this.jwtService.verifyAsync(dto.refreshToken, {
                secret: refreshSecret,
            });
            const user = await this.prisma.user.findUnique({
                where: { id: payload.sub },
            });
            if (!user) {
                throw new common_1.UnauthorizedException('Pengguna tidak ditemukan');
            }
            if (user.lastLogoutAt &&
                payload.iat &&
                new Date(payload.iat * 1000) < user.lastLogoutAt) {
                throw new common_1.UnauthorizedException('Sesi login telah kedaluwarsa karena perubahan password atau logout. Silakan login kembali.');
            }
            return this.generateTokenPair(user.id, user.email, user.role);
        }
        catch {
            throw new common_1.UnauthorizedException('Refresh token tidak valid atau kedaluwarsa');
        }
    }
    async logout(userId) {
        if (userId) {
            await this.prisma.user.update({
                where: { id: userId },
                data: {
                    activeDeviceId: null,
                    lastLogoutAt: new Date(),
                },
            });
        }
        return { message: 'Logout berhasil' };
    }
    async getMe(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                role: true,
                createdAt: true,
                organizer: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        bankAccount: true,
                    },
                },
            },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Pengguna tidak ditemukan');
        }
        const member = await this.prisma.organizerMember.findFirst({
            where: { userId, status: 'active' },
            include: {
                organizer: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        bankAccount: true,
                    },
                },
            },
        });
        const organizerRole = member?.role || (user.organizer ? 'owner' : null);
        const organizer = user.organizer || member?.organizer || null;
        return {
            ...user,
            organizerRole,
            organizer,
        };
    }
    async changePassword(userId, currentPassword, newPassword) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Pengguna tidak ditemukan');
        }
        if (user.passwordHash) {
            const match = await bcrypt.compare(currentPassword, user.passwordHash);
            if (!match) {
                throw new common_1.UnauthorizedException('Password saat ini tidak cocok');
            }
        }
        const newHashed = await bcrypt.hash(newPassword, 10);
        await this.prisma.user.update({
            where: { id: userId },
            data: {
                passwordHash: newHashed,
                lastLogoutAt: new Date(),
                activeDeviceId: null,
            },
        });
        return {
            success: true,
            message: 'Password berhasil diperbarui',
        };
    }
    async generateTokenPair(userId, email, role) {
        const payload = { sub: userId, email, role };
        const accessSecret = this.configService.get('JWT_ACCESS_SECRET') ||
            this.configService.get('TAQTIX_JWT_ACCESS_SECRET') ||
            'super-secret-access-token-key-change-me';
        const refreshSecret = this.configService.get('JWT_REFRESH_SECRET') ||
            this.configService.get('TAQTIX_JWT_REFRESH_SECRET') ||
            'super-secret-refresh-token-key-change-me';
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: accessSecret,
                expiresIn: '7d',
            }),
            this.jwtService.signAsync(payload, {
                secret: refreshSecret,
                expiresIn: '30d',
            }),
        ]);
        return {
            accessToken,
            refreshToken,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map