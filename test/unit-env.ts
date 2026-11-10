/**
 * Runs before each unit test file. Unit tests never read `.env` and never
 * connect to anything, so they behave the same on a laptop and in CI.
 */
process.env.NODE_ENV = 'test';
// `import 'dotenv/config'` (crypto.util) reads this path instead of `.env`.
process.env.DOTENV_CONFIG_PATH = '/dev/null';
// crypto.util refuses to load without a key; any 64 hex characters will do.
process.env.FINANCE_ENCRYPTION_KEY = '0'.repeat(64);
