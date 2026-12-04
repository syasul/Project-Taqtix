import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';

/**
 * Servis untuk memproses logika bisnis otentikasi.
 */
@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * Mendaftarkan user baru dengan password yang telah di-hash.
   * Secara otomatis membuat profil organizer kosong jika role yang dipilih adalah 'organizer'.
   */
  async register(dto: RegisterDto) {
    const cleanEmail = dto.email.trim().toLowerCase();
    const existingUser = await this.prisma.user.findFirst({
      where: { email: { equals: cleanEmail, mode: 'insensitive' } },
    });

    if (existingUser) {
      throw new ConflictException('Email ini sudah terdaftar');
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

      // Jika role organizer, buat profil organizer default & member owner
      if (dto.role === 'organizer') {
        const slug =
          cleanEmail.split('@')[0] + '-' + Math.floor(Math.random() * 1000);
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

  /**
   * Validasi kredensial pengguna dan mengembalikan sepasang token JWT.
   */
  async login(dto: LoginDto) {
    const cleanEmail = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findFirst({
      where: { email: { equals: cleanEmail, mode: 'insensitive' } },
    });

    if (!user) {
      throw new UnauthorizedException('Kredensial login salah');
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );
    if (!passwordMatches) {
      throw new UnauthorizedException('Kredensial login salah');
    }

    return this.generateTokenPair(user.id, user.email, user.role);
  }

  /**
   * Validasi kredensial pengguna khusus untuk peran gate_staff.
   */
  async gateLogin(dto: LoginDto) {
    const cleanEmail = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findFirst({
      where: { email: { equals: cleanEmail, mode: 'insensitive' } },
    });

    if (!user) {
      throw new UnauthorizedException('Kredensial login salah');
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );
    if (!passwordMatches) {
      throw new UnauthorizedException('Kredensial login salah');
    }

    if (user.role !== 'gate_staff' && user.role !== 'organizer') {
      throw new UnauthorizedException(
        'Akses ditolak: Hanya untuk akun Gate Staff atau Organizer',
      );
    }

    // Jika deviceId dikirim, periksa jika user sedang aktif di device lain
    if (
      dto.deviceId &&
      user.activeDeviceId &&
      user.activeDeviceId !== dto.deviceId
    ) {
      throw new UnauthorizedException(
        'Akun ini sedang aktif di perangkat lain',
      );
    }

    // Update activeDeviceId dan lastLoginAt
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        activeDeviceId: dto.deviceId || null,
        lastLoginAt: new Date(),
      },
    });

    return this.generateTokenPair(user.id, user.email, user.role);
  }

  /**
   * Mengeluarkan access token baru berdasarkan refresh token yang sah.
   */
  async refresh(dto: RefreshDto) {
    try {
      const refreshSecret =
        this.configService.get<string>('JWT_REFRESH_SECRET') ||
        this.configService.get<string>('TAQTIX_JWT_REFRESH_SECRET') ||
        'super-secret-refresh-token-key-change-me';

      const payload = await this.jwtService.verifyAsync(dto.refreshToken, {
        secret: refreshSecret,
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new UnauthorizedException('Pengguna tidak ditemukan');
      }

      // Invalidate refresh token jika diterbitkan sebelum lastLogoutAt / ganti password
      if (
        user.lastLogoutAt &&
        payload.iat &&
        new Date(payload.iat * 1000) < user.lastLogoutAt
      ) {
        throw new UnauthorizedException(
          'Sesi login telah kedaluwarsa karena perubahan password atau logout. Silakan login kembali.',
        );
      }

      return this.generateTokenPair(user.id, user.email, user.role);
    } catch {
      throw new UnauthorizedException(
        'Refresh token tidak valid atau kedaluwarsa',
      );
    }
  }

  /**
   * Logika logout platform.
   */
  async logout(userId?: string) {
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

  /**
   * Mendapatkan data profil lengkap user aktif.
   */
  async getMe(userId: string) {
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
      throw new UnauthorizedException('Pengguna tidak ditemukan');
    }

    // Ambil role spesifik organisasi dari OrganizerMember jika ada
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

  /**
   * Mengubah password akun pengguna yang sedang login.
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('Pengguna tidak ditemukan');
    }

    // Jika user belum memiliki password (guest login), skip verifikasi currentPassword atau cek apakah passwordHash ada
    if (user.passwordHash) {
      const match = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!match) {
        throw new UnauthorizedException('Password saat ini tidak cocok');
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

  /**
   * Pembantu untuk membuat access token & refresh token.
   */
  async generateTokenPair(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role };

    const accessSecret =
      this.configService.get<string>('JWT_ACCESS_SECRET') ||
      this.configService.get<string>('TAQTIX_JWT_ACCESS_SECRET') ||
      'super-secret-access-token-key-change-me';

    const refreshSecret =
      this.configService.get<string>('JWT_REFRESH_SECRET') ||
      this.configService.get<string>('TAQTIX_JWT_REFRESH_SECRET') ||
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
}
