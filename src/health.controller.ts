import { Controller, Get } from '@nestjs/common';

/**
 * Liveness check for the host. Railway calls it on each deploy and only
 * moves traffic over once it answers. Public and dependency-free on purpose.
 */
@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok' };
  }
}
