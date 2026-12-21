import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  and,
  asc,
  eq,
  inArray,
  isNotNull,
  isNull,
  or,
  type SQL,
  sql,
} from 'drizzle-orm';

import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees, jobRoles } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';
import { CURRENT_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';

import { CourseLibrary } from './course-library.service';
import type { AssignCoursesDto } from './dto/learning.dto';
import { LearningNoticesService } from './learning-notices.service';
import { addDays, dayLabel, today } from './progress';
import {
  learningAssignments,
  learningEnrolments,
} from './schema/learning.schema';

type Assignment = typeof learningAssignments.$inferSelect;

/** A course someone has just been given. */
type Given = { employeeId: string; slug: string; dueOn: string };

/** For someone who joins after the date everyone else was given. */
const DAYS_AFTER_A_PAST_DATE = 14;

/** On a course they picked themselves, and haven't finished. */
const isPicked = and(
  isNull(learningEnrolments.dueOn),
  isNull(learningEnrolments.completedAt),
  isNull(learningEnrolments.removedAt),
)!;

/** Works here now, and has had their first day. */
export const isWorking = () =>
  and(
    inArray(employees.employmentStatus, [...CURRENT_EMPLOYMENT_STATUSES]),
    or(
      // Some start dates were imported as free text; those count as started.
      sql`${employees.employmentStartDate} !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}'`,
      sql`left(${employees.employmentStartDate}, 10) <= ${today()}`,
    ),
  );

/** The assignments that open courses to staff. */
const isOpen = (companyId: string, slug?: string) =>
  and(
    eq(learningAssignments.companyId, companyId),
    slug ? eq(learningAssignments.courseSlug, slug) : undefined,
    eq(learningAssignments.audience, 'self'),
    isNull(learningAssignments.endedAt),
  );

/** Who takes which course, and by when. */
@Injectable()
export class EnrolmentsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly courses: CourseLibrary,
    private readonly audit: AuditService,
    private readonly notices: LearningNoticesService,
  ) {}

  /** How many people each choice reaches, for the assign panel. */
  async audience(companyId: string) {
    const [roles, [all]] = await Promise.all([
      this.db
        .select({
          id: jobRoles.id,
          title: jobRoles.title,
          people: sql<number>`count(${employees.id})::int`,
        })
        .from(jobRoles)
        .leftJoin(
          employees,
          and(eq(employees.jobRoleId, jobRoles.id), isWorking()),
        )
        .where(eq(jobRoles.companyId, companyId))
        .groupBy(jobRoles.id, jobRoles.title)
        .orderBy(asc(jobRoles.title))
        .execute(),
      this.db
        .select({ people: sql<number>`count(*)::int` })
        .from(employees)
        .where(and(eq(employees.companyId, companyId), isWorking()))
        .execute(),
    ]);
    return { everyone: all.people, roles };
  }

  /** The assignments still adding people to a course. */
  async standing(companyId: string, slug: string) {
    const rows = await this.db
      .select()
      .from(learningAssignments)
      .where(
        and(
          eq(learningAssignments.companyId, companyId),
          eq(learningAssignments.courseSlug, slug),
          inArray(learningAssignments.audience, ['everyone', 'roles']),
          isNull(learningAssignments.endedAt),
        ),
      )
      .orderBy(asc(learningAssignments.createdAt))
      .execute();
    const ids = [...new Set(rows.flatMap((row) => row.jobRoleIds))];
    const titles = ids.length
      ? await this.db
          .select({ id: jobRoles.id, title: jobRoles.title })
          .from(jobRoles)
          .where(inArray(jobRoles.id, ids))
          .execute()
      : [];
    const titleOf = new Map(titles.map((role) => [role.id, role.title]));
    return rows.map((row) => ({
      id: row.id,
      audience: row.audience,
      roles: row.jobRoleIds.flatMap((id) => titleOf.get(id) ?? []),
      dueDays: row.dueDays,
      dueOn: row.dueOn,
      createdAt: row.createdAt,
    }));
  }

  /** Gives one course or several to the same people, by the same date. */
  async assign(dto: AssignCoursesDto, user: User) {
    const courses = unique(dto.slugs).map((slug) =>
      this.courses.orNotFound(slug),
    );
    const { companyId } = user;
    if (!dto.dueDays === !dto.dueOn) {
      throw new BadRequestException('Choose when it should be finished.');
    }
    if (dto.dueOn && dto.dueOn < today()) {
      throw new BadRequestException('Choose a date from today onwards.');
    }

    const jobRoleIds = dto.audience === 'roles' ? unique(dto.jobRoleIds) : [];
    const employeeIds =
      dto.audience === 'people' ? unique(dto.employeeIds) : [];
    if (dto.audience === 'roles') {
      if (!jobRoleIds.length) {
        throw new BadRequestException('Choose at least one job role.');
      }
      const found = await this.db
        .select({ id: jobRoles.id })
        .from(jobRoles)
        .where(
          and(
            eq(jobRoles.companyId, companyId),
            inArray(jobRoles.id, jobRoleIds),
          ),
        )
        .execute();
      if (found.length !== jobRoleIds.length) {
        throw new NotFoundException('Job role not found.');
      }
    }
    if (dto.audience === 'people') {
      if (!employeeIds.length) {
        throw new BadRequestException('Choose at least one person.');
      }
      const found = await this.db
        .select({ id: employees.id })
        .from(employees)
        .where(
          and(
            eq(employees.companyId, companyId),
            inArray(employees.id, employeeIds),
            inArray(employees.employmentStatus, [
              ...CURRENT_EMPLOYMENT_STATUSES,
            ]),
          ),
        )
        .execute();
      if (found.length !== employeeIds.length) {
        throw new NotFoundException('Someone you chose no longer works here.');
      }
    }

    const given: Given[] = [];
    let reached = employeeIds.length;
    for (const course of courses) {
      const [assignment] = await this.db
        .insert(learningAssignments)
        .values({
          companyId,
          courseSlug: course.slug,
          audience: dto.audience,
          jobRoleIds,
          dueDays: dto.dueDays ?? null,
          dueOn: dto.dueOn ?? null,
          remind: dto.remind,
          askAgain: dto.askAgain,
          createdBy: user.id,
        })
        .returning()
        .execute();

      const who =
        dto.audience === 'people'
          ? employeeIds
          : await this.matching(assignment);
      reached = who.length;
      const added = await this.enrol(assignment, who, { again: true });
      given.push(...added);

      await this.audit.logAction({
        action: 'create',
        entity: 'learning_assignment',
        entityId: assignment.id,
        userId: user.id,
        details: `Assigned ${course.title} to ${added.length} ${added.length === 1 ? 'person' : 'people'}`,
        changes: { audience: dto.audience, jobRoleIds, employeeIds },
      });
    }
    this.tellAbout(companyId, given);
    // People, not courses: someone given two of them counts once.
    const assigned = new Set(given.map((one) => one.employeeId)).size;
    return { assigned, already: reached - assigned };
  }

  /** Stops adding new people. Everyone who has the course keeps it. */
  async end(id: string, user: User) {
    const [ended] = await this.db
      .update(learningAssignments)
      .set({ endedAt: new Date() })
      .where(
        and(
          eq(learningAssignments.id, id),
          eq(learningAssignments.companyId, user.companyId),
          isNull(learningAssignments.endedAt),
        ),
      )
      .returning()
      .execute();
    if (!ended) throw new NotFoundException('Assignment not found.');
    await this.audit.logAction({
      action: 'update',
      entity: 'learning_assignment',
      entityId: id,
      userId: user.id,
      details: `Stopped assigning ${ended.courseSlug} to new people`,
    });
    return { ended: true };
  }

  /** Takes someone off a course. Their progress is kept if they come back. */
  async remove(slug: string, employeeId: string, user: User) {
    const [removed] = await this.db
      .update(learningEnrolments)
      .set({ removedAt: new Date() })
      .where(
        and(
          eq(learningEnrolments.companyId, user.companyId),
          eq(learningEnrolments.courseSlug, slug),
          eq(learningEnrolments.employeeId, employeeId),
          isNull(learningEnrolments.removedAt),
        ),
      )
      .returning({ id: learningEnrolments.id })
      .execute();
    if (!removed) throw new NotFoundException('They aren’t on this course.');
    await this.audit.logAction({
      action: 'delete',
      entity: 'learning_enrolment',
      entityId: removed.id,
      userId: user.id,
      details: `Took someone off ${slug}`,
      changes: { employeeId },
    });
    return { removed: true };
  }

  /**
   * Adds everyone who now matches a role or everyone assignment: new
   * starters, and people who changed role. Safe to run at any time. For one
   * person when they open Learn, and for the company each morning.
   */
  async catchUp(companyId: string, employeeId?: string) {
    const standing = await this.db
      .select()
      .from(learningAssignments)
      .where(
        and(
          eq(learningAssignments.companyId, companyId),
          inArray(learningAssignments.audience, ['everyone', 'roles']),
          isNull(learningAssignments.endedAt),
        ),
      )
      .orderBy(asc(learningAssignments.createdAt))
      .execute();
    const given: Given[] = [];
    for (const assignment of standing) {
      // A course we've retired.
      if (!this.courses.find(assignment.courseSlug)) continue;
      const who = await this.matching(
        assignment,
        and(
          employeeId ? eq(employees.id, employeeId) : undefined,
          // Or have it only because they picked it: now they've been given it.
          sql`not exists (
            select 1 from ${learningEnrolments}
            where ${learningEnrolments.employeeId} = ${employees.id}
              and ${learningEnrolments.courseSlug} = ${assignment.courseSlug}
              and not (${isPicked})
          )`,
        ),
      );
      given.push(...(await this.enrol(assignment, who)));
    }
    this.tellAbout(companyId, given);
    return given.length;
  }

  private async matching(assignment: Assignment, extra?: SQL) {
    if (assignment.audience === 'roles' && !assignment.jobRoleIds.length) {
      return [];
    }
    const rows = await this.db
      .select({ id: employees.id })
      .from(employees)
      .where(
        and(
          eq(employees.companyId, assignment.companyId),
          isWorking(),
          assignment.audience === 'roles'
            ? inArray(employees.jobRoleId, assignment.jobRoleIds)
            : undefined,
          extra,
        ),
      )
      .execute();
    return rows.map((row) => row.id);
  }

  /** The courses staff can start themselves. */
  async openSlugs(companyId: string) {
    const rows = await this.db
      .selectDistinct({ slug: learningAssignments.courseSlug })
      .from(learningAssignments)
      .where(isOpen(companyId))
      .execute();
    return new Set(rows.map((row) => row.slug));
  }

  /** Lets staff start a course themselves, or stops that. Whoever has started keeps it. */
  async setOpen(slug: string, open: boolean, user: User) {
    const course = this.courses.orNotFound(slug);
    const { companyId } = user;
    if (open === (await this.openSlugs(companyId)).has(slug)) return { open };
    if (open) {
      await this.db
        .insert(learningAssignments)
        .values({
          companyId,
          courseSlug: slug,
          audience: 'self',
          remind: false,
          createdBy: user.id,
        })
        .execute();
    } else {
      await this.db
        .update(learningAssignments)
        .set({ endedAt: new Date() })
        .where(isOpen(companyId, slug))
        .execute();
    }
    await this.audit.logAction({
      action: 'update',
      entity: 'learning_assignment',
      userId: user.id,
      details: open
        ? `Opened ${course.title} to staff`
        : `Closed ${course.title} to staff`,
      changes: { slug, open },
    });
    return { open };
  }

  /** Someone starts an open course. Nothing changes if they already have it. */
  async pickUp(slug: string, employeeId: string, user: User) {
    const course = this.courses.orNotFound(slug);
    const [offer] = await this.db
      .select()
      .from(learningAssignments)
      .where(isOpen(user.companyId, slug))
      .orderBy(asc(learningAssignments.createdAt))
      .limit(1)
      .execute();
    if (!offer) {
      throw new NotFoundException('This course isn’t open to staff any more.');
    }
    const terms = {
      assignmentId: offer.id,
      assignedOn: today(),
      dueOn: null,
      remind: offer.remind,
      askAgain: offer.askAgain,
    };
    const [added] = await this.db
      .insert(learningEnrolments)
      .values({
        companyId: user.companyId,
        courseSlug: slug,
        employeeId,
        ...terms,
      })
      .onConflictDoUpdate({
        target: [learningEnrolments.employeeId, learningEnrolments.courseSlug],
        set: { ...terms, removedAt: null },
        setWhere: isNotNull(learningEnrolments.removedAt),
      })
      .returning({ id: learningEnrolments.id })
      .execute();
    if (!added) return;
    await this.audit.logAction({
      action: 'create',
      entity: 'learning_enrolment',
      entityId: added.id,
      userId: user.id,
      details: `Started ${course.title} themselves`,
    });
  }

  /**
   * Puts people on a course, for `tellAbout` to tell. Someone already on it keeps
   * their date and progress, unless they'd picked it themselves: then it gets
   * this date. `again` also brings back people HR took off, which only a new
   * assignment does.
   */
  private async enrol(
    assignment: Assignment,
    employeeIds: string[],
    { again = false } = {},
  ): Promise<Given[]> {
    if (!employeeIds.length) return [];
    const now = today();
    const dueOn = assignment.dueOn
      ? assignment.dueOn >= now
        ? assignment.dueOn
        : addDays(now, DAYS_AFTER_A_PAST_DATE)
      : addDays(now, assignment.dueDays ?? DAYS_AFTER_A_PAST_DATE);
    const terms = {
      assignmentId: assignment.id,
      assignedOn: now,
      dueOn,
      remind: assignment.remind,
      askAgain: assignment.askAgain,
    };

    const added: Given[] = [];
    for (let i = 0; i < employeeIds.length; i += 500) {
      const values = employeeIds.slice(i, i + 500).map((employeeId) => ({
        companyId: assignment.companyId,
        courseSlug: assignment.courseSlug,
        employeeId,
        ...terms,
      }));
      const rows = await this.db
        .insert(learningEnrolments)
        .values(values)
        .onConflictDoUpdate({
          target: [
            learningEnrolments.employeeId,
            learningEnrolments.courseSlug,
          ],
          set: {
            ...terms,
            removedAt: null,
            soonRemindedOn: null,
            lateRemindedOn: null,
          },
          setWhere: again
            ? or(isNotNull(learningEnrolments.removedAt), isPicked)
            : isPicked,
        })
        .returning({ employeeId: learningEnrolments.employeeId })
        .execute();
      added.push(
        ...rows.map(({ employeeId }) => ({
          employeeId,
          slug: assignment.courseSlug,
          dueOn,
        })),
      );
    }
    return added;
  }

  /**
   * One notice each, however many courses they were given. Not awaited: a
   * large company's notices mustn't hold up the page.
   */
  private tellAbout(companyId: string, given: Given[]) {
    const theirs = new Map<string, Given[]>();
    for (const one of given) {
      theirs.set(one.employeeId, [...(theirs.get(one.employeeId) ?? []), one]);
    }
    // People given the same courses by the same dates are told together.
    const groups = new Map<string, { courses: Given[]; who: string[] }>();
    for (const [employeeId, courses] of theirs) {
      const key = courses.map((one) => `${one.slug} ${one.dueOn}`).join();
      const group = groups.get(key) ?? { courses, who: [] };
      group.who.push(employeeId);
      groups.set(key, group);
    }
    for (const { courses, who } of groups.values()) {
      const [first] = courses;
      const course = this.courses.orNotFound(first.slug);
      const due = courses.map((one) => one.dueOn).sort();
      const by = `${new Set(due).size > 1 ? 'The first is due' : 'Finish'} by ${dayLabel(due[0])}.`;
      void this.notices.tell(companyId, who, {
        title:
          courses.length > 1
            ? `${courses.length} new courses`
            : `New course: ${course.title}`,
        body:
          courses.length > 1
            ? `${courses.map((one) => this.courses.orNotFound(one.slug).title).join(', ')}. ${by}`
            : `${course.lessons.length} short lessons. ${by}`,
        courseSlug: course.slug,
      });
    }
  }
}

const unique = (ids: string[] = []) => [...new Set(ids)];
