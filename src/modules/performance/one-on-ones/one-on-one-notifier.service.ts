import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { and, eq, gte, inArray, lt } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { LEAVER_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';
import { oneOnOneIcs } from 'src/modules/notification/helpers/one-on-one-ics';
import { OneOnOneEmailService } from 'src/modules/notification/services/one-on-one-email.service';
import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';
import type { OneOnOneEmailProps } from 'src/modules/notification/templates/one-on-one.html';

import { oneOnOneAgendaItems, oneOnOnes } from './schema/one-on-ones.schema';

/** One-to-ones are shown in Lagos time, like the rest of the app. */
const TIME_ZONE = 'Africa/Lagos';

type Person = {
  employeeId: string;
  firstName: string;
  name: string;
  email: string | null;
  userId: string | null;
  employed: boolean;
};

const formatWhen = (date: Date) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

const formatTime = (date: Date) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

const FIVE_MINUTES = 5 * 60_000;

/**
 * The meetings a run should remind about "in 30 minutes": those starting
 * 30 to 35 minutes after the run's five-minute slot. Runs are five minutes
 * apart, so each meeting falls in exactly one run, however late in its
 * slot that run fires.
 */
export function startingSoonWindow(now = new Date()) {
  const slot = Math.floor(now.getTime() / FIVE_MINUTES) * FIVE_MINUTES;
  return {
    start: new Date(slot + 6 * FIVE_MINUTES),
    end: new Date(slot + 7 * FIVE_MINUTES),
  };
}

/** Tomorrow in Lagos, as [start, end) instants. */
export function tomorrowInLagos(now = new Date()) {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
  }).format(now);
  const start = new Date(`${today}T00:00:00+01:00`);
  start.setUTCDate(start.getUTCDate() + 1);
  return { start, end: new Date(start.getTime() + 86_400_000) };
}

/**
 * Tells people about their one-to-ones, by email (with a calendar invite
 * when the time is set or changes), the bell and a push to the app. Never
 * the person who did it, and never someone who has left. A failure is
 * logged, not thrown: the meeting has already been saved.
 */
@Injectable()
export class OneOnOneNotifier {
  private readonly logger = new Logger(OneOnOneNotifier.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly config: ConfigService,
    private readonly email: OneOnOneEmailService,
    private readonly push: PushNotificationService,
    private readonly pusher: PusherService,
  ) {}

  private url(id: string) {
    const base = this.config.get<string>('EMPLOYEE_PORTAL_URL') || '';
    return base ? `${base}/ess/performance/one-on-ones/${id}` : undefined;
  }

  private async load(id: string) {
    const [meeting] = await this.db
      .select()
      .from(oneOnOnes)
      .where(eq(oneOnOnes.id, id))
      .limit(1)
      .execute();
    if (!meeting) return null;
    const rows = await this.db
      .select({
        employeeId: employees.id,
        firstName: employees.firstName,
        lastName: employees.lastName,
        email: employees.email,
        userId: employees.userId,
        employmentStatus: employees.employmentStatus,
      })
      .from(employees)
      .where(inArray(employees.id, [meeting.managerId, meeting.reportId]))
      .execute();
    const toPerson = (row: (typeof rows)[number]): Person => ({
      employeeId: row.employeeId,
      firstName: row.firstName,
      name: `${row.firstName} ${row.lastName}`.trim(),
      email: row.email,
      userId: row.userId,
      employed: !(LEAVER_EMPLOYMENT_STATUSES as readonly string[]).includes(
        row.employmentStatus ?? '',
      ),
    });
    const manager = rows.find((row) => row.employeeId === meeting.managerId);
    const report = rows.find((row) => row.employeeId === meeting.reportId);
    if (!manager || !report) return null;
    return { meeting, manager: toPerson(manager), report: toPerson(report) };
  }

