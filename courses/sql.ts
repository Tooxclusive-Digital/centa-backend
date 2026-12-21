import type { CourseSource } from '../src/modules/learning/content/types';

const QUOTE = '$course$';

/**
 * The statements that publish a course: they put it in learning_courses, or
 * replace the one there, and keep a copy of each version. Running them again
 * changes nothing unless the course did.
 */
export function courseSql(course: CourseSource, position: number) {
  const json = JSON.stringify(course, null, 2);
  if (json.includes(QUOTE)) {
    throw new Error(`${course.slug} has ${QUOTE} in it, which ends the SQL.`);
  }
  const slug = `'${course.slug.replace(/'/g, "''")}'`;
  const changed = 'learning_courses.content IS DISTINCT FROM EXCLUDED.content';
  return `INSERT INTO learning_courses (slug, content, position, status)
VALUES (${slug}, ${QUOTE}${json}${QUOTE}::jsonb, ${position}, 'published')
ON CONFLICT (slug) DO UPDATE SET
  content = EXCLUDED.content,
  position = EXCLUDED.position,
  status = EXCLUDED.status,
  revision = learning_courses.revision + CASE WHEN ${changed} THEN 1 ELSE 0 END,
  published_at = CASE WHEN ${changed} THEN now() ELSE learning_courses.published_at END
WHERE ${changed}
  OR learning_courses.position IS DISTINCT FROM EXCLUDED.position
  OR learning_courses.status IS DISTINCT FROM EXCLUDED.status;

INSERT INTO learning_course_revisions (slug, revision, content, published_at)
SELECT slug, revision, content, published_at FROM learning_courses WHERE slug = ${slug}
ON CONFLICT (slug, revision) DO NOTHING;
`;
}

/** A file to run with psql, around those statements. */
export function courseFile(course: CourseSource, position: number) {
  const lessons = course.lessons.length;
  return `-- Publishes ${course.title} (${course.slug}), ${lessons} lessons, as
-- number ${position} in the library. Written by \`npm run course:sql\` from its
-- file in courses/: change that and write this again, rather than editing it.
--
-- Run it after the 0048 migration. It's safe to run again: nothing changes
-- unless the course did. Every server shows it within a minute.
--
--   psql "$DATABASE_URL" -f sql/courses/${course.slug}.sql

\\set ON_ERROR_STOP on
\\pset pager off

BEGIN;

${courseSql(course, position)}
SELECT slug, revision, status, position, published_at
FROM learning_courses WHERE slug = '${course.slug}';

COMMIT;
`;
}
