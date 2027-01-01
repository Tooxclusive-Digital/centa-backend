import { Controller, Get, UseGuards } from '@nestjs/common';
import { PlatformAuthGuard } from './guards/platform-auth.guard';
import { PlatformHealthService } from './health/platform-health.service';

/** How CentaHR itself is doing: what its checks found, and its jobs. */
@Controller('platform/health')
@UseGuards(PlatformAuthGuard)
export class PlatformHealthController {
  constructor(private readonly health: PlatformHealthService) {}

  @Get()
  view() {
    return this.health.view();
  }
}
