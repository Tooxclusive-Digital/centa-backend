import { randomUUID } from 'crypto';
import { Test } from '@nestjs/testing';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { Pool } from 'pg';

import { AppModule } from 'src/app.module';
import { configureApp, createAdapter } from 'src/app.setup';
import { ResendProvider } from 'src/modules/notification/resend.provider';
import { PusherService } from 'src/modules/notification/services/pusher.service';
import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';

type Email = { to: string | string[]; subject?: string; html?: string };

const LIFECYCLE = new Set([
  'then',
  'onModuleInit',
  'onModuleDestroy',
  'onApplicationBootstrap',
  'beforeApplicationShutdown',
  'onApplicationShutdown',
]);

/** A service where every method quietly does nothing. */
const silent = () =>
  new Proxy(
    {},
    {
      get: (_target, prop) =>
        typeof prop === 'string' && LIFECYCLE.has(prop)
          ? undefined
          : () => Promise.resolve(undefined),
    },
  );

const LOCAL = ['127.0.0.1', 'localhost', 'postgres', 'redis'];

/** Fails the run if anything points beyond this machine or the CI services. */
function assertLocal() {
  const dbHost = new URL(process.env.DATABASE_URL ?? '').hostname;
  const redisHost = process.env.REDIS_HOST ?? '';
  if (!LOCAL.includes(dbHost) || !LOCAL.includes(redisHost)) {
    throw new Error(
      `Integration tests need a local database and Redis (got ${dbHost}, ${redisHost}).`,
    );
  }
}

export type Harness = Awaited<ReturnType<typeof startApp>>;

/** The real app, in-process, with email, Pusher and push replaced. */
export async function startApp() {
  assertLocal();
  const emails: Email[] = [];
  const recordEmail = (message: Email) => {
    emails.push(message);
    return Promise.resolve({ data: { id: randomUUID() }, error: null });
  };

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(ResendProvider)
    .useValue({
      client: {
        emails: { send: recordEmail },
        batch: {
          send: (messages: Email[]) => {
            emails.push(...messages);
            return Promise.resolve({ data: [], error: null });
          },
        },
      },
    })
    .overrideProvider(PusherService)
    .useValue(silent())
    .overrideProvider(PushNotificationService)
    .useValue(silent())
    .compile();

  const app = moduleRef.createNestApplication<NestFastifyApplication>(
    createAdapter(),
    { logger: ['error'] },
  );
  await configureApp(app);
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  // Modules load config as they start; check nothing switched it.
  assertLocal();
  await app.listen(0, '127.0.0.1');
  const base = (await app.getUrl()).replace('[::1]', '127.0.0.1');

  const db = new Pool({ connectionString: process.env.DATABASE_URL });
  const sql = <T = Record<string, unknown>>(
    text: string,
    params: unknown[] = [],
  ) => db.query(text, params).then((r) => r.rows as T[]);

  async function api(
    method: string,
    path: string,
    {
      token,
      body,
      form,
      headers,
    }: {
      token?: string;
      body?: unknown;
      form?: FormData;
      headers?: Record<string, string>;
    } = {},
  ) {
    const res = await fetch(`${base}${path}`, {
      method,
      headers: {
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
        ...headers,
      },
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
    const text = await res.text();
    let json: any = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }
    // Most routes wrap their result as { status, data }.
    const data =
      json && typeof json === 'object' && 'data' in json ? json.data : json;
    return { status: res.status, json, data };
  }

  /** A file download: status, content type and the bytes. */
  async function download(path: string, token: string) {
    const res = await fetch(`${base}${path}`, {
      headers: { authorization: `Bearer ${token}` },
    });
    return {
      status: res.status,
      contentType: res.headers.get('content-type') ?? '',
      disposition: res.headers.get('content-disposition') ?? '',
      body: Buffer.from(await res.arrayBuffer()),
    };
  }

  /** Waits for the background job that gives a new company's roles their permissions. */
  async function waitForPermissions(companyId: string) {
    for (let i = 0; i < 60; i++) {
      const [row] = await sql<{ n: number }>(
        `select count(*)::int n from company_role_permissions rp
         join company_roles r on r.id = rp.company_role_id
         where r.company_id = $1 and r.name = 'hr_manager'`,
        [companyId],
      );
      if (row.n > 0) return;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    throw new Error('Role permissions were never seeded');
  }

  const unique = () => randomUUID().slice(0, 8);

  async function registerCompany(
    role: 'hr_manager' | 'super_admin',
    /** Which ad or link brought them, as the sign-up page sends it. */
    arrival?: Record<string, unknown>,
  ) {
    const id = unique();
    const email = `${role}-${id}@example.test`;
    const password = 'Password123!';
    const res = await api('POST', '/api/auth/register', {
      body: {
        firstName: 'Test',
        lastName: role === 'hr_manager' ? 'Hr' : 'Director',
        email,
        password,
        passwordConfirmation: password,
        companyName: `Company ${id}`,
        country: 'nigeria',
        role,
        terms: true,
        domain: `company-${id}`,
        arrival,
      },
    });
    if (res.status !== 201) {
      throw new Error(
        `register failed: ${res.status} ${JSON.stringify(res.json)}`,
      );
    }
    const [user] = await sql<{ company_id: string; id: string }>(
      'select id, company_id from users where email = $1',
      [email],
    );
    await waitForPermissions(user.company_id);
    return { email, password, companyId: user.company_id, userId: user.id };
  }

  /** Signs in, skipping the emailed code that a first sign-in asks for. */
  async function signIn(email: string, password: string) {
    await sql('update users set last_login = now() where email = $1', [email]);
    const res = await api('POST', '/api/auth/login', {
      body: { email, password },
    });
    return {
      status: res.status,
      token: res.json?.backendTokens?.accessToken as string | undefined,
      user: res.json?.user as Record<string, any> | undefined,
      json: res.json,
    };
  }

  /**
   * Emails sent to an address, waiting a moment for queued ones. Pass a
   * subject to wait for that email: other queued emails (such as the
   * invitation sent on import) can arrive first, in any order.
   */
  async function emailsTo(address: string, subject?: RegExp) {
    for (let i = 0; i < 40; i++) {
      const found = emails.filter(
        (e) =>
          [e.to]
            .flat()
            .some((to) => String(to).toLowerCase() === address.toLowerCase()) &&
          (!subject || subject.test(String(e.subject ?? ''))),
      );
      if (found.length) return found;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    return [];
  }

  async function stop() {
    await app.close();
    await db.end();
  }

  /** One of the running app's services, to check its results directly. */
  const get = <T>(token: new (...args: never[]) => T): T =>
    app.get(token, { strict: false });

  return {
    api,
    download,
    sql,
    registerCompany,
    signIn,
    emailsTo,
    unique,
    get,
    stop,
  };
}
