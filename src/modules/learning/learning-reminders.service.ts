import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { eq, isNull } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';

import { EnrolmentsService } from './enrolments.service';
import {
  type LearningNotice,
  LearningNoticesService,
} from './learning-notices.service';
import {
  type LearningRecord,
  LearningRecordsService,
} from './learning-records.service';
import { findLesson } from './lessons';
import { addDays, dayLabel, today } from './progress';
import {
  learningAssignments,
  learningEnrolments,
} from './schema/learning.schema';
import { TrackJob } from 'src/common/jobs/track-job';

const DAYS_BEFORE = 3;
const DAYS_BETWEEN_LATE = 7;

type Mark = Partial<typeof learningEnrolments.$inferInsert>;

/**
 * Each morning: people who now match an assignment get their course, and
 * reminders go out. One 3 days before a course is due, one the day after
 * and each week it stays late, and one when a finished lesson changes.
 */
@Injectable()
export class LearningRemindersService {
  private readonly logger = new Logger(LearningRemindersService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly enrolments: EnrolmentsService,
    private readonly records: LearningRecordsService,
    private readonly notices: LearningNoticesService,
  ) {}

  /** 08:15 server time (UTC), which is 09:15 in Lagos. */
  @Cron('15 8 * * *')
  @TrackJob('learning-reminders')
  async runDaily() {
    const now = today();
    const [assigning, learning] = await Promise.all([
      this.db
        .selectDistinct({ id: learningAssignments.companyId })
        .from(learningAssignments)
        .where(isNull(learningAssignments.endedAt))
        .execute(),
      this.db
        .selectDistinct({ id: learningEnrolments.companyId })
        .from(learningEnrolments)
        .where(isNull(learningEnrolments.removedAt))
        .execute(),
    ]);
    const ids = new Set([...assigning, ...learning].map((row) => row.id));
    this.logger.log({ op: 'learning.start', now, companies: ids.size });
    for (const companyId of ids) {
      try {
        await this.runForCompany(companyId, now);
      } catch (error: any) {
        this.logger.error(
          { op: 'learning.company.failed', companyId, msg: error?.message },
          error?.stack,
        );
      }
    }
    this.logger.log({ op: 'learning.done', now });
  }

  /** Safe to run twice in a day. */
  async runForCompany(companyId: string, now = today()) {
    const added = await this.enrolments.catchUp(companyId);
    let reminded = 0;
    for (const row of await this.records.list(companyId)) {
      const due = this.dueFor(row, now);
      if (!due) continue;
      // Marked first: a repeat is worse than one that got away.
      await this.db
        .update(learningEnrolments)
        .set(due.mark)
        .where(eq(learningEnrolments.id, row.enrolment.id))
        .execute();
      await this.notices.tell(
        companyId,
        [row.enrolment.employeeId],
        due.notice,
      );
      reminded++;
    }
    return { added, reminded };
  }

  /** The reminder someone should get today, if any. */
  dueFor(
    { enrolment, course, progress }: LearningRecord,
    now: string,
  ): { notice: LearningNotice; mark: Mark } | null {
    const courseSlug = course.slug;

    if (progress.status === 'changed') {
      const told = progress.changed.join(',') || progress.next!;
      if (enrolment.changesTold === told) return null;
      const lesson = findLesson(course, progress.changed[0] ?? progress.next!)!;
      const more = progress.changed.length - 1;
      return {
        mark: { changesTold: told },
        notice: {
          title: progress.changed.length
            ? `A lesson has changed in ${course.title}`
            : `There’s a new lesson in ${course.title}`,
          body: progress.changed.length
            ? `${lesson.title}${more > 0 ? ` and ${more} more` : ''}. Please do it again.`
            : `${lesson.title}. It takes a few minutes.`,
          courseSlug,
        },
      };
    }

    // Nobody chases a course someone picked themselves.
    if (!enrolment.remind || !enrolment.dueOn) return null;
    const left = `${progress.done.length} of ${progress.total} lessons done.`;

    if (progress.status === 'late') {
      const last = enrolment.lateRemindedOn;
      if (last && now < addDays(last, DAYS_BETWEEN_LATE)) return null;
      return {
        mark: { lateRemindedOn: now },
        notice: {
          title: `${course.title} is late`,
          body: `It was due on ${dayLabel(enrolment.dueOn, now)}. ${left}`,
          courseSlug,
        },
      };
    }

    if (
      progress.status !== 'finished' &&
      !enrolment.soonRemindedOn &&
      now >= addDays(enrolment.dueOn, -DAYS_BEFORE) &&
      // Not the day they got it.
      now > enrolment.assignedOn
    ) {
      return {
        mark: { soonRemindedOn: now },
        notice: {
          title:
            enrolment.dueOn === now
              ? `${course.title} is due today`
              : `${course.title} is due on ${dayLabel(enrolment.dueOn, now)}`,
          body: left,
          courseSlug,
        },
      };
    }
    return null;
  }
}
