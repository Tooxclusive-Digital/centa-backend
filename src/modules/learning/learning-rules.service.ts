import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, inArray, sql } from 'drizzle-orm';

import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';

import { COURSES } from './content';
import type { SaveRulesDto } from './dto/learning.dto';
import {
  findLesson,
  ruleFields,
  ruleParts,
  rulesFilled,
  type RuleValues,
} from './lessons';
import { learningCompanyRules } from './schema/learning.schema';

const MAX_VALUE = 120;

export type LessonRules = { values: RuleValues; version: number };

export function courseOr404(slug: string) {
  const course = COURSES.find((c) => c.slug === slug);
  if (!course) throw new NotFoundException('Course not found.');
  return course;
}

/** What each company writes in the blanks our lessons leave. */
@Injectable()
export class LearningRulesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly audit: AuditService,
  ) {}

  /** A company's rules for a course, by lesson code. */
  async of(companyId: string, slug: string) {
    const rows = await this.db
      .select()
      .from(learningCompanyRules)
      .where(
        and(
          eq(learningCompanyRules.companyId, companyId),
          eq(learningCompanyRules.courseSlug, slug),
        ),
      )
      .execute();
    return new Map<string, LessonRules>(
      rows.map((row) => [
        row.lessonCode,
        { values: row.values, version: row.version },
      ]),
    );
  }

  /** Rule versions for many companies' courses at once, for the daily job. */
  async versions(companyId: string, slugs?: string[]) {
    const rows = await this.db
      .select({
        slug: learningCompanyRules.courseSlug,
        code: learningCompanyRules.lessonCode,
        version: learningCompanyRules.version,
      })
      .from(learningCompanyRules)
      .where(
        and(
          eq(learningCompanyRules.companyId, companyId),
          slugs?.length
            ? inArray(learningCompanyRules.courseSlug, slugs)
            : undefined,
        ),
      )
      .execute();
    const bySlug = new Map<string, Map<string, number>>();
    for (const row of rows) {
      const versions = bySlug.get(row.slug) ?? new Map<string, number>();
      versions.set(row.code, row.version);
      bySlug.set(row.slug, versions);
    }
    return bySlug;
  }

  /** The lessons with blanks, and what's in them, for HR to fill in. */
  async forEditing(companyId: string, slug: string) {
    const course = courseOr404(slug);
    const saved = await this.of(companyId, slug);
    return course.lessons
      .filter((lesson) => lesson.rules?.length)
      .map((lesson) => {
        const values = saved.get(lesson.code)?.values ?? {};
        return {
          code: lesson.code,
          title: lesson.title,
          filled: rulesFilled(lesson, values),
          lines: (lesson.rules ?? []).map((line) => ruleParts(line, values)),
        };
      });
  }

  /** Saves the lessons sent. Only one that really changed is marked changed. */
  async save(slug: string, dto: SaveRulesDto, user: User) {
    const course = courseOr404(slug);
    const saved = await this.of(user.companyId, slug);
    const changed: string[] = [];

    for (const { code, values } of dto.lessons) {
      const lesson = findLesson(course, code);
      if (!lesson?.rules?.length) {
        throw new BadRequestException(`${code} has no company rules.`);
      }
      const before = saved.get(code)?.values ?? {};
      const next: RuleValues = {};
      for (const { key, label } of ruleFields(lesson)) {
        const value = values[key] ?? '';
        if (typeof value !== 'string') {
          throw new BadRequestException(`${label} must be text.`);
        }
        const text = value.trim().replace(/\s+/g, ' ');
        if (text.length > MAX_VALUE) {
          throw new BadRequestException(
            `${label} is too long. Keep it under ${MAX_VALUE} characters.`,
          );
        }
        if (text) next[key] = text;
      }
      const same = ruleFields(lesson).every(
        ({ key }) => (before[key] ?? '') === (next[key] ?? ''),
      );
      if (same) continue;

      await this.db
        .insert(learningCompanyRules)
        .values({
          companyId: user.companyId,
          courseSlug: slug,
          lessonCode: code,
          values: next,
          updatedBy: user.id,
        })
        .onConflictDoUpdate({
          target: [
            learningCompanyRules.companyId,
            learningCompanyRules.courseSlug,
            learningCompanyRules.lessonCode,
          ],
          set: {
            values: next,
            version: sql`${learningCompanyRules.version} + 1`,
            updatedBy: user.id,
            updatedAt: new Date(),
          },
        })
        .execute();
      changed.push(code);
      await this.audit.logAction({
        action: 'update',
        entity: 'learning_rules',
        userId: user.id,
        details: `Company rules for ${course.title}, ${code}`,
        changes: { before, after: next },
      });
    }

    return { changed, lessons: await this.forEditing(user.companyId, slug) };
  }
}
