import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray } from 'drizzle-orm';

import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';

import { ConnectionsService } from '../connections/connections.service';
import { CALENDAR_PROVIDERS, type CalendarProvider } from '../integration-keys';
import { IntegrationsConfig } from '../integrations.config';
import { CompanyIntegrationsService } from '../settings/company-integrations.service';
import type { BusyBlock } from './calendar.types';
import { CalendarSyncService } from './calendar-sync.service';

export type Availability = {
  userId: string;
  name: string;
  /** unknown: no connected calendar, or it couldn't be read. */
  status: 'free' | 'busy' | 'unknown';
  busy: BusyBlock[];
};

const MAX_PEOPLE = 12;
const MAX_SPAN_MS = 31 * 24 * 3600 * 1000;

/**
 * Busy times from people's connected calendars, for booking 1-on-1s and
 * interviews. Only when they're busy, never what the events are.
 */
@Injectable()
export class AvailabilityService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly connections: ConnectionsService,
    private readonly settings: CompanyIntegrationsService,
    private readonly config: IntegrationsConfig,
    private readonly calendar: CalendarSyncService,
  ) {}

  async check(
    requester: User,
    p: { userIds: string[]; start: Date; end: Date },
  ): Promise<Availability[]> {
    const ids = [...new Set([...p.userIds])].slice(0, MAX_PEOPLE);
    if (!ids.length) return [];
    if (
      !(p.end > p.start) ||
      p.end.getTime() - p.start.getTime() > MAX_SPAN_MS
    ) {
      throw new BadRequestException('Choose a window of up to 31 days.');
    }
    const people = await this.db
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
      })
      .from(users)
      .where(
        and(inArray(users.id, ids), eq(users.companyId, requester.companyId)),
      )
      .execute();

    const calendar = await this.settings.get(requester.companyId, 'calendar');
    const allowed = CALENDAR_PROVIDERS.filter(
      (provider: CalendarProvider) =>
        calendar.enabled &&
        calendar.providers[provider] &&
        Boolean(this.config.calendarApp(provider)),
    );

    return Promise.all(
      people.map(async (person): Promise<Availability> => {
        const name =
          `${person.firstName ?? ''} ${person.lastName ?? ''}`.trim();
        const connection = await this.connections.calendarFor(
          person.id,
          allowed,
        );
        if (!connection)
          return { userId: person.id, name, status: 'unknown', busy: [] };
        try {
          const token = await this.connections.accessToken(connection);
          const busy = await this.calendar
            .api(connection.provider)
            .busy(token, p.start, p.end);
          const overlapping = busy.filter(
            (b) => b.start < p.end && b.end > p.start,
          );
          return {
            userId: person.id,
            name,
            status: overlapping.length ? 'busy' : 'free',
            busy: overlapping,
          };
        } catch {
          return { userId: person.id, name, status: 'unknown', busy: [] };
        }
      }),
    );
  }
}