  /** One person: an email (and invite) if given, then the bell and a push. */
  private async tell(
    companyId: string,
    person: Person,
    message: {
      title: string;
      body: string;
      email?: Omit<OneOnOneEmailProps, 'firstName'>;
      invite?: string;
    },
  ) {
    if (!person.employed) return;
    if (message.email && person.email) {
      try {
        await this.email.send(
          person.email,
          { ...message.email, firstName: person.firstName },
          message.invite,
        );
      } catch (error) {
        this.logger.error(
          `One-to-one email to ${person.employeeId} failed`,
          error,
        );
      }
    }
    try {
      await this.pusher.createEmployeeNotification(
        companyId,
        person.employeeId,
        message.body,
        'one_on_one',
      );
      await this.push.createAndSendToEmployee(person.employeeId, {
        title: message.title,
        body: message.body,
        type: 'one_on_one',
        data: {},
      });
    } catch (error) {
      this.logger.error(
        `One-to-one notification to ${person.employeeId} failed`,
        error,
      );
    }
  }

  private invite(
    loaded: NonNullable<Awaited<ReturnType<OneOnOneNotifier['load']>>>,
    attendee: Person,
    organizer: Person,
    cancelled = false,
  ) {
    if (!attendee.email || !organizer.email) return undefined;
    return oneOnOneIcs({
      meetingId: loaded.meeting.id,
      start: new Date(loaded.meeting.scheduledFor),
      summary: `One-to-one: ${loaded.manager.name} and ${loaded.report.name}`,
      url: this.url(loaded.meeting.id),
      organizer: { name: organizer.name, email: organizer.email },
      attendee: { name: attendee.name, email: attendee.email },
      cancelled,
      sequence: Math.floor(Date.now() / 1000),
    });
  }

  /** The other person in the meeting from whoever acted. */
  private others(
    loaded: NonNullable<Awaited<ReturnType<OneOnOneNotifier['load']>>>,
    actorUserId?: string | null,
  ) {
    return [loaded.manager, loaded.report].filter(
      (p) => !actorUserId || p.userId !== actorUserId,
    );
  }

  private async safely(what: string, run: () => Promise<void>) {
    try {
      await run();
    } catch (error) {
      this.logger.error(`One-to-one ${what} notification failed`, error);
    }
  }

  /** Booked: the report hears, with a calendar invite. */
  scheduled(id: string, actorUserId?: string | null) {
    return this.safely('scheduled', async () => {
      const loaded = await this.load(id);
      if (!loaded) return;
      const when = formatWhen(new Date(loaded.meeting.scheduledFor));
      for (const person of this.others(loaded, actorUserId)) {
        const other =
          person === loaded.manager ? loaded.report : loaded.manager;
        await this.tell(loaded.meeting.companyId, person, {
          title: 'New one-to-one',
          body: `${other.name} booked a one-to-one with you: ${when}.`,
          email: {
            kind: 'scheduled',
            withName: other.name,
            when,
            url: this.url(id),
          },
          invite: this.invite(loaded, person, other),
        });
      }
    });
  }

  /** Moved: the other person hears, and their calendar updates. */
  rescheduled(id: string, previous: Date, actorUserId?: string | null) {
    return this.safely('rescheduled', async () => {
      const loaded = await this.load(id);
      if (!loaded) return;
      const when = formatWhen(new Date(loaded.meeting.scheduledFor));
      for (const person of this.others(loaded, actorUserId)) {
        const other =
          person === loaded.manager ? loaded.report : loaded.manager;
        await this.tell(loaded.meeting.companyId, person, {
          title: 'One-to-one moved',
          body: `Your one-to-one with ${other.name} has moved to ${when}.`,
          email: {
            kind: 'rescheduled',
            withName: other.name,
            when,
            previousWhen: formatWhen(previous),
            url: this.url(id),
          },
          invite: this.invite(loaded, person, other),
        });
      }
    });
  }

  /** Cancelled: the other person hears, and it leaves their calendar. */
  cancelled(id: string, actorUserId?: string | null) {
    return this.safely('cancelled', async () => {
      const loaded = await this.load(id);
      if (!loaded) return;
      const when = formatWhen(new Date(loaded.meeting.scheduledFor));
      for (const person of this.others(loaded, actorUserId)) {
        const other =
          person === loaded.manager ? loaded.report : loaded.manager;
        await this.tell(loaded.meeting.companyId, person, {
          title: 'One-to-one cancelled',
          body: `Your one-to-one with ${other.name} on ${when} is cancelled.`,
          email: { kind: 'cancelled', withName: other.name, when },
          invite: this.invite(loaded, person, other, true),
        });
      }
    });
  }

