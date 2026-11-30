import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, eq, gte, lte } from 'drizzle-orm';

import type { User } from 'src/common/types/user.type';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import {
  companyLocations,
  companyRoles,
  employees,
  users,
} from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { employeeShifts } from 'src/modules/time/schema/employee-shifts.schema';
import { shifts } from 'src/modules/time/schema/shifts.schema';

import { addDays } from '../calendar/calendar-time';
import { LeaveReader } from '../calendar/leave-reader';
import { zonedToUtc } from '../calendar/zoned-time';
import { IntegrationsCipher } from '../crypto/integrations-cipher';
import { hashToken, randomToken } from '../crypto/token-cipher';
import {
  DEFAULT_TIME_ZONE,
  FEED_KINDS,
  type FeedKind,
} from '../integration-keys';
import { IntegrationsConfig } from '../integrations.config';
import { calendarFeeds } from '../schema/integrations.schema';
import { CompanyIntegrationsService } from '../settings/company-integrations.service';
import { icsCalendar, type FeedEvent } from './ics';

export const FEED_NAMES: Record<FeedKind, string> = {
  whos_out: "Who's out",
  holidays: 'Public holidays',
  my_shifts: 'My shifts',
};

export type FeedLink = {
  kind: FeedKind;
  name: string;
  /** https:// for copying; webcal:// opens the calendar app. */
  url: string;
  webcalUrl: string;
  googleUrl: string;
  outlookUrl: string;
};

const todayIn = (timeZone: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date());

/**
 * Private subscribe links: approved leave the person can see, public
 * holidays, and their own shifts. Anyone with the link can read it, like
 * BambooHR's and HiBob's feeds, so each person can reset theirs.
 */
