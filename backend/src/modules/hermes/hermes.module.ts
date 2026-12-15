import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { HermesController } from './hermes.controller';
import { HermesService } from './hermes.service';
import { HermesReadOnlyGuard } from './hermes-auth.guard';
import { HermesAuditInterceptor } from './hermes-audit.interceptor';

@Module({
  imports: [PrismaModule],
  controllers: [HermesController],
  providers: [HermesService, HermesReadOnlyGuard, HermesAuditInterceptor],
  exports: [HermesService],
})
export class HermesModule {}
