-- Run `npm run integrations:retire-legacy-google` first: it revokes the old
-- company-wide Google tokens and removes them from the audit log.
DROP TABLE "google_accounts" CASCADE;