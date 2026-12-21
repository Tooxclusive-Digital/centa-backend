import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, inArray, isNull } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { departments, employees, jobRoles, users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { CURRENT_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';

import { CourseLibrary } from './course-library.service';
import { LearningRulesService } from './learning-rules.service';
import { progressOf } from './progress';
import {
  learningAnswers,
  learningEnrolments,
  learningProgress,
} from './schema/learning.schema';

type Filter = { slug?: string; employeeId?: string };

/** Everyone on a course and how far they've got: what every list is made of. */
@Injectable()
export class LearningRecordsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly courses: CourseLibrary,
    private readonly rules: LearningRulesService,
  ) {}

  async list(companyId: string, filter: Filter = {}) {
    // As they are now: a course published meanwhile waits for the next call.
    const courses = new Map(
      this.courses.all().map((course) => [course.slug, course]),
    );
    const slugs = [...courses.keys()].filter(
      (slug) => !filter.slug || slug === filter.slug,
    );
    if (!slugs.length) return [];
    const enrolments = await this.db
      .select({
        enrolment: learningEnrolments,
        firstName: employees.firstName,
        lastName: employees.lastName,
        avatarUrl: users.avatar,
        jobRole: jobRoles.title,
        department: departments.name,
      })
      .from(learningEnrolments)
      .innerJoin(employees, eq(employees.id, learningEnrolments.employeeId))
      .leftJoin(users, eq(users.id, employees.userId))
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .where(
        and(
          eq(learningEnrolments.companyId, companyId),
          inArray(learningEnrolments.courseSlug, slugs),
          filter.employeeId
            ? eq(learningEnrolments.employeeId, filter.employeeId)
            : undefined,
          isNull(learningEnrolments.removedAt),
          // Leavers drop off the lists.
          inArray(employees.employmentStatus, [...CURRENT_EMPLOYMENT_STATUSES]),
        ),
      )
      .orderBy(asc(employees.firstName), asc(employees.lastName))
      .execute();
    if (!enrolments.length) return [];

    const ids = enrolments.map((row) => row.enrolment.id);
    const [progress, answers, versions] = await Promise.all([
      this.db
        .select()
        .from(learningProgress)
        .where(inArray(learningProgress.enrolmentId, ids))
        .execute(),
      this.db
        .select()
        .from(learningAnswers)
        .where(inArray(learningAnswers.enrolmentId, ids))
        .execute(),
      this.rules.versions(companyId, filter.slug ? [filter.slug] : undefined),
    ]);
    const editionsOf = new Map<string, Map<string, string>>();
    for (const row of progress) {
      const editions = editionsOf.get(row.enrolmentId) ?? new Map();
      editions.set(row.lessonCode, row.edition);
      editionsOf.set(row.enrolmentId, editions);
    }
    const answersOf = new Map<string, typeof answers>();
    for (const row of answers) {
      const list = answersOf.get(row.enrolmentId) ?? [];
      list.push(row);
      answersOf.set(row.enrolmentId, list);
    }

    return enrolments.map(({ enrolment, firstName, lastName, ...person }) => {
      const course = courses.get(enrolment.courseSlug)!;
      const theirs = answersOf.get(enrolment.id) ?? [];
      return {
        enrolment,
        course,
        person: { ...person, firstName, name: `${firstName} ${lastName}` },
        answers: theirs,
        progress: progressOf(
          course,
          enrolment,
          editionsOf.get(enrolment.id) ?? new Map(),
          versions.get(course.slug) ?? new Map(),
          theirs.length > 0,
        ),
      };
    });
  }
}

export type LearningRecord = Awaited<
  ReturnType<LearningRecordsService['list']>
>[number];
