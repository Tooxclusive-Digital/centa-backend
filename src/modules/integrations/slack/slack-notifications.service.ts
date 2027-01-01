import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { eq } from 'drizzle-orm';

import { CacheService } from 'src/common/cache/cache.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees, users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import {
  NotificationMirrorService,
  type MirroredNotification,
} from 'src/modules/notification/services/notification-mirror.service';

import { LeaveReader } from '../calendar/leave-reader';
import {
  ConnectionsService,
  type Connection,
} from '../connections/connections.service';
import { DEFAULT_TIME_ZONE } from '../integration-keys';
import { IntegrationsConfig } from '../integrations.config';
import { ProviderError } from '../providers/provider-error';
import { SlackClient, type SlackBlock } from '../providers/slack/slack.client';
import { integrationUserPreferences } from '../schema/integrations.schema';
import { CompanyIntegrationsService } from '../settings/company-integrations.service';
import { TrackJob } from 'src/common/jobs/track-job';

/** Slack's mrkdwn treats &, < and > as markup. */
export const slackText = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Plain text from the announcement editor's HTML. */
export function plainText(html: string, max = 600) {
  const text = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** A message with an "Open in CentaHR" button when there's somewhere to go. */
export function slackMessage(p: {
  title: string;
  body?: string;
  url?: string | null;
}): { text: string; blocks: SlackBlock[] } {
  const blocks: SlackBlock[] = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*${slackText(p.title)}*${p.body ? `\n${slackText(p.body)}` : ''}`,
      },
    },
  ];
  if (p.url) {
    blocks.push({
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: { type: 'plain_text', text: 'Open in CentaHR' },
          url: p.url,
        },
      ],
    });
  }
  return { text: p.body ? `${p.title}: ${p.body}` : p.title, blocks };
}

/** App screens (the `route` on a notification) and their portal pages. */
const ROUTE_PAGES: [string, string][] = [
  ['/screens/dashboard/leave', '/ess/leave'],
  ['/screens/dashboard/reimbursement', '/ess/reimbursements'],
  ['/screens/dashboard/assets', '/ess/assets'],
  ['/screens/dashboard/performance/appraisals', '/ess/performance/reviews'],
  ['/screens/dashboard/performance/goal', '/ess/performance/goals'],
  ['/screens/dashboard/payroll', '/ess/profile?tab=payroll'],
  ['/screens/dashboard/loans', '/ess/loans'],
  ['/approvals', '/ess/approvals'],
];

const TYPE_PAGES: Record<string, string> = {
  one_on_one: '/ess/performance/one-on-ones',
  feedback: '/ess/performance/feedback',
  leave: '/ess/leave',
  approval: '/ess/approvals',
};

/**
 * The portal page for a notification that has no web link of its own,
 * from the app screen it opens or its type; the portal home otherwise.
 */
export function portalPathFor(route?: string | null, type?: string | null) {
  const match = route
    ? ROUTE_PAGES.find(([prefix]) => route.startsWith(prefix))
    : null;
  if (match) return match[1];
  return (type && TYPE_PAGES[type]) || '/ess';
}

const todayIn = (timeZone: string, now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone }).format(now);

/** "Ada (morning), Bayo and Chidi" */
export function namesList(
  people: { name: string; partialDay: string | null }[],
) {
  const names = people.map((p) =>
    p.partialDay === 'AM'
      ? `${p.name} (morning)`
      : p.partialDay === 'PM'
        ? `${p.name} (afternoon)`
        : p.name,
  );
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/**
 * CentaHR in Slack: each person's notifications as direct messages from
 * the app, announcements in a channel, and a morning "who's out".
 */
@Injectable()
export class SlackNotificationsService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(SlackNotificationsService.name);
  private unsubscribe: (() => void) | null = null;

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly connections: ConnectionsService,
    private readonly settings: CompanyIntegrationsService,
    private readonly config: IntegrationsConfig,
    private readonly slack: SlackClient,
    private readonly cache: CacheService,
    private readonly leave: LeaveReader,
    private readonly mirror: NotificationMirrorService,
  ) {}

  onModuleInit() {
    this.unsubscribe = this.mirror.subscribe((n) => this.directMessage(n));
  }

  onModuleDestroy() {
    this.unsubscribe?.();
  }

  /** The company's Slack, when connected and working. */
  private async workspace(companyId: string) {
    const connection = await this.connections.company(companyId, 'slack');
    if (!connection || connection.status !== 'active') return null;
    return connection;
  }

  private async send(
    connection: Connection,
    channel: string,
    message: { text: string; blocks?: SlackBlock[] },
  ) {
    try {
      const token = await this.connections.accessToken(connection);
      await this.slack.post(token, channel, message);
      await this.connections.markSynced(connection.id);
    } catch (error) {
      if (error instanceof ProviderError && error.reconnect) {
        await this.connections.markNeedsReconnect(connection, error.message);
      } else {
        await this.connections.markError(
          connection.id,
          (error as Error).message ?? String(error),
        );
      }
      throw error;
    }
  }

  /** A copy of one person's CentaHR notification, as a Slack DM. */
  async directMessage(n: MirroredNotification) {
    const [person] = await this.db
      .select({
        companyId: employees.companyId,
        employeeEmail: employees.email,
        userId: employees.userId,
        userEmail: users.email,
      })
      .from(employees)
      .leftJoin(users, eq(users.id, employees.userId))
      .where(eq(employees.id, n.employeeId))
      .limit(1)
      .execute();
    if (!person) return;

    const settings = await this.settings.get(person.companyId, 'slack');
    if (!settings.directMessages) return;
    const connection = await this.workspace(person.companyId);
    if (!connection) return;
    if (person.userId && !(await this.wantsDirectMessages(person.userId))) {
      return;
    }

    const slackUserId = await this.slackUserId(
      connection,
      [person.employeeEmail, person.userEmail].filter((e): e is string =>
        Boolean(e),
      ),
    );
    if (!slackUserId) return;
    // Every DM gets a way into CentaHR, even when the notification only
    // named an app screen.
    const portal = this.config.portalUrl;
    const url =
      n.url ?? (portal ? `${portal}${portalPathFor(n.route, n.type)}` : null);
    await this.send(
      connection,
      slackUserId,
      slackMessage({ title: n.title, body: n.body, url }),
    ).catch(() => undefined);
  }

  async wantsDirectMessages(userId: string) {
    const [row] = await this.db
      .select({ on: integrationUserPreferences.slackDirectMessages })
      .from(integrationUserPreferences)
      .where(eq(integrationUserPreferences.userId, userId))
      .limit(1)
      .execute();
    return row?.on ?? true;
  }

  /** Looked up by email once a day per person: Slack limits lookups. */
  private async slackUserId(connection: Connection, emails: string[]) {
    const team = connection.accountId ?? connection.id;
    for (const email of emails) {
      const key = `slack:user:${team}:${email.toLowerCase()}`;
      const cached = await this.cache.get<string>(key);
      if (cached !== undefined) {
        if (cached) return cached;
        continue;
      }
      const token = await this.connections.accessToken(connection);
      const id = await this.slack.userIdByEmail(token, email);
      // Remember "not in Slack" too, for an hour.
      await this.cache.set(key, id ?? '', { ttlSeconds: id ? 86_400 : 3_600 });
      if (id) return id;
    }
    return null;
  }

  /** A new announcement, in the company's chosen channel. */
  async announcement(
    companyId: string,
    p: { id: string; title: string; body: string },
  ) {
    try {
      const settings = await this.settings.get(companyId, 'slack');
      if (!settings.announcements || !settings.channelId) return;
      const connection = await this.workspace(companyId);
      if (!connection) return;
      const portal = this.config.portalUrl;
      await this.send(
        connection,
        settings.channelId,
        slackMessage({
          title: `📣 ${p.title}`,
          body: plainText(p.body),
          url: portal ? `${portal}/ess/announcement/${p.id}` : null,
        }),
      );
    } catch (error) {
      this.logger.warn(
        `Slack announcement failed: ${(error as Error).message}`,
      );
    }
  }

  /** Weekdays at 8:30 in Lagos: who's out today, in each company's channel. */
  @Cron('30 8 * * 1-5', { timeZone: DEFAULT_TIME_ZONE })
  @TrackJob('slack-whos-out')
  async postWhosOut() {
    const connections = await this.connections.allActive('slack');
    for (const connection of connections) {
      try {
        await this.whosOut(connection.companyId);
      } catch (error) {
        this.logger.warn(
          `Who's out for ${connection.companyId} failed: ${(error as Error).message}`,
        );
      }
    }
  }

  /** Posts today's absences; nothing when everyone's in. */
  async whosOut(companyId: string, now = new Date()) {
    const settings = await this.settings.get(companyId, 'slack');
    if (!settings.whosOutDaily || !settings.channelId) return false;
    const connection = await this.workspace(companyId);
    if (!connection) return false;
    const today = todayIn(DEFAULT_TIME_ZONE, now);
    const out = await this.leave.approvedBetween(companyId, today, today);
    if (!out.length) return false;
    const portal = this.config.portalUrl;
    await this.send(
      connection,
      settings.channelId,
      slackMessage({
        title: `🌴 Out today: ${out.length} ${out.length === 1 ? 'person' : 'people'}`,
        body: namesList(out),
        url: portal ? `${portal}/ess/leave` : null,
      }),
    );
    return true;
  }

  /** From the settings page: proves the channel works. */
  async test(companyId: string, channelId: string) {
    const connection = await this.workspace(companyId);
    if (!connection) return false;
    await this.send(
      connection,
      channelId,
      slackMessage({
        title: 'CentaHR is connected',
        body: 'Announcements and who’s out will appear in this channel.',
      }),
    );
    return true;
  }
}
