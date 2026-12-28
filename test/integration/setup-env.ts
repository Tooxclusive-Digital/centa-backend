/**
 * Runs before anything is imported. Every outside service gets a dummy key,
 * and the database must be a local one: these tests write.
 */
const databaseUrl =
  process.env.TEST_DATABASE_URL ?? 'postgres://test@127.0.0.1:55432/hr_test';
const host = new URL(databaseUrl).hostname;
if (!['127.0.0.1', 'localhost', 'postgres'].includes(host)) {
  throw new Error(
    `Integration tests only run against a local database, not ${host}.`,
  );
}

// A local .env may point at production. Nothing here may read it: the app
// skips it when NODE_ENV is test, and dotenv/config reads this path instead.
process.env.DOTENV_CONFIG_PATH = '/dev/null';
for (const key of [
  'EMAIL_TEST_REDIRECT',
  'REDIS_PASSWORD',
  'NOTIFY_EMAIL_TO',
  'LOGTAIL_SOURCE_TOKEN',
  'LOGTAIL_INGEST_HOST',
  'REDIS_TLS',
  'REDIS_DB',
  'REDIS_PREFIX',
  'EXPO_ACCESS_TOKEN',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_REDIRECT_URI',
  'PAYSTACK_BILLING_SECRET_KEY',
  'PAYSTACK_BILLING_BANK',
  'BILLING_VAT_PERCENT',
]) {
  delete process.env[key];
}

Object.assign(process.env, {
  NODE_ENV: 'test',
  DATABASE_URL: databaseUrl,
  PGSSL_DISABLE: '1',
  REDIS_HOST: process.env.TEST_REDIS_HOST ?? '127.0.0.1',
  REDIS_PORT: process.env.TEST_REDIS_PORT ?? '56379',
  JWT_SECRET: 'integration-jwt-secret',
  JWT_REFRESH_SECRET: 'integration-refresh-secret',
  PLATFORM_JWT_SECRET: 'integration-platform-secret',
  JWT_EXPIRATION: '3600',
  JWT_REFRESH_EXPIRATION: '86400',
  RESEND_API_KEY: 're_integration_dummy',
  CLIENT_URL: 'http://app.test',
  CLIENT_DASHBOARD_URL: 'http://app.test',
  EMPLOYEE_PORTAL_URL: 'http://portal.test',
  AWS_ACCESS_KEY_ID: 'dummy',
  AWS_SECRET_ACCESS_KEY: 'dummy',
  AWS_REGION: 'eu-west-1',
  AWS_BUCKET_NAME: 'dummy-bucket',
  PAYSTACK_SECRET_KEY: 'dummy',
  PUSHER_APP_ID: '1',
  PUSHER_KEY: 'dummy',
  PUSHER_SECRET: 'dummy',
  PUSHER_CLUSTER: 'eu',
  PUSHER_ENCRYPTED: 'true',
  OPENAI_API_KEY: 'dummy',
  CALENDARIFIC_API_KEY: 'dummy',
  GOOGLE_CLIENT_SECRET: 'dummy',
  FINANCE_ENCRYPTION_KEY: '0'.repeat(64),
  LOG_LEVEL: 'error',
  COOKIE_SECRET: 'integration-cookie-secret',
  CACHE_TTL: '600',
});
