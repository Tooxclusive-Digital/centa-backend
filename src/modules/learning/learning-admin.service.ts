import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, inArray } from 'drizzle-orm';

import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { companies, users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { ContactEmailService } from 'src/modules/notification/services/contact-email.service';

import { CourseLibrary } from './course-library.service';
import { CertificatesService } from './certificates.service';
import { EnrolmentsService } from './enrolments.service';
import { LearningNoticesService } from './learning-notices.service';
import {
  type LearningRecord,
  LearningRecordsService,
} from './learning-records.service';
import { LearningRulesService } from './learning-rules.service';
import { findLesson, markedQuestions, rulesFilled, slidesOf } from './lessons';
import { dayLabel, isSelfAssigned, today } from './progress';
import {
  learningEnrolments,
  learningSuggestions,
} from './schema/learning.schema';

/** The library, and how each course is going, for HR. */
@Injectable()
export class LearningAdminService {
  private readonly logger = new Logger(LearningAdminService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly courses: CourseLibrary,
    private readonly rules: LearningRulesService,
    private readonly enrolments: EnrolmentsService,
    private readonly records: LearningRecordsService,
    private readonly certificates: CertificatesService,
    private readonly notices: LearningNoticesService,
    private readonly contact: ContactEmailService,
  ) {}

  async library(user: User) {
    const [rows, open] = await Promise.all([
      this.records.list(user.companyId),
      this.enrolments.openSlugs(user.companyId),
    ]);
    return Promise.all(
      this.courses.all().map(async (course) => {
        const on = rows.filter((row) => row.course.slug === course.slug);
        const picked = on.filter((row) => isSelfAssigned(row.enrolment));
        const saved = await this.rules.of(user.companyId, course.slug);
        return {
          slug: course.slug,
          title: course.title,
          category: course.category,
          summary: course.summary,
          audience: course.audience,
          addedOn: course.addedOn,
          colour: course.colour,
          lessons: course.lessons.length,
          // Staff can start it themselves.
          open: open.has(course.slug),
          assigned: on.length - picked.length,
          selfAssigned: picked.length,
          finished: count(on, 'finished'),
          late: count(on, 'late'),
          rulesToFill: course.lessons.filter(
            (lesson) => !rulesFilled(lesson, saved.get(lesson.code)?.values),
          ).length,
        };
      }),
    );
  }

  async course(slug: string, user: User) {
    const course = this.courses.orNotFound(slug);
    const [saved, standing, open, certificates] = await Promise.all([
      this.rules.of(user.companyId, slug),
      this.enrolments.standing(user.companyId, slug),
      this.enrolments.openSlugs(user.companyId),
      this.certificates.areGiven(user.companyId, slug),
    ]);
    return {
      slug: course.slug,
      title: course.title,
      category: course.category,
      summary: course.summary,
      audience: course.audience,
      colour: course.colour,
      suggestedRoles: course.suggestedRoles,
      open: open.has(slug),
      // Finishing it earns a certificate.
      certificates,
      standing,
      lessons: course.lessons.map((lesson) => ({
        code: lesson.code,
        title: lesson.title,
        when: lesson.when,
        picture: lesson.slides[0].picture,
        rules: !lesson.rules?.length
          ? 'none'
          : rulesFilled(lesson, saved.get(lesson.code)?.values)
            ? 'filled'
            : 'to_fill',
      })),
    };
  }

  /** A lesson as staff see it, with the answers. Nothing is recorded. */
  async preview(slug: string, code: string, user: User) {
    const course = this.courses.orNotFound(slug);
    const lesson = findLesson(course, code);
    if (!lesson) throw new NotFoundException('Lesson not found.');
    const rules = (await this.rules.of(user.companyId, slug)).get(code);
    return {
      course: {
        slug: course.slug,
        title: course.title,
        colour: course.colour,
      },
      code: lesson.code,
      title: lesson.title,
      slides: slidesOf(lesson, rules?.values),
      questions: markedQuestions(lesson),
    };
  }

  async people(slug: string, user: User) {
    const course = this.courses.orNotFound(slug);
    await this.enrolments.catchUp(user.companyId);
    const rows = await this.records.list(user.companyId, { slug });

    const wrong = new Map<string, { answered: number; wrong: number }>();
    for (const { answers } of rows) {
      for (const answer of answers) {
        const tally = wrong.get(answer.questionId) ?? { answered: 0, wrong: 0 };
        tally.answered++;
        if (!answer.firstTry) tally.wrong++;
        wrong.set(answer.questionId, tally);
      }
    }
    const missed = course.lessons
      .flatMap((lesson) =>
        markedQuestions(lesson).map((question) => ({
          code: lesson.code,
          ask: question.ask,
          ...(wrong.get(question.id) ?? { answered: 0, wrong: 0 }),
        })),
      )
      .filter((question) => question.wrong > 0)
      .sort(
        (a, b) =>
          b.wrong / b.answered - a.wrong / a.answered || b.wrong - a.wrong,
      )
      .slice(0, 5);

    return { people: rows.map(rowOf), missed };
  }

  /** Every course and everyone on it, for Reports. */
  async report(user: User) {
    await this.enrolments.catchUp(user.companyId);
    const rows = await this.records.list(user.companyId);
    return rows.map((row) => ({
      ...rowOf(row),
      course: { slug: row.course.slug, title: row.course.title },
    }));
  }

  /**
   * Reminds the people chosen, or everyone given it who hasn't finished.
   * Someone who picked it themselves is only reminded by name.
   */
  async remind(slug: string, employeeIds: string[] | undefined, user: User) {
    const course = this.courses.orNotFound(slug);
    const now = today();
    const wanted = employeeIds && new Set(employeeIds);
    const rows = (await this.records.list(user.companyId, { slug })).filter(
      (row) =>
        row.progress.status !== 'finished' &&
        (wanted
          ? wanted.has(row.enrolment.employeeId)
          : !isSelfAssigned(row.enrolment)),
    );
    // Once a day each is enough.
    const due = rows.filter((row) => row.enrolment.hrRemindedOn !== now);
    if (!due.length) {
      throw new BadRequestException(
        rows.length
          ? 'They’ve already been reminded today.'
          : 'Nobody needs a reminder.',
      );
    }
    await this.db
      .update(learningEnrolments)
      .set({ hrRemindedOn: now })
      .where(
        inArray(
          learningEnrolments.id,
          due.map((row) => row.enrolment.id),
        ),
      )
      .execute();
    void this.tellEach(user.companyId, course.title, due);
    return { reminded: due.length };
  }

  private async tellEach(
    companyId: string,
    title: string,
    rows: LearningRecord[],
  ) {
    // People with the same date and count get the same words, so send those together.
    const groups = new Map<string, { slug: string; ids: string[] }>();
    for (const { enrolment, progress, course } of rows) {
      const left = `${progress.done.length} of ${progress.total} lessons done.`;
      const body =
        progress.status === 'changed'
          ? 'A lesson has changed. Please do it again.'
          : !enrolment.dueOn
            ? left
            : progress.status === 'late'
              ? `It was due on ${dayLabel(enrolment.dueOn)}. ${left}`
              : `Finish by ${dayLabel(enrolment.dueOn)}. ${left}`;
      const group = groups.get(body) ?? { slug: course.slug, ids: [] };
      group.ids.push(enrolment.employeeId);
      groups.set(body, group);
    }
    for (const [body, { slug, ids }] of groups) {
      await this.notices.tell(companyId, ids, {
        title: `Reminder: ${title}`,
        body,
        courseSlug: slug,
      });
    }
  }

  /** Kept, and emailed to us. */
  async suggest(message: string, user: User) {
    const text = message.trim();
    if (text.length < 3) {
      throw new BadRequestException('Tell us what your staff need to learn.');
    }
    await this.db
      .insert(learningSuggestions)
      .values({ companyId: user.companyId, userId: user.id, message: text })
      .execute();
    const [from] = await this.db
      .select({
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        company: companies.name,
      })
      .from(users)
      .innerJoin(companies, eq(companies.id, users.companyId))
      .where(and(eq(users.id, user.id), eq(companies.id, user.companyId)))
      .limit(1)
      .execute();
    try {
      await this.contact.sendContactEmail({
        name: `${from.firstName ?? ''} ${from.lastName ?? ''}`.trim(),
        email: from.email,
        message: `Course suggestion from ${from.company}: ${text}`,
      });
    } catch (error) {
      // It's saved, so it isn't lost.
      this.logger.error('Course suggestion email failed', error);
    }
    return { sent: true };
  }
}

const count = (rows: LearningRecord[], status: string) =>
  rows.filter((row) => row.progress.status === status).length;

function rowOf({ enrolment, person, progress, answers }: LearningRecord) {
  return {
    employeeId: enrolment.employeeId,
    name: person.name,
    avatarUrl: person.avatarUrl,
    jobRole: person.jobRole,
    department: person.department,
    status: progress.status,
    done: progress.done.length,
    total: progress.total,
    answered: answers.length,
    rightFirstTime: answers.filter((answer) => answer.firstTry).length,
    assignedOn: enrolment.assignedOn,
    dueOn: enrolment.dueOn,
    selfAssigned: isSelfAssigned(enrolment),
    completedAt: enrolment.completedAt,
    hasCertificate: !!enrolment.certificateNumber,
    remindedToday: enrolment.hrRemindedOn === today(),
  };
}
