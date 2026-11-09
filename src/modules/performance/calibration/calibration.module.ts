import { Module } from '@nestjs/common';
import { CalibrationService } from './calibration.service';

@Module({
  // Placeholder routes with no login check; turned off until it's built.
  controllers: [],
  providers: [CalibrationService],
})
export class CalibrationModule {}
