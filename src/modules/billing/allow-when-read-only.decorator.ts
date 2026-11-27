import { SetMetadata } from '@nestjs/common';

export const ALLOW_WHEN_READ_ONLY = 'allowWhenReadOnly';

/**
 * Routes that keep working when a company's subscription has lapsed and its
 * account is read-only: signing in and out, and billing, so they can pay.
 */
export const AllowWhenReadOnly = () => SetMetadata(ALLOW_WHEN_READ_ONLY, true);
