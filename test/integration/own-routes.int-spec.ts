import * as bcrypt from 'bcryptjs';
import { ConfigService } from '@nestjs/config';
import { ModulesContainer } from '@nestjs/core';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { NotificationMirrorService } from 'src/modules/notification/services/notification-mirror.service';
import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';
import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/**
 * No sign-in: signing in itself, the website, job applicants, signed links,
 * and other services calling back.
 */
const PUBLIC_ROUTES: Record<string, string[]> = {
  HealthController: ['check'],
  AuthController: [
    'Register',
    'AcceptInvite',
    'login',
    'employeeLogin',
    'Logout',
    'verifyEmail',
    'passwordReset',
    'resetPassword',
    'resetInvitationPassword',
    'verifyLogin',
    'resendCode',
  ],
  NotificationController: ['sendContactEmail'],
  JobsController: [
    'getApplicationForm',
    'findPublicJobs',
    'publicJob',
    'findCompanyJobs',
  ],
  OffersController: ['signOffer', 'verifyOffer'],
  ApplicationsController: ['submitApplication'],
  IntegrationsPublicController: [
    'googleCallback',
    'microsoftCallback',
    'slackCallback',
    'salescentaCallback',
    'googleWebhook',
    'microsoftWebhook',
    'feed',
  ],
  PublicSupportAccessController: ['review', 'decide', 'redeem'],
};

/** Signed in, and the person's own, checked in the route, or for everyone. */
const CHECKED_ROUTES: Record<string, string[]> = {
  CompanyController: ['getUpcomingBirthdays', 'getEmployeeSummary'],
  EmployeesController: [
    'getEmployeeSalary',
    'employeeFinanceDetails',
    'listDocuments',
    'documentLink',
    'getEmployeeFull',
    'getEmployeeCard',
  ],
  ProfileController: ['create', 'findOne'],
  DependentsController: ['create', 'findAll', 'findOne', 'update'],
  HistoryController: ['create', 'findAll', 'findOne', 'update'],
  CertificationsController: ['create', 'findAll', 'findOne', 'update'],
  FinanceController: ['create', 'findOne', 'verifyAccount'],
  CompensationController: ['findAll', 'findOne'],
  OrgChartController: ['getPeople', 'getMyTeam', 'getMyTeamContext'],
  OnboardingController: [
    'createEmployeeOnboarding',
    'getEmployeeOnboardingDetail',
  ],
  AuthController: [
    'refreshToken',
    'rotateRefresh',
    'GetUser',
    'resendVerificationEmail',
    'UpdateProfile',
    'GetUserProfile',
  ],
  NotificationController: [
    'getEmployeeNotifications',
    'markAsRead',
    'registerDevice',
    'unregisterDevice',
    'getUnreadCount',
    'getNotificationsForEmployee',
    'markRead',
  ],
  BonusesController: ['findEmployeeBonuses'],
  PayslipController: ['getEmployeePayslipSummary'],
  ChatController: [
    'directory',
    'reportPerson',
    'rules',
    'acceptRules',
    'blocks',
    'block',
    'unblock',
    'unread',
    'list',
    'startDirect',
    'createGroup',
    'get',
    'rename',
    'addMembers',
    'removeMember',
    'markRead',
    'mute',
    'messages',
    'send',
    'uploadAttachment',
    'attachment',
    'edit',
    'remove',
    'report',
    'authorize',
  ],
  LearningController: [
    'mine',
    'open',
    'start',
    'myCourse',
    'myCertificate',
    'myLesson',
    'answer',
    'finish',
  ],
  IntegrationsController: [
    'me',
    'preferences',
    'calendarConnect',
    'disconnectCalendar',
    'availability',
    'resetFeed',
  ],
  AssessmentsController: [
    'create',
    'start',
    'submit',
    'getDashboard',
    'getCounts',
    'getById',
    'getGrading',
    'rateTask',
    'rateTeamResult',
  ],
  AccountSupportAccessController: ['history', 'active', 'revoke'],
};

/*
 * Notifications and the Home summary are the person's own. Module setup, asset
 * records and Centa's marketing email are for the people who run them.
 */
