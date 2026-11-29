import { HttpException, HttpStatus } from '@nestjs/common';

import type { CacheService } from 'src/common/cache/cache.service';

/**
 * A rough per-minute limit for the links anyone can reach. The tokens are
 * far too long to guess; this stops someone trying anyway.
 */
export async function limitPerMinute(
  cache: CacheService,
  bucket: string,
  ip: string | undefined,
  limit: number,
) {
  const minute = Math.floor(Date.now() / 60_000);
  const key = `support-access:rl:${bucket}:${ip ?? 'unknown'}:${minute}`;
  const used = (await cache.get<number>(key)) ?? 0;
  if (used >= limit) {
    throw new HttpException(
      'Too many attempts. Try again in a minute.',
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
  await cache.set(key, used + 1, { ttlSeconds: 70 });
}
