import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';

import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';

import { CourseLibrary } from './course-library.service';
import type { AnswerDto } from './dto/learning.dto';
import { CertificatesService } from './certificates.service';
import { EnrolmentsService } from './enrolments.service';
import {
  type LearningRecord,
  LearningRecordsService,
} from './learning-records.service';
import { LearningRulesService } from './learning-rules.service';
import { editionOf, findLesson, markedQuestions, slidesOf } from './lessons';
import { isSelfAssigned } from './progress';
import {
  learningAnswers,
  learningEnrolments,
  learningProgress,
} from './schema/learning.schema';

const UPDATED = 'This lesson has just been updated. Open it again to carry on.';

/** Someone's own courses: taking them, one lesson at a time. */
@Injectable()
export class MyLearningService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly courses: CourseLibrary,
    private readonly scope: TeamScopeService,
    private readonly enrolments: EnrolmentsService,
    private readonly records: LearningRecordsService,
    private readonly rules: LearningRulesService,
    private readonly certificates: CertificatesService,
  ) {}

  async list(user: User) {
    const employeeId = await this.scope.employeeIdOf(user);
    if (!employeeId) return [];
    // A new starter sees their courses at once, not tomorrow morning.
    await this.enrolments.catchUp(user.companyId, employeeId);
    const rows = await this.records.list(user.companyId, { employeeId });
    return rows.map(summaryOf).sort(
      // Finished ones last, then whatever is due first. No date comes after any.
      (a, b) =>
        Number(a.status === 'finished') - Number(b.status === 'finished') ||
        (a.dueOn ?? '9999').localeCompare(b.dueOn ?? '9999') ||
        a.title.localeCompare(b.title),
    );
  }

  /** Courses HR has opened to staff that they don't have yet. */
  async open(user: User) {
    const employeeId = await this.scope.employeeIdOf(user);
    if (!employeeId) return [];
    const [open, rows] = await Promise.all([
      this.enrolments.openSlugs(user.companyId),
      this.records.list(user.companyId, { employeeId }),
    ]);
    const theirs = new Set(rows.map((row) => row.course.slug));
    return this.courses
      .all()
      .filter((course) => open.has(course.slug) && !theirs.has(course.slug))
      .map((course) => {
        const [first] = course.lessons;
        return {
          slug: course.slug,
          title: course.title,
          category: course.category,
          summary: course.summary,
          colour: course.colour,
          picture: first.slides[0].picture,
          lessons: course.lessons.length,
          first: { code: first.code, title: first.title },
        };
      });
  }

  /** Puts them on a course HR has opened to staff. */
  async start(slug: string, user: User) {
    this.courses.orNotFound(slug);
    const employeeId = await this.scope.employeeIdOf(user);
    if (!employeeId) throw new NotFoundException('You don’t have a profile.');
    await this.enrolments.pickUp(slug, employeeId, user);
    return summaryOf(await this.mine(slug, user));
  }

  async course(slug: string, user: User) {
    const row = await this.mine(slug, user);
    return {
      ...summaryOf(row),
      lessons: row.course.lessons.map((lesson) => ({
        code: lesson.code,
        title: lesson.title,
        when: lesson.when,
        picture: lesson.slides[0].picture,
        done: row.progress.done.includes(lesson.code),
        changed: row.progress.changed.includes(lesson.code),
      })),
    };
  }

  async lesson(slug: string, code: string, user: User) {
    const { row, lesson, edition, values } = await this.opened(
      slug,
      code,
      user,
    );
    const done = row.progress.done.includes(code);
    const got = new Set(
      row.answers
        .filter((answer) => answer.gotIt && answer.edition === edition)
        .map((answer) => answer.questionId),
    );
    return {
      course: {
        slug: row.course.slug,
        title: row.course.title,
        colour: row.course.colour,
      },
      code: lesson.code,
      title: lesson.title,
      done,
      changed: row.progress.changed.includes(code),
      slides: slidesOf(lesson, values),
      questions: markedQuestions(lesson).map((question) => ({
        id: question.id,
        ask: question.ask,
        options: question.options,
        // Only once they've got it, to pick up where they left off.
        answered:
          !done && got.has(question.id)
            ? { choice: question.right, why: question.why }
            : null,
      })),
    };
  }

  /** Marks an answer. Going over a finished lesson again isn't recorded. */
  async answer(slug: string, code: string, dto: AnswerDto, user: User) {
    const { row, lesson, edition } = await this.opened(slug, code, user);
    const question = markedQuestions(lesson).find((q) => q.id === dto.question);
    if (!question) throw new NotFoundException('Question not found.');
    if (dto.choice >= question.options.length) {
      throw new BadRequestException('Choose one of the answers.');
    }
    const right = dto.choice === question.right;

    if (!row.progress.done.includes(code)) {
      const before = row.answers.find((a) => a.questionId === question.id);
      // An answer to an earlier edition of the lesson starts over.
      const again = before?.edition === edition ? before : null;
      const next = {
        edition,
        firstTry: again ? again.firstTry : right,
        gotIt: right || !!again?.gotIt,
        tries: (again?.tries ?? 0) + (again?.gotIt ? 0 : 1),
        updatedAt: new Date(),
      };
      await this.db
        .insert(learningAnswers)
        .values({
          enrolmentId: row.enrolment.id,
          questionId: question.id,
          ...next,
        })
        .onConflictDoUpdate({
          target: [learningAnswers.enrolmentId, learningAnswers.questionId],
          set: next,
        })
        .execute();
    }
    return { right, text: right ? question.why : question.hint };
  }

  /** Marks a lesson done, once each question has been answered right. */
  async finish(slug: string, code: string, user: User) {
    const { row, lesson, edition } = await this.opened(slug, code, user);

    if (!row.progress.done.includes(code)) {
      const theirs = new Map(row.answers.map((a) => [a.questionId, a]));
      for (const { id } of markedQuestions(lesson)) {
        const answer = theirs.get(id);
        if (answer?.gotIt && answer.edition !== edition) {
          throw new BadRequestException(UPDATED);
        }
        if (!answer?.gotIt) {
          throw new BadRequestException('Answer every question first.');
        }
      }
      await this.db
        .insert(learningProgress)
        .values({ enrolmentId: row.enrolment.id, lessonCode: code, edition })
        .onConflictDoUpdate({
          target: [learningProgress.enrolmentId, learningProgress.lessonCode],
          set: { edition, completedAt: new Date() },
        })
        .execute();
    }

    const now = await this.mine(slug, user);
    const finishedNow =
      now.progress.status === 'finished' && !now.enrolment.completedAt;
    if (finishedNow) {
      await this.db
        .update(learningEnrolments)
        .set({
          completedAt: new Date(),
          certificateNumber: await this.certificates.numberFor(
            user.companyId,
            slug,
          ),
        })
        .where(
          and(
            eq(learningEnrolments.id, now.enrolment.id),
            // Two taps at once: the first one wins.
            isNull(learningEnrolments.completedAt),
          ),
        )
        .execute();
    }
    const after = finishedNow ? await this.mine(slug, user) : now;
    return { ...summaryOf(after), finishedNow };
  }

  private async mine(slug: string, user: User): Promise<LearningRecord> {
    this.courses.orNotFound(slug);
    const employeeId = await this.scope.employeeIdOf(user);
    const [row] = employeeId
      ? await this.records.list(user.companyId, { slug, employeeId })
      : [];
    if (!row) throw new NotFoundException('You don’t have this course.');
    return row;
  }

  private async opened(slug: string, code: string, user: User) {
    const row = await this.mine(slug, user);
    const lesson = findLesson(row.course, code);
    if (!lesson) throw new NotFoundException('Lesson not found.');
    const rules = (await this.rules.of(user.companyId, slug)).get(code);
    return {
      row,
      lesson,
      values: rules?.values ?? {},
      edition: editionOf(lesson, rules?.version),
    };
  }
}

/** A course on someone's list. */
function summaryOf({ course, enrolment, progress }: LearningRecord) {
  const next = progress.next && findLesson(course, progress.next);
  const shown = next || findLesson(course, course.sample)!;
  return {
    slug: course.slug,
    title: course.title,
    summary: course.summary,
    colour: course.colour,
    /** Where they are: the next lesson, or one that stands for the course. */
    picture: shown.slides[0].picture,
    status: progress.status,
    done: progress.done.length,
    total: progress.total,
    changed: progress.changed.length,
    selfAssigned: isSelfAssigned(enrolment),
    /** None for a course they picked themselves. */
    dueOn: enrolment.dueOn,
    completedAt: enrolment.completedAt,
    hasCertificate: !!enrolment.certificateNumber,
    next: next ? { code: next.code, title: next.title } : null,
  };
}
