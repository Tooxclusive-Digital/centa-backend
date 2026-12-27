import { Module } from '@nestjs/common';

import { WorkingHoursService } from '../clock-in-out/working-hours.service';
import { EmployeeShiftsService } from '../employee-shifts/employee-shifts.service';
import { AttendanceSettingsService } from '../settings/attendance-settings.service';
import { AttendanceCorrectionsController } from './corrections.controller';
import { AttendanceCorrectionsService } from './corrections.service';

@Module({
  controllers: [AttendanceCorrectionsController],
  providers: [
    AttendanceCorrectionsService,
    AttendanceSettingsService,
    EmployeeShiftsService,
    WorkingHoursService,
  ],
  exports: [AttendanceCorrectionsService],
})
export class AttendanceCorrectionsModule {}
