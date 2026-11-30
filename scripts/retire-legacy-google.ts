/**
 * Run once against each database BEFORE applying migration 0040, which
 * drops google_accounts.
 *
 * The old Google integration kept one company-wide Gmail + Calendar grant
 * per company. Its tokens were sent to the browser and written into the
 * audit log, so they should be treated as exposed. This script:
 *   1. revokes every stored token with Google, so the grant is gone;
 *   2. removes the tokens from past audit-log entries.
 * People then connect their own calendars in their profile instead.
 *
 *   DATABASE_URL=... npx ts-node --transpile-only scripts/retire-legacy-google.ts
 *   add --dry-run to only count what would change.
 */
import 'dotenv/config';
import { Client } from 'pg';

const dryRun = process.argv.includes('--dry-run');

async function revoke(token: string) {
  const response = await fetch('https://oauth2.googleapis.com/revoke', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ token }),
  });
  // 400 invalid_token: already revoked or expired, which is the goal.
  return response.ok || response.status === 400;
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  const db = new Client({ connectionString: url });
  await db.connect();
  try {
    const exists = await db.query(
      `SELECT to_regclass('public.google_accounts') IS NOT NULL AS present`,
    );
    if (exists.rows[0]?.present) {
      const accounts = await db.query<{
        id: string;
        google_email: string;
        access_token: string | null;
        refresh_token: string | null;
      }>(
        'SELECT id, google_email, access_token, refresh_token FROM google_accounts',
      );
      console.log(`google_accounts: ${accounts.rowCount} to revoke`);
      for (const account of accounts.rows) {
        if (dryRun) continue;
        let ok = true;
        for (const token of [account.refresh_token, account.access_token]) {
          if (token) ok = (await revoke(token)) && ok;
        }
        console.log(
          `  ${account.google_email}: ${ok ? 'revoked' : 'check by hand'}`,
        );
      }
    } else {
      console.log('google_accounts: already gone');
    }

    const logs = await db.query(
      `SELECT count(*)::int AS n FROM audit_logs
        WHERE entity = 'google_integration'
          AND (changes ? 'accessToken' OR changes ? 'refreshToken')`,
    );
    console.log(`audit_logs with tokens: ${logs.rows[0].n}`);
    if (!dryRun) {
      const scrubbed = await db.query(
        `UPDATE audit_logs
            SET changes = changes - 'accessToken' - 'refreshToken'
          WHERE entity = 'google_integration'
            AND (changes ? 'accessToken' OR changes ? 'refreshToken')`,
      );
      console.log(`audit_logs scrubbed: ${scrubbed.rowCount}`);
    }
  } finally {
    await db.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
