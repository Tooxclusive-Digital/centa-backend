# Courses

Learn's courses are written here, one TypeScript file each, and published
into the database. The app reads them from the `learning_courses` table, so
adding or changing a course needs no deploy: every server shows it within a
minute of publishing.

## Add a course

1. Write `courses/<slug>.ts`. The other files are the pattern; the types are
   in `src/modules/learning/content/types.ts` and the pictures are drawn
   with the helpers in `src/modules/learning/content/draw.ts`.
2. Add it to the list in `courses/index.ts`, where the order is the order of
   the library.
3. Write its SQL. This checks the course first and writes nothing if
   anything is wrong:

   ```sh
   npm run course:sql -- <slug>
   ```

4. Publish it by running the file it wrote against the database:

   ```sh
   psql "$DATABASE_URL" -f sql/courses/<slug>.sql
   ```

5. Commit the course and its SQL, so the repo keeps what was published.

## Change a course

Edit its file, then write and run its SQL again, as above. Each change is a
new revision; `learning_course_revisions` keeps every one.

- Never change a course's slug or a lesson's code: progress, answers and
  company rules are kept against them.
- Raise a lesson's `version` when it changes enough that people who've done
  it should do it again. Leave it for typing mistakes.
- Moving a course in `courses/index.ts` changes the place of the ones after
  it: write all their SQL (`npm run course:sql` with no slug) and run every
  file:

  ```sh
  for f in sql/courses/*.sql; do psql "$DATABASE_URL" -f "$f"; done
  ```

## Retire a course

```sql
UPDATE learning_courses SET status = 'retired' WHERE slug = '<slug>';
```

It's hidden everywhere, as if it had never been published. Set it back to
`published` to bring it back.

## What still needs a deploy

The content is data, but how it's drawn is code. These need a change in the
backend and dashboard, deployed before the course that uses them:

- a new kind of slide or picture part (`draw.ts`, and the dashboard's
  `features/learning/ui/slides`);
- a new colour (`COURSE_COLOURS` in `types.ts`, and in the dashboard
  `CourseColour` in `features/learning/api.ts` and the grounds in
  `features/learning/ui/slides/slide.tsx`).

A new category needs nothing: the library groups by whatever is there.

If a published course fails the checks the app runs on it (a hand-edited
row, say), it isn't shown and the server logs why. If an earlier version was
already showing, that stays until the server restarts.
