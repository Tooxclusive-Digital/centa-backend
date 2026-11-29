import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';

import { PlatformAuthGuard } from 'src/modules/platform-admin/guards/platform-auth.guard';
import { PlatformAdminModule } from 'src/modules/platform-admin/platform-admin.module';

import {
  AccountSupportAccessController,
  PlatformSupportAccessController,
  PublicSupportAccessController,
} from './support-access.controllers';
import { SupportAccessService } from './support-access.service';
import { SupportSessionAuditInterceptor } from './support-session.interceptor';

/** CentaHR support working in a company's account, with its consent. */
@Module({
  // Without a default secret: the platform guard passes its own.
  imports: [JwtModule.register({}), PlatformAdminModule],
  controllers: [
    PlatformSupportAccessController,
    PublicSupportAccessController,
    AccountSupportAccessController,
  ],
  providers: [
    SupportAccessService,
    PlatformAuthGuard,
    { provide: APP_INTERCEPTOR, useClass: SupportSessionAuditInterceptor },
  ],
  exports: [SupportAccessService],
})
export class SupportAccessModule {}
