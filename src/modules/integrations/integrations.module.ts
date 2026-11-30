import { BullModule } from '@nestjs/bullmq';
import { Global, Module } from '@nestjs/common';

import { NotificationModule } from '../notification/notification.module';
import { AvailabilityService } from './calendar/availability.service';
import { CalendarSyncProcessor } from './calendar/calendar-sync.processor';
import {
  CALENDAR_SYNC_QUEUE,
  CalendarSyncService,
} from './calendar/calendar-sync.service';
import { CalendarWatchService } from './calendar/calendar-watch.service';
import { LeaveReader } from './calendar/leave-reader';
import { ConnectionsService } from './connections/connections.service';
import { IntegrationsCipher } from './crypto/integrations-cipher';
import { CalendarFeedsService } from './feeds/calendar-feeds.service';
import { IntegrationsPublicController } from './integrations-public.controller';
import { IntegrationsConfig } from './integrations.config';
import { IntegrationsController } from './integrations.controller';
import { IntegrationsService } from './integrations.service';
import { GoogleCalendarClient } from './providers/google/google-calendar.client';
import { GoogleOAuth } from './providers/google/google-oauth';
import { GoogleWorkspaceDelegation } from './providers/google/google-workspace';
import { MicrosoftCalendarClient } from './providers/microsoft/microsoft-calendar.client';
import { MicrosoftOAuth } from './providers/microsoft/microsoft-oauth';
import { SlackClient } from './providers/slack/slack.client';
import { CompanyIntegrationsService } from './settings/company-integrations.service';
import { SlackNotificationsService } from './slack/slack-notifications.service';

/**
 * Google and Outlook calendars, Slack, calendar feeds and Google Workspace.
 * Global: features register their calendar sources with CalendarSyncService
 * and post to Slack without importing this module.
 */
@Global()
@Module({
  imports: [
    NotificationModule,
    BullModule.registerQueue({ name: CALENDAR_SYNC_QUEUE }),
  ],
  controllers: [IntegrationsController, IntegrationsPublicController],
  providers: [
    IntegrationsConfig,
    IntegrationsCipher,
    CompanyIntegrationsService,
    ConnectionsService,
    GoogleOAuth,
    GoogleCalendarClient,
    GoogleWorkspaceDelegation,
    MicrosoftOAuth,
    MicrosoftCalendarClient,
    SlackClient,
    CalendarSyncService,
    CalendarSyncProcessor,
    CalendarWatchService,
    AvailabilityService,
    LeaveReader,
    CalendarFeedsService,
    SlackNotificationsService,
    IntegrationsService,
  ],
  exports: [
    CalendarSyncService,
    SlackNotificationsService,
    CompanyIntegrationsService,
    IntegrationsConfig,
  ],
})
export class IntegrationsModule {}
