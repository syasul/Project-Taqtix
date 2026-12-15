import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import * as crypto from 'crypto';

/**
 * Audit interceptor untuk mencatat setiap permintaan read-only dari Hermes Chief of AI.
 */
@Injectable()
export class HermesAuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HermesAudit');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();
    const requestId =
      (req.headers['x-request-id'] as string) || crypto.randomUUID();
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

    return next.handle().pipe(
      tap({
        next: () => {
          this.logger.log(
            JSON.stringify({
              ...logEntry,
              status: res.statusCode || 200,
              durationMs: Date.now() - startedAt,
            }),
          );
        },
        error: (err) => {
          this.logger.warn(
            JSON.stringify({
              ...logEntry,
              status: err?.status || 500,
              durationMs: Date.now() - startedAt,
              error: err?.message || 'Unknown error',
            }),
          );
        },
      }),
    );
  }
}
