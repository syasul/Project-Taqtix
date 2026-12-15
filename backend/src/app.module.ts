import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './modules/prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { EventsModule } from './modules/events/events.module';
import { TicketsModule } from './modules/tickets/tickets.module';
import { OrdersModule } from './modules/orders/orders.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { GateModule } from './modules/gate/gate.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AffiliatesModule } from './modules/affiliates/affiliates.module';
import { TeamModule } from './modules/team/team.module';
import { WorkforceModule } from './modules/workforce/workforce.module';
import { CRMModule } from './modules/crm/crm.module';
import { AdminModule } from './modules/admin/admin.module';
import { VouchersModule } from './modules/vouchers/vouchers.module';
import { CashModule } from './modules/cash/cash.module';
import { TokensModule } from './modules/tokens/tokens.module';
import { CustomFieldsModule } from './modules/custom-fields/custom-fields.module';
import { FacilitiesModule } from './modules/facilities/facilities.module';
import { LineupModule } from './modules/lineup/lineup.module';
import { RundownModule } from './modules/rundown/rundown.module';
import { TransfersModule } from './modules/transfers/transfers.module';
import { PosModule } from './modules/pos/pos.module';
import { DoorprizeModule } from './modules/doorprize/doorprize.module';
import { ExportsModule } from './modules/exports/exports.module';
import { UploadModule } from './modules/upload/upload.module';
import { SettlementsModule } from './modules/settlements/settlements.module';
import { SettingsModule } from './modules/settings/settings.module';
import { SystemSettingsModule } from './modules/system-settings/system-settings.module';
import { BannersModule } from './modules/banners/banners.module';
import { SeatsModule } from './modules/seats/seats.module';
import { OrganizersModule } from './modules/organizers/organizers.module';
import { HermesModule } from './modules/hermes/hermes.module';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { PermissionGuard } from './common/guards/permission.guard';
import { IdempotencyInterceptor } from './common/interceptors/idempotency.interceptor';

/**
 * Modul utama / akar (root) aplikasi NestJS.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'short',
          ttl: 1000, // 1 detik
          limit: 20, // max 20 request/detik (burst DDoS protection)
        },
        {
          name: 'medium',
          ttl: 10000, // 10 detik
          limit: 100, // max 100 request/10 detik
        },
        {
          name: 'long',
          ttl: 60000, // 1 menit
          limit: 300, // max 300 request/menit
        },
      ],
      errorMessage:
        'Terlalu banyak permintaan (Rate limit exceeded). Silakan tunggu beberapa saat.',
    }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const redisUrl =
          config.get<string>('REDIS_URL') ||
          process.env.REDIS_URL ||
          'redis://localhost:6379';
        const explicitPassword =
          config.get<string>('REDIS_PASSWORD') ||
          process.env.REDIS_PASSWORD;

        try {
          const parsed = new URL(redisUrl);
          const password =
            (parsed.password && parsed.password.trim()) ||
            (explicitPassword && explicitPassword.trim()) ||
            undefined;
          return {
            redis: {
              host: parsed.hostname || 'localhost',
              port: parseInt(parsed.port || '6379', 10),
              username: (parsed.username && parsed.username.trim()) || undefined,
              password,
              maxRetriesPerRequest: null,
              enableReadyCheck: false,
            },
          };
        } catch {
          const password = (explicitPassword && explicitPassword.trim()) || undefined;
          return {
            redis: {
              host: 'localhost',
              port: 6379,
              password,
              maxRetriesPerRequest: null,
              enableReadyCheck: false,
            },
          };
        }
      },
    }),
    PrismaModule,
    AuthModule,
    EventsModule,
    TicketsModule,
    OrdersModule,
    PaymentsModule,
    NotificationsModule,
    GateModule,
    DashboardModule,
    AffiliatesModule,
    TeamModule,
    WorkforceModule,
    CRMModule,
    AdminModule,
    VouchersModule,
    CashModule,
    TokensModule,
    CustomFieldsModule,
    FacilitiesModule,
    LineupModule,
    RundownModule,
    TransfersModule,
    PosModule,
    DoorprizeModule,
    ExportsModule,
    UploadModule,
    SettlementsModule,
    SettingsModule,
    SystemSettingsModule,
    BannersModule,
    SeatsModule,
    OrganizersModule,
    HermesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Menjadikan ThrottlerGuard aktif secara global untuk proteksi rate limiting & anti-DDoS
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    // Menjadikan JwtAuthGuard aktif secara global di seluruh endpoint aplikasi
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // Menjadikan RolesGuard aktif secara global untuk mengontrol otorisasi role
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    // Menjadikan PermissionGuard aktif secara global untuk mengontrol izin hak akses
    {
      provide: APP_GUARD,
      useClass: PermissionGuard,
    },
    // Menjadikan IdempotencyInterceptor aktif secara global untuk proteksi anti spam-click & duplicate mutations
    {
      provide: APP_INTERCEPTOR,
      useClass: IdempotencyInterceptor,
    },
  ],
})
export class AppModule {}
