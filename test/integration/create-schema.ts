/**
 * Creates every table in an empty local database, straight from the schema
 * files. CI runs this before the integration tests.
 *
 * Why not the usual tools: the migrations can't build a database from
 * nothing, and `drizzle-kit push` stops at the first error yet still exits 0,
 * which silently left out most indexes.
 *
 *   npm run test:integration:db            # needs an empty database
 *   npm run test:integration:db -- --reset # wipes it first
 */
import { readdirSync } from 'fs';
import { join } from 'path';
import { Client } from 'pg';
import { generateDrizzleJson, generateMigration } from 'drizzle-kit/api';

const url =
  process.env.TEST_DATABASE_URL ?? 'postgres://test@127.0.0.1:55432/hr_test';
const host = new URL(url).hostname;
if (!['127.0.0.1', 'localhost', 'postgres'].includes(host)) {
  throw new Error(`This only runs against a local database, not ${host}.`);
}

/** Same files as drizzle.config.ts: every `schema/*.schema.ts` under src. */
function schemaFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return schemaFiles(path);
    return /[\\/]schema[\\/][^\\/]+\.schema\.ts$/.test(path) ? [path] : [];
  });
}

async function main() {
  const files = schemaFiles(join(__dirname, '../../src')).sort();
  const schema: Record<string, unknown> = {};
  for (const file of files) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    for (const [name, value] of Object.entries(require(file))) {
      schema[`${file}:${name}`] = value;
    }
  }

  const statements = await generateMigration(
    generateDrizzleJson({}),
    generateDrizzleJson(schema),
  );

  const db = new Client({ connectionString: url });
  await db.connect();
  try {
    if (process.argv.includes('--reset')) {
      await db.query('drop schema public cascade; create schema public;');
    }
    const existing = await db.query(
      `select count(*)::int as n from information_schema.tables where table_schema = 'public'`,
    );
    if (existing.rows[0].n > 0) {
      throw new Error(
        'The database already has tables. Pass --reset to wipe it first.',
      );
    }

    const skipped: string[] = [];
    for (const statement of statements) {
      try {
        await db.query(statement);
      } catch (error) {
        // The schema names a few plain indexes the same as the unique
        // constraint on the same column. The constraint's index is already
        // there, which is what production has too. Anything else is fatal.
        const duplicateIndex =
          (error as { code?: string }).code === '42P07' &&
          /^\s*create (unique )?index/i.test(statement);
        if (!duplicateIndex) {
          console.error(`Failed on:\n${statement}`);
          throw error;
        }
        skipped.push(
          /index (if not exists )?"([^"]+)"/i.exec(statement)?.[2] ?? statement,
        );
      }
    }

    console.log(
      `Created the schema from ${files.length} files: ${statements.length - skipped.length} statements applied.`,
    );
    if (skipped.length) {
      console.log(
        `Skipped ${skipped.length} index(es) whose unique constraint already covers them: ${skipped.join(', ')}`,
      );
    }
  } finally {
    await db.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
