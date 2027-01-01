import { Controller, Get, Header, Inject } from '@nestjs/common';
import type { Pool } from 'pg';
import { CacheService } from './common/cache/cache.service';
import { ReadyCheck, askRedis } from './common/health/ready-check';
import { PG_POOL } from './drizzle/drizzle.module';

@Controller('health')
export class HealthController {
  private readonly ready: ReadyCheck;

  constructor(@Inject(PG_POOL) pool: Pool, cache: CacheService) {
    this.ready = new ReadyCheck(
      () => pool.query('SELECT 1'),
      () => askRedis(cache),
    );
  }

  /**
   * Liveness check for the host. Railway calls it on each deploy and only
   * moves traffic over once it answers. Public and dependency-free on purpose.
   */
  @Get()
  check() {
    return { status: 'ok' };
  }

  /**
   * GET /api/health/ready: a 200 only when the database and Redis answer
   * too, for uptime monitoring. Never point the host's deploy check here, or
   * a database fault would also block the deploy that fixes it.
   */
  @Get('ready')
  @Header('Cache-Control', 'no-store')
  checkReady() {
    return this.ready.answer();
  }
}
