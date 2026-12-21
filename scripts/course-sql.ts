/**
 * Checks the courses in courses/ and writes the SQL that publishes each one,
 * to sql/courses/<slug>.sql. It writes nothing if any course has a problem.
 *
 *   npm run course:sql                    # every course
 *   npm run course:sql -- <slug> [<slug>]  # only these
 *
 * See courses/README.md for the rest.
 */
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

import { COURSES } from '../courses';
import { courseFile } from '../courses/sql';
import { courseProblems } from '../src/modules/learning/course-checks';

const wanted = process.argv.slice(2);
const unknown = wanted.filter(
  (slug) => !COURSES.some((course) => course.slug === slug),
);
if (unknown.length) {
  console.error(`Not in courses/index.ts: ${unknown.join(', ')}`);
  process.exit(1);
}

const problems: string[] = [];
const slugs = COURSES.map((course) => course.slug);
for (const slug of new Set(slugs)) {
  if (slugs.indexOf(slug) !== slugs.lastIndexOf(slug)) {
    problems.push(`Two courses are ${slug}.`);
  }
}
const chosen = COURSES.map((course, i) => ({ course, position: i + 1 })).filter(
  ({ course }) => !wanted.length || wanted.includes(course.slug),
);
for (const { course } of chosen) {
  // As the app will read it back: through JSON.
  const stored = JSON.parse(JSON.stringify(course)) as unknown;
  for (const problem of courseProblems(stored)) {
    problems.push(`${course.slug}: ${problem}`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problems. Nothing was written.`);
  process.exit(1);
}

const dir = join(__dirname, '../sql/courses');
mkdirSync(dir, { recursive: true });
for (const { course, position } of chosen) {
  writeFileSync(join(dir, `${course.slug}.sql`), courseFile(course, position));
}
console.log(
  `Wrote ${chosen.length} courses. To publish, run each against the database:\n`,
);
for (const { course } of chosen) {
  console.log(`  psql "$DATABASE_URL" -f sql/courses/${course.slug}.sql`);
}