@Injectable()
export class CalendarFeedsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly settings: CompanyIntegrationsService,
    private readonly config: IntegrationsConfig,
    private readonly cipher: IntegrationsCipher,
    private readonly leave: LeaveReader,
    private readonly scope: TeamScopeService,
  ) {}

  private link(kind: FeedKind, token: string): FeedLink | null {
    const base = this.config.publicApiUrl;
    if (!base) return null;
    const url = `${base}/api/calendar-feeds/${token}.ics`;
    const webcalUrl = url.replace(/^https?:/, 'webcal:');
    return {
      kind,
      name: FEED_NAMES[kind],
      url,
      webcalUrl,
      googleUrl: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcalUrl)}`,
      outlookUrl: `https://outlook.office.com/calendar/0/addfromweb?url=${encodeURIComponent(url)}&name=${encodeURIComponent(FEED_NAMES[kind])}`,
    };
  }

  /** The feeds this company offers, with this person's links. */
  async mine(user: Pick<User, 'id' | 'companyId'>): Promise<FeedLink[]> {
    const settings = await this.settings.get(user.companyId, 'calendar_feeds');
    if (!settings.enabled || !this.config.publicApiUrl) return [];
    const rows = await this.db
      .select()
      .from(calendarFeeds)
      .where(eq(calendarFeeds.userId, user.id))
      .execute();
    const out: FeedLink[] = [];
    for (const kind of FEED_KINDS) {
      if (!settings.kinds[kind]) continue;
      const row = rows.find((r) => r.kind === kind);
      const token = row
        ? this.cipher.decrypt(row.tokenEnc)
        : await this.create(user, kind);
      const link = token ? this.link(kind, token) : null;
      if (link) out.push(link);
    }
    return out;
  }

  private async create(user: Pick<User, 'id' | 'companyId'>, kind: FeedKind) {
    const token = randomToken();
    await this.db
      .insert(calendarFeeds)
      .values({
        companyId: user.companyId,
        userId: user.id,
        kind,
        tokenHash: hashToken(token),
        tokenEnc: this.cipher.encrypt(token)!,
      })
      .onConflictDoUpdate({
        target: [calendarFeeds.userId, calendarFeeds.kind],
        set: {
          tokenHash: hashToken(token),
          tokenEnc: this.cipher.encrypt(token)!,
        },
      })
      .execute();
    return token;
  }

  /** A new link: the old one stops working at once. */
  async reset(user: Pick<User, 'id' | 'companyId'>, kind: FeedKind) {
    const token = await this.create(user, kind);
    return this.link(kind, token);
  }

  // -------------------------------------------------------------- public

  /** The .ics for a link, or NotFound (unknown, reset, or switched off). */
  async render(token: string): Promise<{ name: string; body: string }> {
    const [feed] = await this.db
      .select()
      .from(calendarFeeds)
      .where(eq(calendarFeeds.tokenHash, hashToken(token)))
      .limit(1)
      .execute();
    if (!feed) throw new NotFoundException('Calendar not found');
    const kind = feed.kind as FeedKind;
    const settings = await this.settings.get(feed.companyId, 'calendar_feeds');
    if (!settings.enabled || !settings.kinds[kind]) {
      throw new NotFoundException('This calendar is switched off');
    }
    const [owner] = await this.db
      .select({
        id: users.id,
        companyId: users.companyId,
        role: companyRoles.name,
      })
      .from(users)
      .innerJoin(companyRoles, eq(companyRoles.id, users.companyRoleId))
      .where(eq(users.id, feed.userId))
      .limit(1)
      .execute();
    if (!owner || owner.companyId !== feed.companyId) {
      throw new NotFoundException('Calendar not found');
    }

    await this.db
      .update(calendarFeeds)
      .set({ lastFetchedAt: new Date() })
      .where(eq(calendarFeeds.id, feed.id))
      .execute();

    const user = { ...owner, permissions: [] } as unknown as User;
    const events =
      kind === 'whos_out'
        ? await this.whosOut(user)
        : kind === 'holidays'
          ? await this.holidays(user.companyId)
          : await this.myShifts(user);
    return {
      name: FEED_NAMES[kind],
      body: icsCalendar(FEED_NAMES[kind], events),
    };
  }

  /** Approved leave of everyone the person can see in CentaHR. */
  private async whosOut(user: User): Promise<FeedEvent[]> {
    const today = todayIn(DEFAULT_TIME_ZONE);
    const visible = await this.scope.visibleEmployeeIds(user, 'leave');
    const rows = await this.leave.approvedBetween(
      user.companyId,
      addDays(today, -60),
      addDays(today, 365),
      visible,
    );
    return rows.map((row) => ({
      uid: `leave-${row.leaveId}`,
      title:
        row.partialDay === 'AM'
          ? `${row.name} – out (morning)`
          : row.partialDay === 'PM'
            ? `${row.name} – out (afternoon)`
            : `${row.name} – out`,
      startDate: row.startDate,
      endDate: row.endDate,
      busy: false,
    }));
  }

  private async holidays(companyId: string): Promise<FeedEvent[]> {
    const today = todayIn(DEFAULT_TIME_ZONE);
    const rows = await this.leave.holidaysBetween(
      companyId,
      addDays(today, -30),
      addDays(today, 400),
    );
    return rows.map((row) => ({
      uid: `holiday-${row.id}`,
      title: row.name,
      startDate: row.date,
      endDate: row.date,
      busy: false,
    }));
  }

  /** The person's own rota, in their location's time zone. */
  private async myShifts(user: User): Promise<FeedEvent[]> {
    const today = todayIn(DEFAULT_TIME_ZONE);
    const rows = await this.db
      .select({
        id: employeeShifts.id,
        date: employeeShifts.shiftDate,
        name: shifts.name,
        startTime: shifts.startTime,
        endTime: shifts.endTime,
        timeZone: companyLocations.timeZone,
      })
      .from(employeeShifts)
      .innerJoin(employees, eq(employees.id, employeeShifts.employeeId))
      .innerJoin(shifts, eq(shifts.id, employeeShifts.shiftId))
      .leftJoin(companyLocations, eq(companyLocations.id, shifts.locationId))
      .where(
        and(
          eq(employees.userId, user.id),
          eq(employeeShifts.isDeleted, false),
          gte(employeeShifts.shiftDate, addDays(today, -14)),
          lte(employeeShifts.shiftDate, addDays(today, 90)),
        ),
      )
      .orderBy(asc(employeeShifts.shiftDate))
      .execute();
    return rows.map((row) => {
      const zone = row.timeZone || DEFAULT_TIME_ZONE;
      const date = String(row.date);
      const start = zonedToUtc(`${date}T${row.startTime}`, zone);
      // A shift ending at or before it starts runs past midnight.
      const endDate = row.endTime <= row.startTime ? addDays(date, 1) : date;
      const end = zonedToUtc(`${endDate}T${row.endTime}`, zone);
      return { uid: `shift-${row.id}`, title: row.name, start, end };
    });
  }
}
