import { Module } from '@nestjs/common';

import { AttendanceSettingsService } from '../settings/attendance-settings.service';
import { AttendanceCorrectionsController } from './corrections.controller';
import { AttendanceCorrectionsService } from './corrections.service';

@Module({
  controllers: [AttendanceCorrectionsController],
  providers: [AttendanceCorrectionsService, AttendanceSettingsService],
  exports: [AttendanceCorrectionsService],
})
export class AttendanceCorrectionsModule {}
