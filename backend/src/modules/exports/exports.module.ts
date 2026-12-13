import { Module } from '@nestjs/common';
import { ExportsController } from './exports.controller';
import { ExportsService } from './exports.service';
import { ParticipantsExcelController } from './participants-excel.controller';
import { ParticipantsExcelService } from './participants-excel.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ExportsController, ParticipantsExcelController],
  providers: [ExportsService, ParticipantsExcelService],
  exports: [ExportsService, ParticipantsExcelService],
})
export class ExportsModule {}
