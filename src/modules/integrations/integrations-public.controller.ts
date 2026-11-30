import {
  Controller,
  Get,
  Headers,
  HttpCode,
  Ip,
  NotFoundException,
  Param,
  Post,
  Query,
  Res,
  Body,
} from '@nestjs/common';
import type { FastifyReply } from 'fastify';

import { CalendarSyncService } from './calendar/calendar-sync.service';
import { CalendarWatchService } from './calendar/calendar-watch.service';
import { CalendarFeedsService } from './feeds/calendar-feeds.service';
import { IntegrationsConfig } from './integrations.config';
import {
  IntegrationsService,
  type CallbackResult,
} from './integrations.service';
import { oauthCallbackPage } from './oauth/oauth-callback-page';
import { SalesCentaService } from './salescenta/salescenta.service';

type CallbackQuery = { code?: string; state?: string; error?: string };

/**
 * The addresses Google, Microsoft, Slack and SalesCenta send people (and change
 * notifications) back to, and the calendar feed links. No CentaHR session:
 * each is checked by its own signed state or token.
 */
@Controller()
export class IntegrationsPublicController {
  constructor(
    private readonly integrations: IntegrationsService,
    private readonly config: IntegrationsConfig,
    private readonly calendar: CalendarSyncService,
    private readonly watch: CalendarWatchService,
    private readonly feeds: CalendarFeedsService,
    private readonly salescenta: SalesCentaService,
  ) {}

  private page(reply: FastifyReply, result: CallbackResult) {
    return reply
      .status(result.ok ? 200 : 400)
      .header('Cache-Control', 'no-store')
      .header('Referrer-Policy', 'no-referrer')
      .type('text/html; charset=utf-8')
      .send(
        oauthCallbackPage({
          ...result,
          allowedOrigins: this.config.appOrigins,
        }),
      );
  }

  @Get('integrations/google-calendar/callback')
  async googleCallback(
    @Query() query: CallbackQuery,
    @Ip() ip: string,
    @Res() reply: FastifyReply,
  ) {
    return this.page(
      reply,
      await this.integrations.calendarCallback('google_calendar', query, ip),
    );
  }

  @Get('integrations/microsoft-calendar/callback')
  async microsoftCallback(
    @Query() query: CallbackQuery,
    @Ip() ip: string,
    @Res() reply: FastifyReply,
  ) {
    return this.page(
      reply,
      await this.integrations.calendarCallback('microsoft_calendar', query, ip),
    );
  }

  @Get('integrations/slack/callback')
  async slackCallback(
    @Query() query: CallbackQuery,
    @Ip() ip: string,
    @Res() reply: FastifyReply,
  ) {
    return this.page(reply, await this.integrations.slackCallback(query, ip));
  }

  @Get('integrations/salescenta/callback')
  async salescentaCallback(
    @Query() query: CallbackQuery,
    @Ip() ip: string,
    @Res() reply: FastifyReply,
  ) {
    return this.page(reply, await this.salescenta.callback(query, ip));
  }

  /** Google push notifications: headers only. */
  @Post('integrations/webhooks/google')
  @HttpCode(200)
  async googleWebhook(
    @Headers('x-goog-channel-token') token: string | undefined,
    @Headers('x-goog-resource-state') state: string | undefined,
  ) {
    const connectionId = this.watch.connectionFromToken(token);
    // "sync" is the hello when a watch starts; nothing has changed yet.
    if (connectionId && state && state !== 'sync') {
      await this.calendar.queueCheck(connectionId);
    }
    return { ok: true };
  }

  /** Microsoft Graph: echo the validation token, then change notifications. */
  @Post('integrations/webhooks/microsoft')
  async microsoftWebhook(
    @Query('validationToken') validationToken: string | undefined,
    @Body() body: { value?: { clientState?: string }[] } | undefined,
    @Res() reply: FastifyReply,
  ) {
    if (validationToken) {
      return reply.status(200).type('text/plain').send(validationToken);
    }
    const ids = new Set<string>();
    for (const item of body?.value ?? []) {
      const id = this.watch.connectionFromToken(item.clientState);
      if (id) ids.add(id);
    }
    for (const id of ids) await this.calendar.queueCheck(id);
    return reply.status(202).send();
  }

  /** A private calendar link: /api/calendar-feeds/<token>.ics */
  @Get('calendar-feeds/:file')
  async feed(@Param('file') file: string, @Res() reply: FastifyReply) {
    const token = file.replace(/\.ics$/i, '');
    if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) {
      throw new NotFoundException('Calendar not found');
    }
    const { name, body } = await this.feeds.render(token);
    return reply
      .status(200)
      .header('Cache-Control', 'private, max-age=900')
      .header(
        'Content-Disposition',
        `inline; filename="${name.replace(/[^A-Za-z ]/g, '')}.ics"`,
      )
      .type('text/calendar; charset=utf-8')
      .send(body);
  }
}
