import * as bcrypt from 'bcryptjs';

import { startApp, type Harness } from './harness';

/*
 * Support access: CentaHR support asks a company's HR manager (or super
 * admin) for access with a reason; they approve from an email; support
 * starts a session through a one-time code and works as them, with every
 * change audited; the company can end it, and the session stops at once.
 */
describe('support access', () => {
  let h: Harness;
  let company: Awaited<ReturnType<Harness['registerCompany']>>;
  let companyName: string;
  let ownerToken: string;
  let supportToken: string;
  let otherSupportToken: string;
  let grantId: string;
  let sessionToken: string;
  const supportEmail = `support-${Date.now()}@centahr.test`;

  async function platformAdmin(email: string, firstName: string) {
    await h.sql(
      `insert into platform_admins (email, password, first_name, last_name)
       values ($1, $2, $3, 'Support')`,
      [email, await bcrypt.hash('Platform123!', 10), firstName],
    );
    const res = await h.api('POST', '/api/platform/auth/login', {
      body: { email, password: 'Platform123!' },
    });
    expect(res.status).toBe(200);
    return res.json.accessToken as string;
  }

  const platform = (
    method: string,
    path: string,
    token: string,
    body?: unknown,
  ) => h.api(method, `/api/platform/support-access${path}`, { token, body });

  /** The review link's token, from the email to the person asked. */
  async function consentToken(subjectPart: string) {
    const emails = await h.emailsTo(company.email);
    const email = emails.filter((e) => e.subject?.includes(subjectPart)).pop();
    const match = email?.html?.match(/support-access\?token=([a-f0-9]{64})/);
    expect(match).toBeTruthy();
    return match![1];
  }

  /** Approve or decline, as the buttons on the review page post it. */
  const decide = (token: string, decision: string) =>
    h.api('POST', `/api/support-access?token=${token}&decision=${decision}`, {
      headers: { 'content-type': 'text/plain' },
    });

  beforeAll(async () => {
    h = await startApp();
    // An HR manager: who support usually asks.
    company = await h.registerCompany('hr_manager');
    ownerToken = (await h.signIn(company.email, company.password)).token!;
    [{ name: companyName }] = await h.sql<{ name: string }>(
      'select name from companies where id = $1',
      [company.companyId],
    );
    supportToken = await platformAdmin(supportEmail, 'Ada');
    otherSupportToken = await platformAdmin(`other-${supportEmail}`, 'Bayo');
  });
  afterAll(() => h?.stop());

  it("finds the company's HR manager and asks them, with a reason", async () => {
    const found = await platform(
      'GET',
      `/search?q=${encodeURIComponent(company.email)}`,
      supportToken,
    );
    expect(found.data).toEqual([
      expect.objectContaining({
        accountUserId: company.userId,
        companyName,
        role: 'hr_manager',
      }),
    ]);

    const vague = await platform('POST', '/request', supportToken, {
      accountUserId: company.userId,
      reason: 'help',
    });
    expect(vague.status).toBe(400);

    const asked = await platform('POST', '/request', supportToken, {
      accountUserId: company.userId,
      reason: 'Fix the October payroll run that failed to approve.',
    });
    expect(asked.status).toBe(201);
    expect(asked.data.status).toBe('pending');
    grantId = asked.data.id;

    // A company's own sign-in can't use support's routes.
    const tenant = await platform('GET', '/mine', ownerToken);
    expect(tenant.status).toBe(401);
  });

  it('grants nothing until they approve, and opening the link decides nothing', async () => {
    const early = await platform('POST', `/${grantId}/handoff`, supportToken);
    expect(early.status).toBe(403);
    expect(early.json.error.message).toMatch(/hasn't approved/);

    const token = await consentToken('CentaHR support is asking');
    const page = await h.api('GET', `/api/support-access?token=${token}`);
    expect(page.status).toBe(200);
    expect(String(page.json)).toContain(
      'Can CentaHR support work in your account?',
    );
    expect(String(page.json)).toContain('Fix the October payroll run');
    expect(
      (await platform('POST', `/${grantId}/handoff`, supportToken)).status,
    ).toBe(403);

    const approved = await decide(token, 'approve');
    expect(String(approved.json)).toContain('Access approved');
    const again = await decide(token, 'approve');
    expect(String(again.json)).toContain('already been answered');

    const told = await h.emailsTo(supportEmail);
    expect(told.map((e) => e.subject)).toContain(
      `${companyName} approved support access`,
    );
  });

  it('starts a session only for whoever asked, through a code used once', async () => {
    const colleague = await platform(
      'POST',
      `/${grantId}/handoff`,
      otherSupportToken,
    );
    expect(colleague.status).toBe(403);

    const handoff = await platform('POST', `/${grantId}/handoff`, supportToken);
    expect(handoff.status).toBe(201);
    const code = handoff.data.code as string;

    const redeemed = await h.api('POST', '/api/support-access/redeem', {
      body: { code },
    });
    expect(redeemed.status).toBe(200);
    const session = redeemed.json;
    expect(session.user.email).toBe(company.email);
    expect(session.backendTokens.refreshToken).toBeNull();
    expect(session.backendTokens.expiresIn).toBe(1800);
    expect(session.permissions.length).toBeGreaterThan(10);
    expect(session.support).toMatchObject({
      companyName,
      operatorName: 'Ada Support',
    });
    sessionToken = session.backendTokens.accessToken;

    const reused = await h.api('POST', '/api/support-access/redeem', {
      body: { code },
    });
    expect(reused.status).toBe(403);
  });

  it('works as the HR manager, and records every change against the operator', async () => {
    const made = await h.api('POST', '/api/department', {
      token: sessionToken,
      body: { name: 'Support-made team' },
    });
    expect(made.status).toBeLessThan(300);

    await new Promise((resolve) => setTimeout(resolve, 300));
    const [tenantLog] = await h.sql<{ details: string }>(
      `select details from audit_logs
        where user_id = $1 and action = 'support_change' order by timestamp desc limit 1`,
      [company.userId],
    );
    expect(tenantLog?.details).toBe(
      `CentaHR support (${supportEmail}): POST /api/department`,
    );
    const [platformLog] = await h.sql<{ admin_email: string }>(
      `select admin_email from platform_audit_logs
        where entity_id = $1 and action = 'support_change' limit 1`,
      [grantId],
    );
    expect(platformLog?.admin_email).toBe(supportEmail);
  });

  it("shows the company's admins a banner they can end it from, not support", async () => {
    const forOwner = await h.api('GET', '/api/account/support-access/active', {
      token: ownerToken,
    });
    expect(forOwner.data).toMatchObject({
      id: grantId,
      reason: 'Fix the October payroll run that failed to approve.',
      operatorName: 'Ada Support',
    });
    // An approval lasts 3 days.
    const days =
      (new Date(forOwner.data.sessionExpiresAt).getTime() - Date.now()) /
      86_400_000;
    expect(days).toBeGreaterThan(2.9);
    expect(days).toBeLessThanOrEqual(3);
    const forSupport = await h.api(
      'GET',
      '/api/account/support-access/active',
      { token: sessionToken },
    );
    expect(forSupport.data).toBeNull();

    const supportEnds = await h.api(
      'POST',
      `/api/account/support-access/${grantId}/revoke`,
      {
        token: sessionToken,
      },
    );
    expect(supportEnds.status).toBe(403);

    const ended = await h.api(
      'POST',
      `/api/account/support-access/${grantId}/revoke`,
      {
        token: ownerToken,
      },
    );
    expect(ended.status).toBe(201);

    // The session stops on its next request, as a 403 the dashboard won't retry.
    const after = await h.api('GET', '/api/account/support-access', {
      token: sessionToken,
    });
    expect(after.status).toBe(403);
    expect(after.json.error.code).toBe('SUPPORT_SESSION_ENDED');
    expect(
      (await platform('POST', `/${grantId}/handoff`, supportToken)).status,
    ).toBe(403);
  });

  it('can ask a super admin instead, but nobody else', async () => {
    const owner = await h.registerCompany('super_admin');
    const asked = await platform('POST', '/request', supportToken, {
      accountUserId: owner.userId,
      reason: 'Set up the first payroll run with them.',
    });
    expect(asked.status).toBe(201);

    // Make them an employee: no longer someone who can let support in.
    await h.sql(
      `update users set company_role_id = (
         select id from company_roles where company_id = $1 and name = 'employee'
       ) where id = $2`,
      [owner.companyId, owner.userId],
    );
    const refused = await platform('POST', '/request', supportToken, {
      accountUserId: owner.userId,
      reason: 'Set up the first payroll run with them.',
    });
    expect(refused.status).toBe(403);
    expect(refused.json.error.message).toMatch(/HR manager or super admin/);
  });

  it('lets them decline, and tells support', async () => {
    const asked = await platform('POST', '/request', supportToken, {
      accountUserId: company.userId,
      reason: 'Check the leave balances imported last week.',
    });
    expect(asked.status).toBe(201);
    const token = await consentToken('CentaHR support is asking');
    // The newest email is this request's; an older token would say it was answered.
    const declined = await decide(token, 'deny');
    expect(String(declined.json)).toContain('Request declined');

    const mine = await platform('GET', '/mine', supportToken);
    expect(
      (mine.data as { id: string; status: string }[]).find(
        (g) => g.id === asked.data.id,
      )?.status,
    ).toBe('denied');
    const history = await h.api('GET', '/api/account/support-access', {
      token: ownerToken,
    });
    expect(
      (history.data as { status: string }[]).map((g) => g.status).sort(),
    ).toEqual(['denied', 'revoked']);
  });
});
