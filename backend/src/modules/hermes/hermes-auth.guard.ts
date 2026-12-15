import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

/**
 * Guard khusus integrasi Hermes Chief of AI:
 * 1. Memastikan hanya method GET/HEAD yang diizinkan (strict read-only).
 * 2. Memvalidasi X-Hermes-Api-Key atau Authorization: Bearer <token> menggunakan timing-safe comparison.
 */
@Injectable()
export class HermesReadOnlyGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  private extractProvidedKey(request: any): string {
    const headerKey =
      request.headers['x-hermes-api-key'] || request.headers['X-Hermes-Api-Key'];
    if (typeof headerKey === 'string' && headerKey.trim()) {
      return headerKey.trim();
    }

    const authHeader = request.headers['authorization'];
    if (
      typeof authHeader === 'string' &&
      authHeader.toLowerCase().startsWith('bearer ')
    ) {
      return authHeader.slice(7).trim();
    }

    return '';
  }

  private isKeyMatch(provided: string, expected: string): boolean {
    const providedBuf = Buffer.from(provided, 'utf8');
    const expectedBuf = Buffer.from(expected, 'utf8');
    if (providedBuf.length !== expectedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(providedBuf, expectedBuf);
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const method = String(request.method || '').toUpperCase();

    if (method !== 'GET' && method !== 'HEAD') {
      throw new ForbiddenException(
        'Integrasi Hermes bersifat read-only; hanya operasi GET yang diizinkan.',
      );
    }

    const rawConfigured =
      this.configService.get<string>('HERMES_API_KEY') ||
      process.env.HERMES_API_KEY ||
      '';

    const validKeys = rawConfigured
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    if (validKeys.length === 0) {
      throw new ServiceUnavailableException(
        'HERMES_API_KEY belum dikonfigurasi pada server TAQTIX.',
      );
    }

    const providedKey = this.extractProvidedKey(request);
    if (!providedKey) {
      throw new UnauthorizedException(
        'Header X-Hermes-Api-Key atau Authorization Bearer wajib disertakan.',
      );
    }

    const matched = validKeys.some((expected) =>
      this.isKeyMatch(providedKey, expected),
    );

    if (!matched) {
      throw new UnauthorizedException(
        'Kredensial Hermes API Key tidak valid.',
      );
    }

    request.hermesClient = {
      readOnly: true,
      authenticatedAt: new Date().toISOString(),
    };

    return true;
  }
}