  /** Completed: both get the shared notes and what's still open. */
  completed(id: string) {
    return this.safely('completed', async () => {
      const loaded = await this.load(id);
      if (!loaded) return;
      const open = await this.db
        .select({ body: oneOnOneAgendaItems.body })
        .from(oneOnOneAgendaItems)
        .where(
          and(
            eq(oneOnOneAgendaItems.oneOnOneId, id),
            eq(oneOnOneAgendaItems.isDone, false),
          ),
        )
        .execute();
      const when = formatWhen(new Date(loaded.meeting.scheduledFor));
      for (const person of [loaded.manager, loaded.report]) {
        const other =
          person === loaded.manager ? loaded.report : loaded.manager;
        await this.tell(loaded.meeting.companyId, person, {
          title: 'One-to-one notes',
          body: `Notes from your one-to-one with ${other.name} are ready.`,
          email: {
            kind: 'completed',
            withName: other.name,
            when,
            sharedNotes: loaded.meeting.sharedNotes ?? '',
            openItems: open.map((item) => item.body),
            url: this.url(id),
          },
        });
      }
    });
  }

  /** Something added to the agenda: the other person, in the app only. */
  agendaAdded(id: string, actorUserId: string, item: string) {
    return this.safely('agenda', async () => {
      const loaded = await this.load(id);
      if (!loaded || loaded.meeting.status !== 'scheduled') return;
      for (const person of this.others(loaded, actorUserId)) {
        const other =
          person === loaded.manager ? loaded.report : loaded.manager;
        await this.tell(loaded.meeting.companyId, person, {
          title: 'Added to your one-to-one',
          body: `${other.firstName} added "${item}" to your one-to-one agenda.`,
        });
      }
    });
  }

  /** Both people, for every meeting still scheduled in [start, end). */
  private async remind(kind: 'reminder' | 'soon', start: Date, end: Date) {
    const due = await this.db
      .select({ id: oneOnOnes.id })
      .from(oneOnOnes)
      .where(
        and(
          eq(oneOnOnes.status, 'scheduled'),
          gte(oneOnOnes.scheduledFor, start),
          lt(oneOnOnes.scheduledFor, end),
        ),
      )
      .execute();
    for (const { id } of due) {
      await this.safely(kind, async () => {
        const loaded = await this.load(id);
        if (!loaded || loaded.meeting.status !== 'scheduled') return;
        const time = formatTime(new Date(loaded.meeting.scheduledFor));
        for (const person of [loaded.manager, loaded.report]) {
          const other =
            person === loaded.manager ? loaded.report : loaded.manager;
          const email = {
            kind,
            withName: other.name,
            when: time,
            url: this.url(id),
          };
          await this.tell(
            loaded.meeting.companyId,
            person,
            kind === 'soon'
              ? {
                  title: 'One-to-one in 30 minutes',
                  body: `Your one-to-one with ${other.name} starts at ${time}.`,
                  email,
                }
              : {
                  title: 'One-to-one tomorrow',
                  body: `Reminder: your one-to-one with ${other.name} is tomorrow at ${time}.`,
                  email,
                },
          );
        }
      });
    }
    return due.length;
  }

  /** At 8am Lagos time: both people, for one-to-ones tomorrow. */
  @Cron('0 8 * * *', { timeZone: TIME_ZONE })
  async remindTomorrow() {
    const { start, end } = tomorrowInLagos();
    const sent = await this.remind('reminder', start, end);
    if (sent)
      this.logger.log(`Sent day-before reminders for ${sent} one-to-one(s)`);
  }

  /** Every five minutes: both people, for one-to-ones starting in 30. */
  @Cron('*/5 * * * *')
  async remindStartingSoonNow() {
    await this.remindStartingSoon(new Date());
  }

  /** Kept apart from the cron so tests can pass the time. */
  async remindStartingSoon(now: Date) {
    const { start, end } = startingSoonWindow(now);
    const sent = await this.remind('soon', start, end);
    if (sent)
      this.logger.log(`Sent 30-minute reminders for ${sent} one-to-one(s)`);
    return sent;
  }
}
