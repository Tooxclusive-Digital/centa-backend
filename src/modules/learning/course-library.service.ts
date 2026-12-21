import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { asc, eq, sql } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';

import type { CourseSource } from './content/types';
import { courseProblems } from './course-checks';
import { learningCourses } from './schema/learning.schema';

/** How often each server looks for newly published courses. */
const EVERY_MS = 60_000;

/**
 * The published courses, kept in memory so reading one costs nothing.
 * Centa publishes a course by running its SQL (see courses/README.md), and
 * every server picks it up within a minute, with no deploy. It checks each
 * course before showing it: one that fails is left out, or, if it was
 * already showing, the version before stays.
 */
@Injectable()
export class CourseLibrary implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CourseLibrary.name);
  private courses: readonly CourseSource[] = [];
  private bySlug = new Map<string, CourseSource>();
  /** What was published when we last loaded, to tell when to load again. */
  private loadedFor: string | null = null;
  private loading: Promise<void> | null = null;
  private timer?: NodeJS.Timeout;

  constructor(@Inject(DRIZZLE) private readonly db: db) {}

  async onModuleInit() {
    await this.refresh();
    this.timer = setInterval(() => void this.refresh(), EVERY_MS);
    this.timer.unref();
  }

  onModuleDestroy() {
    clearInterval(this.timer);
  }

  /** Every course, in the order the library shows them. */
  all(): readonly CourseSource[] {
    return this.courses;
  }

  find(slug: string): CourseSource | null {
    return this.bySlug.get(slug) ?? null;
  }

  orNotFound(slug: string): CourseSource {
    const course = this.bySlug.get(slug);
    if (!course) throw new NotFoundException('Course not found.');
    return course;
  }

  /** Loads the courses again if anything was published since. Never throws. */
  refresh(): Promise<void> {
    if (!this.loading) {
      this.loading = this.load().finally(() => {
        this.loading = null;
      });
    }
    return this.loading;
  }

  private async load() {
    try {
      const published = await this.db
        .select({
          slug: learningCourses.slug,
          revision: learningCourses.revision,
          status: learningCourses.status,
          position: learningCourses.position,
          // Catches a course changed by hand, without a new revision.
          content: sql<string>`md5(${learningCourses.content}::text)`,
        })
        .from(learningCourses)
        .orderBy(asc(learningCourses.position), asc(learningCourses.slug))
        .execute();
      const now = JSON.stringify(published);
      if (now === this.loadedFor) return;

      const rows = await this.db
        .select({
          slug: learningCourses.slug,
          revision: learningCourses.revision,
          content: learningCourses.content,
        })
        .from(learningCourses)
        .where(eq(learningCourses.status, 'published'))
        .orderBy(asc(learningCourses.position), asc(learningCourses.slug))
        .execute();

      const next: CourseSource[] = [];
      for (const { slug, revision, content } of rows) {
        const problems = courseProblems(content);
        if (content?.slug !== slug) problems.unshift(`Its slug isn’t ${slug}.`);
        if (!problems.length) {
          next.push(content);
          continue;
        }
        const before = this.bySlug.get(slug);
        if (before) next.push(before);
        this.logger.error(
          `Course ${slug}, revision ${revision}, wasn’t loaded${before ? ' (the one before stays)' : ''}: ${problems.slice(0, 5).join(' ')}`,
        );
      }

      this.courses = next;
      this.bySlug = new Map(next.map((course) => [course.slug, course]));
      this.loadedFor = now;
      this.logger.log(`${next.length} courses loaded.`);
    } catch (error) {
      this.logger.error(
        `Couldn’t load the courses: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