describe('routes for one person, or for whoever runs something', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  let otherCompanyId: string;
  let outsider: string;
  let outsiderUserId: string;
  const ids: Record<string, string> = {};
  const userIds: Record<string, string> = {};
  const tokens: Record<string, string> = {};

  const emailOf = (name: string) => `${name}@${run}.example.com`;

  const signInAs = async (name: string, role: string) => {
    await h.sql(
      `update users set password = $1, company_role_id =
         (select id from company_roles where company_id = $2 and name = $3)
       where email = $4`,
      [await bcrypt.hash('Password123!', 6), companyId, role, emailOf(name)],
    );
    return (await h.signIn(emailOf(name), 'Password123!')).token!;
  };

  const status = async (
    who: string,
    method: string,
    path: string,
    body?: unknown,
  ) =>
    (await h.api(method, `/api/${path}`, { token: tokens[who], body })).status;

  const statuses = async (
    people: string[],
    method: string,
    path: string,
    body?: unknown,
  ) => {
    const got: number[] = [];
    for (const who of people) got.push(await status(who, method, path, body));
    return [method, path, ...got];
  };

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const a = await h.registerCompany('hr_manager');
    const b = await h.registerCompany('hr_manager');
    companyId = a.companyId;
    otherCompanyId = b.companyId;
    outsiderUserId = b.userId;
    await addReferenceData(h, companyId);
    tokens.hr = (await h.signIn(a.email, a.password)).token!;
    await importDemoEmployees(h, tokens.hr, run);
    const people = await h.sql<{ id: string; user_id: string; email: string }>(
      'select id, user_id, email from employees where company_id = $1 order by email',
      [companyId],
    );
    for (const row of people) {
      const name = row.email.split('@')[0];
      ids[name] = row.id;
      userIds[name] = row.user_id;
    }
    const spare = Object.keys(ids).filter(
      (name) => !['tunde.bakare', 'sani.yusuf'].includes(name),
    );
    tokens.employee = await signInAs('sani.yusuf', 'employee');
    tokens.manager = await signInAs('tunde.bakare', 'manager');
    tokens.payroll = await signInAs(spare[0], 'payroll_specialist');
    const [row] = await h.sql<{ id: string }>(
      `insert into employees
         (company_id, user_id, first_name, last_name, email, employee_number, employment_start_date)
       values ($1, $2, 'Not', 'Ours', $3, $4, '2026-01-05') returning id`,
      [otherCompanyId, b.userId, emailOf('outsider'), `O-${run}`],
    );
    outsider = row.id;
    tokens.otherHr = (await h.signIn(b.email, b.password)).token!;
  });
  afterAll(() => h?.stop());

  it('gives people their own notifications only', async () => {
    const mine = ids['sani.yusuf'];
    const people = ['employee', 'manager', 'hr', 'otherHr'];
    const phone = { expoPushToken: 'ExponentPushToken[abc]', platform: 'ios' };
    for (const [method, path, body] of [
      ['GET', `expo-notifications/${mine}`],
      ['GET', `expo-notifications/unread-count/${mine}`],
      ['GET', `employee-notifications/${mine}`],
      ['POST', `push-devices/${mine}`, phone],
    ] as [string, string, unknown?][]) {
      const ok = method === 'POST' ? 201 : 200;
      expect(await statuses(people, method, path, body)).toEqual([
        method,
        path,
        ok,
        403,
        403,
        403,
      ]);
    }

    // Writing to someone is HR's, in their own company.
    const note = { title: 'Hello', body: 'There', type: 'message' };
    const send = `send-notifications/${mine}`;
    expect(await statuses(people, 'POST', send, note)).toEqual([
      'POST',
      send,
      403,
      403,
      201,
      404,
    ]);

    // The dashboard's bell.
    expect(await statuses(people, 'GET', 'my-notifications')).toEqual([
      'GET',
      'my-notifications',
      403,
      200,
      200,
      200,
    ]);
    expect(await status('employee', 'PUT', `mark-as-read/${mine}`)).toBe(200);
  });

  it('changes only your own notifications and phones', async () => {
    // The app's own copies are stubbed in tests, so these are the real ones.
    const database = (h.get as (token: unknown) => db)(DRIZZLE);
    const push = new PushNotificationService(
      database,
      {} as NotificationMirrorService,
    );
    const config = { get: () => 'test' } as unknown as ConfigService;
    const pusher = new PusherService(config, database);
    const mine = ids['sani.yusuf'];
    const me = userIds['sani.yusuf'];

    const [note] = await h.sql<{ id: string }>(
      `insert into expo_notifications (employee_id, title, type)
       values ($1, 'Hello', 'message') returning id`,
      [mine],
    );
    const unread = async () => (await push.getUnreadCount(mine)).count;
    await push.markRead(note.id, outsiderUserId);
    expect(await unread()).toBe(1);
    await push.markRead(note.id, me);
    expect(await unread()).toBe(0);

    const token = `ExponentPushToken[${run}]`;
    await push.saveToken(mine, token, companyId);
    const phones = () =>
      h.sql('select 1 from expo_push_devices where expo_push_token = $1', [
        token,
      ]);
    await push.deleteToken(token, outsiderUserId);
    expect(await phones()).toHaveLength(1);
    await push.deleteToken(token, me);
    expect(await phones()).toHaveLength(0);

    const [bell] = await h.sql<{ id: string }>(
      `insert into notification (company_id, message, type, url)
       values ($1, 'A request', 'expense', '/') returning id`,
      [companyId],
    );
    const listed = async () =>
      (await pusher.getUserNotifications(companyId)).map((row) => row.id);
    await pusher.markAsRead(bell.id, otherCompanyId);
    expect(await listed()).toContain(bell.id);
    // It's the company's, so not one person's to clear.
    await pusher.markAsRead(bell.id, companyId, me);
    expect(await listed()).toContain(bell.id);
    await pusher.markAsRead(bell.id, companyId);
    expect(await listed()).not.toContain(bell.id);

    const [personal] = await h.sql<{ id: string }>(
      `insert into notification (company_id, employee_id, message, type, url)
       values ($1, $2, 'Yours', 'team', '/') returning id`,
      [companyId, mine],
    );
    const own = async () =>
      (await pusher.getEmployeeNotifications(companyId, mine)).map(
        (row) => row.id,
      );
    await pusher.markAsRead(personal.id, companyId, userIds['tunde.bakare']);
    expect(await own()).toContain(personal.id);
    await pusher.markAsRead(personal.id, companyId, me);
    expect(await own()).not.toContain(personal.id);
  });

  it('gives people their own Home summary, and HR anyone’s', async () => {
    const mine = `company/employee-summary/${ids['sani.yusuf']}`;
    expect(
      await statuses(['employee', 'manager', 'otherHr', 'hr'], 'GET', mine),
    ).toEqual(['GET', mine, 200, 403, 404, 200]);
    const theirs = `company/employee-summary/${outsider}`;
    expect(await statuses(['employee', 'hr'], 'GET', theirs)).toEqual([
      'GET',
      theirs,
      404,
      404,
    ]);
  });

  it('keeps feedback settings with HR, for their own company', async () => {
    const people = ['employee', 'manager', 'payroll'];
    const rule = { group: 'employee', type: 'peer', enabled: false };
    for (const [method, path, body] of [
      ['PATCH', 'feedback/settings', { allowAnonymous: true }],
      ['PATCH', 'feedback/settings/rules', rule],
      ['POST', 'feedback-questions/seed'],
    ] as [string, string, unknown?][]) {
      expect(await statuses(people, method, path, body)).toEqual([
        method,
        path,
        403,
        403,
        403,
      ]);
    }
    // One switch at a time, and the company can't be changed with it.
    const saved = await status('hr', 'PATCH', 'feedback/settings', {
      enableManagerFeedback: false,
      companyId: otherCompanyId,
    });
    expect(saved).toBe(200);
    const managers = async (company: string) =>
      h.sql(
        `select enable_manager_feedback as managers, enable_employee_feedback as staff
           from performance_feedback_settings where company_id = $1`,
        [company],
      );
    expect(await managers(companyId)).toEqual([
      { managers: false, staff: true },
    ]);
    expect(await managers(otherCompanyId)).toEqual([
      { managers: true, staff: true },
    ]);
    expect(await status('hr', 'PATCH', 'feedback/settings/rules', rule)).toBe(
      200,
    );
    // Everyone giving feedback still reads them.
    expect(await status('employee', 'GET', 'feedback/settings')).toBe(200);
    // Setting every company up from one request is gone.
    expect(await status('hr', 'POST', 'feedback/settings/seed')).toBe(404);
    expect(
      await status('hr', 'POST', 'performance-seed/competency-levels'),
    ).toBe(404);
  });

  it('keeps setup checklists, assets and the list of users with the people who use them', async () => {
    const setup = [
      'staff',
      'payroll',
      'performance',
      'hiring',
      'attendance',
      'leave',
    ];
    for (const name of setup) {
      const path = `checklist/${name}-progress`;
      expect(
        await statuses(['employee', 'manager', 'payroll', 'hr'], 'GET', path),
      ).toEqual(['GET', path, 403, 403, 200, 200]);
    }
    expect(
      await statuses(['employee', 'manager', 'hr'], 'PATCH', 'checklist/done', {
        key: 'holidays',
      }),
    ).toEqual(['PATCH', 'checklist/done', 403, 403, 200]);

    const laptop = {
      name: 'Laptop',
      category: 'Laptop',
      serialNumber: `SN-${run}`,
      purchasePrice: 500000,
      purchaseDate: '2026-01-05',
    };
    expect(
      await statuses(['employee', 'manager'], 'POST', 'assets', laptop),
    ).toEqual(['POST', 'assets', 403, 403]);
    // HR gets past the permission; the details are checked after it.
    expect(await status('hr', 'POST', 'assets', {})).not.toBe(403);

    expect(
      await statuses(
        ['employee', 'payroll', 'manager', 'hr'],
        'GET',
        'auth/company-users',
      ),
    ).toEqual(['GET', 'auth/company-users', 403, 403, 200, 200]);
  });

  it('sends the newsletter for platform admins only', async () => {
    const to = `reader-${run}@example.test`;
    const body = { recipients: [{ email: to, name: 'Ada' }] };
    const post = (token?: string) =>
      h.api('POST', '/api/email-newsletter', { token, body });
    expect((await post()).status).toBe(401);
    expect((await post(tokens.hr)).status).toBe(401);

    const email = `newsletter-${run}@centahr.test`;
    await h.sql(
      `insert into platform_admins (email, password, first_name, last_name)
       values ($1, $2, 'Ada', 'Platform')`,
      [email, await bcrypt.hash('Platform123!', 6)],
    );
    const signedIn = await h.api('POST', '/api/platform/auth/login', {
      body: { email, password: 'Platform123!' },
    });
    expect((await post(signedIn.json.accessToken as string)).status).toBe(202);
    expect(await h.emailsTo(to)).toHaveLength(1);
  });

  /*
   * A route with no permission key has to be checked another way: it's the
   * person's own, it looks at who they are, or everyone may see it. Adding one
   * here says someone has thought about that.
   */
  it('knows every route that names no permission', () => {
    const open: Record<string, string[]> = {};
    const signedIn: Record<string, string[]> = {};
    const container = (h.get as (token: unknown) => ModulesContainer)(
      ModulesContainer,
    );
    const guardsOn = (target: object) =>
      ((Reflect.getMetadata('__guards__', target) ?? []) as object[]).length;
    const names = (target: object) =>
      Reflect.hasMetadata('permissions', target) ||
      Reflect.hasMetadata('anyPermissions', target);
    for (const module of container.values()) {
      for (const { metatype } of module.controllers.values()) {
        if (!metatype) continue;
        const routes = metatype.prototype as Record<string, object>;
        for (const name of Object.getOwnPropertyNames(routes)) {
          const route = routes[name];
          if (name === 'constructor' || !Reflect.hasMetadata('path', route)) {
            continue;
          }
          if (names(metatype) || names(route)) continue;
          // Centa's own admin side has its own sign-in.
          if (metatype.name.startsWith('Platform')) continue;
          const list = guardsOn(metatype) + guardsOn(route) ? signedIn : open;
          (list[metatype.name] ??= []).push(name);
        }
      }
    }
    expect(open).toEqual(PUBLIC_ROUTES);
    expect(signedIn).toEqual(CHECKED_ROUTES);
  });
});
