# Integration tests

These start the real app in-process and call it over HTTP, against a throwaway
Postgres and Redis. CI runs them on every pull request and before each deploy.

They cover the flows that have broken in production:

- signing up as an HR manager or a director, signing in, and loading the portal home;
- importing employees from a CSV and opening every one;
- inviting someone from Settings, setting their password, and changing roles.

## Running them locally

You need a local Postgres and Redis. **The tests write, so they refuse any
database or Redis that isn't on this machine**, and they never read `.env`.

```bash
# 1. A throwaway database (any local Postgres works)
createdb hr_test

export TEST_DATABASE_URL=postgres://localhost:5432/hr_test
export TEST_REDIS_HOST=127.0.0.1 TEST_REDIS_PORT=6379

# 2. Create the tables (add `-- --reset` to wipe and rebuild)
npm run test:integration:db

# 3. Run
npm run test:integration
```

Step 2 builds the schema from the `*.schema.ts` files and stops on any error.
Don't use `drizzle-kit push` for this: it stops at the first error, still
exits 0, and leaves most indexes out.

Email, Pusher and push notifications are replaced with stand-ins; sent emails
are kept in memory so a test can read the link out of one (`h.emailsTo`).

## Adding a test

Put it in `test/integration/*.int-spec.ts` and use the harness:

```ts
const h = await startApp();
const company = await h.registerCompany('hr_manager');
const { token } = await h.signIn(company.email, company.password);
const res = await h.api('GET', '/api/employees/employee-active', { token });
```

Each test registers its own company, so tests don't share data and the
database never needs resetting.

Unit tests live beside the code as `*.spec.ts` and run with `npm test`. They
never read `.env` either (`test/unit-env.ts`), so a test that needs a setting
must set it itself.
