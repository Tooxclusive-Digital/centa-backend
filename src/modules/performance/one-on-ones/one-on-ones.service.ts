import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, asc, desc, eq, inArray, or } from 'drizzle-orm';

import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees, users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';

import { performanceGoals } from '../goals/schema/performance-goals.schema';
import type {
  AddAgendaItemDto,
  CreateOneOnOneDto,
  UpdateAgendaItemDto,
  UpdateOneOnOneDto,
} from './dto/one-on-ones.dto';
import {
  oneOnOneAgendaItems,
  oneOnOnePrivateNotes,
  oneOnOnes,
} from './schema/one-on-ones.schema';
import { CalendarSyncService } from 'src/modules/integrations/calendar/calendar-sync.service';
import { OneOnOneNotifier } from './one-on-one-notifier.service';

type Meeting = typeof oneOnOnes.$inferSelect;

/**
 * Meetings between a manager and someone under them. Only those two can
 * change one. HR and admins can read every 1-on-1, and a manager can
 * read those held by leads anywhere under them; private notes stay with
 * whoever wrote them.
 */
@Injectable()
export class OneOnOnesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly scope: TeamScopeService,
    private readonly notifier: OneOnOneNotifier,
    private readonly calendar: CalendarSyncService,
  ) {}

  private async me(user: User) {
    const id = await this.scope.employeeIdOf(user);
    if (!id)
      throw new BadRequestException('No employee record for this login.');
    return id;
  }

  /** HR and admins see every 1-on-1 in the company. */
  private seesAll(user: User) {
    return this.scope.seesEveryone(user, 'performance');
  }

  /**
   * A meeting, for one of the two people in it, or with `read`, for someone
   * who oversees it: HR, or anyone the meeting's manager reports up to.
   */
  private async open(user: User, id: string, mode: 'edit' | 'read' = 'edit') {
    const [meeting] = await this.db
      .select()
      .from(oneOnOnes)
      .where(and(eq(oneOnOnes.id, id), eq(oneOnOnes.companyId, user.companyId)))
      .limit(1)
      .execute();
    if (!meeting) throw new NotFoundException('1-on-1 not found.');
    const me = await this.scope.employeeIdOf(user);
    if (me && (meeting.managerId === me || meeting.reportId === me)) {
      return {
        meeting,
        me,
        role: meeting.managerId === me ? 'manager' : 'report',
      } as const;
    }
    if (mode === 'read') {
      const oversees =
        this.seesAll(user) ||
        (me
          ? (await this.scope.below(user.companyId, me)).has(meeting.managerId)
          : false);
      if (oversees) return { meeting, me, role: 'viewer' } as const;
    }
    throw new ForbiddenException(
      mode === 'read'
        ? 'You can only see 1-on-1s in your part of the company.'
        : 'Only the two people in it can change this.',
    );
  }

  private async people(ids: string[]) {
    if (!ids.length) return new Map();
    const rows = await this.db
      .select({
        id: employees.id,
        firstName: employees.firstName,
        lastName: employees.lastName,
        avatarUrl: users.avatar,
      })
      .from(employees)
      .leftJoin(users, eq(users.id, employees.userId))
      .where(inArray(employees.id, ids))
      .execute();
    return new Map(
      rows.map((row) => [
        row.id,
        {
          id: row.id,
          name: `${row.firstName} ${row.lastName}`.trim(),
          avatarUrl: row.avatarUrl ?? null,
        },
      ]),
    );
  }

  /**
   * Your 1-on-1s, and those you oversee: every one for HR, otherwise
   * those held by leads under you.
   */
  async list(user: User) {
    const me = await this.scope.employeeIdOf(user);
    const all = this.seesAll(user);
    if (!me && !all) return [];
    const leadsUnder =
      me && !all ? [...(await this.scope.below(user.companyId, me))] : [];

    const mine = me
      ? [eq(oneOnOnes.managerId, me), eq(oneOnOnes.reportId, me)]
      : [];
    const meetings = await this.db
      .select()
      .from(oneOnOnes)
      .where(
        and(
          eq(oneOnOnes.companyId, user.companyId),
          all
            ? undefined
            : or(
                ...mine,
                ...(leadsUnder.length
                  ? [inArray(oneOnOnes.managerId, leadsUnder)]
                  : []),
              ),
        ),
      )
      .orderBy(desc(oneOnOnes.scheduledFor))
      // The page filters by status, person, month and cycle.
      .limit(500)
      .execute();

    const names = await this.people([
      ...new Set(meetings.flatMap((m) => [m.managerId, m.reportId])),
    ]);
    return meetings.map((meeting) => {
      const myRole =
        meeting.managerId === me
          ? 'manager'
          : meeting.reportId === me
            ? 'report'
            : 'viewer';
      return {
        id: meeting.id,
        scheduledFor: meeting.scheduledFor,
        status: meeting.status,
        myRole,
        // For your own: the other person. For one you oversee: the lead.
        withPerson: names.get(
          myRole === 'manager' ? meeting.reportId : meeting.managerId,
        ),
        manager: names.get(meeting.managerId),
        report: names.get(meeting.reportId),
      };
    });
  }

  async create(user: User, dto: CreateOneOnOneDto) {
    const me = await this.me(user);
    if (!(await this.scope.isUnder(user, dto.reportEmployeeId))) {
      throw new ForbiddenException(
        'You can only meet people who report to you here.',
      );
    }

    const created = await this.db.transaction(async (tx) => {
      const [created] = await tx
        .insert(oneOnOnes)
        .values({
          companyId: user.companyId,
          managerId: me,
          reportId: dto.reportEmployeeId,
          scheduledFor: new Date(dto.scheduledFor),
          durationMins: dto.durationMins ?? 30,
          createdBy: user.id,
        })
        .returning();

      // Anything left open last time carries forward.
      const [previous] = await tx
        .select({ id: oneOnOnes.id })
        .from(oneOnOnes)
        .where(
          and(
            eq(oneOnOnes.managerId, me),
            eq(oneOnOnes.reportId, dto.reportEmployeeId),
            eq(oneOnOnes.status, 'completed'),
          ),
        )
        .orderBy(desc(oneOnOnes.scheduledFor))
        .limit(1);
      if (previous) {
        const open = await tx
          .select()
          .from(oneOnOneAgendaItems)
          .where(
            and(
              eq(oneOnOneAgendaItems.oneOnOneId, previous.id),
              eq(oneOnOneAgendaItems.isDone, false),
            ),
          );
        if (open.length) {
          await tx.insert(oneOnOneAgendaItems).values(
            open.map((item) => ({
              oneOnOneId: created.id,
              body: item.body,
              addedBy: item.addedBy,
              goalId: item.goalId,
            })),
          );
        }
      }
      return created;
    });
    // Told in the background, so a slow mail server never holds this up.
    void this.notifier.scheduled(created.id, user.id);
    return created;
  }

  private async tasksOf(meeting: Meeting) {
    return this.db
      .select({ id: performanceGoals.id, title: performanceGoals.title })
      .from(performanceGoals)
      .where(
        and(
          eq(performanceGoals.employeeId, meeting.reportId),
          eq(performanceGoals.isArchived, false),
          inArray(performanceGoals.status, ['active', 'completed']),
        ),
      )
      .orderBy(desc(performanceGoals.assignedAt))
      .limit(50)
      .execute();
  }

  async get(user: User, id: string) {
    const { meeting, role } = await this.open(user, id, 'read');
    const [items, note, names, tasks] = await Promise.all([
      this.db
        .select()
        .from(oneOnOneAgendaItems)
        .where(eq(oneOnOneAgendaItems.oneOnOneId, id))
        .orderBy(asc(oneOnOneAgendaItems.createdAt))
        .execute(),
      this.db
        .select({ body: oneOnOnePrivateNotes.body })
        .from(oneOnOnePrivateNotes)
        .where(
          and(
            eq(oneOnOnePrivateNotes.oneOnOneId, id),
            eq(oneOnOnePrivateNotes.authorId, user.id),
          ),
        )
        .limit(1)
        .execute(),
      this.people([meeting.managerId, meeting.reportId]),
      this.tasksOf(meeting),
    ]);
    const titles = new Map(tasks.map((task) => [task.id, task.title]));
    // On the manager's connected calendar: its video link, for both people.
    const [link] = await this.calendar.linksFor('one_on_one', id);

    return {
      id: meeting.id,
      scheduledFor: meeting.scheduledFor,
      durationMins: meeting.durationMins,
      meetingLink: link?.meetingLink ?? null,
      onCalendar: Boolean(link),
      status: meeting.status,
      sharedNotes: meeting.sharedNotes ?? '',
      myRole: role,
      // Only the two people in it change it; others read it.
      canEdit: role !== 'viewer',
      manager: names.get(meeting.managerId),
      report: names.get(meeting.reportId),
      agenda: items.map((item) => ({
        id: item.id,
        body: item.body,
        isDone: item.isDone,
        goalId: item.goalId,
        goalTitle: item.goalId ? (titles.get(item.goalId) ?? null) : null,
        mine: item.addedBy === user.id,
      })),
      privateNote: role === 'viewer' ? '' : (note[0]?.body ?? ''),
      tasks,
    };
  }

  async update(user: User, id: string, dto: UpdateOneOnOneDto) {
    const { meeting, me } = await this.open(user, id);
    if (
      (dto.scheduledFor !== undefined ||
        dto.status !== undefined ||
        dto.durationMins !== undefined) &&
      meeting.managerId !== me
    ) {
      throw new ForbiddenException('Only the manager can change the meeting.');
    }
    await this.db
      .update(oneOnOnes)
      .set({
        ...(dto.scheduledFor
          ? { scheduledFor: new Date(dto.scheduledFor) }
          : {}),
        ...(dto.durationMins ? { durationMins: dto.durationMins } : {}),
        ...(dto.status
          ? {
              status: dto.status,
              completedAt: dto.status === 'completed' ? new Date() : null,
            }
          : {}),
        ...(dto.sharedNotes !== undefined
          ? { sharedNotes: dto.sharedNotes }
          : {}),
      })
      .where(eq(oneOnOnes.id, id))
      .execute();

    // Tell the other person what changed, in the background.
    const movedTo = dto.scheduledFor ? new Date(dto.scheduledFor) : null;
    if (dto.status === 'cancelled' && meeting.status !== 'cancelled') {
      void this.notifier.cancelled(id, user.id);
    } else if (dto.status === 'completed' && meeting.status !== 'completed') {
      void this.notifier.completed(id);
    } else if (
      movedTo &&
      movedTo.getTime() !== new Date(meeting.scheduledFor).getTime() &&
      (dto.status ?? meeting.status) === 'scheduled'
    ) {
      void this.notifier.rescheduled(
        id,
        new Date(meeting.scheduledFor),
        user.id,
      );
    } else if (
      dto.durationMins &&
      dto.durationMins !== meeting.durationMins &&
      meeting.status === 'scheduled'
    ) {
      // Only the length changed: the calendar event follows quietly.
      void this.notifier.lengthChanged(id);
    }
    return this.get(user, id);
  }

  async addItem(user: User, id: string, dto: AddAgendaItemDto) {
    const { meeting } = await this.open(user, id);
    if (dto.goalId) {
      const tasks = await this.tasksOf(meeting);
      if (!tasks.some((task) => task.id === dto.goalId)) {
        throw new BadRequestException('Link one of their current tasks.');
      }
    }
    await this.db
      .insert(oneOnOneAgendaItems)
      .values({
        oneOnOneId: id,
        body: dto.body.trim(),
        addedBy: user.id,
        goalId: dto.goalId ?? null,
      })
      .execute();
    void this.notifier.agendaAdded(id, user.id, dto.body.trim());
    return this.get(user, id);
  }

  private async item(id: string, itemId: string) {
    const [item] = await this.db
      .select()
      .from(oneOnOneAgendaItems)
      .where(
        and(
          eq(oneOnOneAgendaItems.id, itemId),
          eq(oneOnOneAgendaItems.oneOnOneId, id),
        ),
      )
      .limit(1)
      .execute();
    if (!item) throw new NotFoundException('Agenda item not found.');
    return item;
  }

  async updateItem(
    user: User,
    id: string,
    itemId: string,
    dto: UpdateAgendaItemDto,
  ) {
    await this.open(user, id);
    await this.item(id, itemId);
    await this.db
      .update(oneOnOneAgendaItems)
      .set({ isDone: dto.isDone })
      .where(eq(oneOnOneAgendaItems.id, itemId))
      .execute();
    return this.get(user, id);
  }

  async removeItem(user: User, id: string, itemId: string) {
    const { meeting, me } = await this.open(user, id);
    const item = await this.item(id, itemId);
    if (item.addedBy !== user.id && meeting.managerId !== me) {
      throw new ForbiddenException(
        'Only the person who added it can remove it.',
      );
    }
    await this.db
      .delete(oneOnOneAgendaItems)
      .where(eq(oneOnOneAgendaItems.id, itemId))
      .execute();
    return this.get(user, id);
  }

  async savePrivateNote(user: User, id: string, body: string) {
    await this.open(user, id);
    await this.db
      .insert(oneOnOnePrivateNotes)
      .values({ oneOnOneId: id, authorId: user.id, body })
      .onConflictDoUpdate({
        target: [
          oneOnOnePrivateNotes.oneOnOneId,
          oneOnOnePrivateNotes.authorId,
        ],
        set: { body, updatedAt: new Date() },
      })
      .execute();
    return { saved: true };
  }
}
