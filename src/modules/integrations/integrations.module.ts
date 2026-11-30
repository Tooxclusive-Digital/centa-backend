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
import { SalesCentaClient } from './providers/salescenta/salescenta.client';
import { SlackClient } from './providers/slack/slack.client';
import { IntegrationOutboxProcessor } from './salescenta/outbox.processor';
import { IntegrationOutbox, OUTBOX_QUEUE } from './salescenta/outbox.service';
import { SalesCentaController } from './salescenta/salescenta.controller';
import { SalesCentaService } from './salescenta/salescenta.service';
import { CompanyIntegrationsService } from './settings/company-integrations.service';
import { SlackNotificationsService } from './slack/slack-notifications.service';

/**
 * Google and Outlook calendars, Slack, calendar feeds, Google Workspace and
 * SalesCenta. Global: features register their calendar sources with
 * CalendarSyncService, post to Slack and tell SalesCenta about joiners and
 * leavers without importing this module.
 */
@Global()
@Module({
  imports: [
    NotificationModule,
    BullModule.registerQueue({ name: CALENDAR_SYNC_QUEUE }),
    BullModule.registerQueue({ name: OUTBOX_QUEUE }),
  ],
  controllers: [
    IntegrationsController,
    IntegrationsPublicController,
    SalesCentaController,
  ],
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
    SalesCentaClient,
    IntegrationOutbox,
    IntegrationOutboxProcessor,
    SalesCentaService,
  ],
  exports: [
    CalendarSyncService,
    SlackNotificationsService,
    CompanyIntegrationsService,
    IntegrationsConfig,
    SalesCentaService,
  ],
})
export class IntegrationsModule {}
