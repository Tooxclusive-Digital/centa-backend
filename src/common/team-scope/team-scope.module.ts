import { Global, Module } from '@nestjs/common';

import { CompanySettingsModule } from 'src/company-settings/company-settings.module';

import { TeamScopeService } from './team-scope.service';

/** Reporting-line access checks, available everywhere. */
@Global()
@Module({
  imports: [CompanySettingsModule],
  providers: [TeamScopeService],
  exports: [TeamScopeService],
})
export class TeamScopeModule {}
