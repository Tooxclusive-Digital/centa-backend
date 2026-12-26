import { JwtService } from '@nestjs/jwt';

import { startApp, type Harness } from './harness';

/*
 * Every token the app signs opens one thing: a session token opens the app,
 * an emailed link opens what it was sent for. Codes and links only ever
 * travel by email.
 */
describe('what each token opens', () => {
  let h: Harness;
  let hr: { email: string; password: string; companyId: string };
  let userId: string;

  const sign = (payload: object, expiresIn: '1h' | '7d' = '1h') =>
    new JwtService({ secret: process.env.JWT_SECRET }).sign(payload, {
      expiresIn,
    });
  const claims = (token: string) =>
    new JwtService().decode<Record<string, unknown>>(token);
  const opens = async (token: string) =>
    (await h.api('GET', '/api/auth/user', { token })).status;

  /** Signs in as someone away long enough to be asked for a code. */
  const askForCode = async () => {
    await h.sql(
      "update users set last_login = now() - interval '4 days' where id = $1",
      [userId],
    );
    const res = await h.api('POST', '/api/auth/login', {
      body: { email: hr.email, password: hr.password },
    });
    expect(res.json).toMatchObject({ requiresVerification: true });
    expect(res.json.backendTokens).toBeUndefined();
    const code = await savedCode();
    expect(JSON.stringify(res.json)).not.toContain(code);
    return { tempToken: res.json.tempToken as string, code };
  };
  const savedCode = async () =>
    (
      await h.sql<{ verification_code: string }>(
        'select verification_code from users where id = $1',
        [userId],
      )
    )[0].verification_code;
  const enter = (tempToken: string, code: string) =>
    h.api('POST', '/api/auth/verify-code', { body: { tempToken, code } });
  const wrong = (code: string) => (code === '111111' ? '222222' : '111111');

  beforeAll(async () => {
    h = await startApp();
    const company = await h.registerCompany('hr_manager');
    hr = company;
    userId = company.userId;
  });
  afterAll(() => h?.stop());

  it('opens the app with a session token', async () => {
    const { token } = await h.signIn(hr.email, hr.password);
    expect(await opens(token!)).toBe(200);
  });

  it('opens nothing else with the token for a sign-in code', async () => {
    const { tempToken, code } = await askForCode();
    expect(await opens(tempToken)).toBe(401);

    expect((await enter(tempToken, wrong(code))).status).toBe(400);
    const done = await enter(tempToken, code);
    expect(done.status).toBe(200);
    expect(await opens(done.data.backendTokens.accessToken)).toBe(200);
    // Once only.
    expect((await enter(tempToken, code)).status).toBe(400);
  });

  it('takes a code only with the token that asked for it', async () => {
    const { code } = await askForCode();
    const { token } = await h.signIn(hr.email, hr.password);
    expect((await enter(token!, code)).status).toBe(400);
    expect((await enter('not-a-token', code)).status).toBe(400);
    const resend = await h.api('POST', '/api/auth/resend-code', {
      body: { tempToken: token },
    });
    expect(resend.status).toBe(400);
  });

  it('sends a new code by email', async () => {
    const { tempToken } = await askForCode();
    const res = await h.api('POST', '/api/auth/resend-code', {
      body: { tempToken },
    });
    expect(res.status).toBe(200);
    const code = await savedCode();
    expect(code).toMatch(/^\d{6}$/);
    expect(JSON.stringify(res.json)).not.toContain(code);
    expect((await enter(tempToken, code)).status).toBe(200);
  });

  it('stops taking codes after too many wrong ones', async () => {
    const { tempToken, code } = await askForCode();
    for (let i = 0; i < 10; i++) {
      expect((await enter(tempToken, wrong(code))).status).toBe(400);
    }
    expect((await enter(tempToken, code)).status).toBe(400);
    // A new code doesn't start the count again.
    await h.api('POST', '/api/auth/resend-code', { body: { tempToken } });
    expect((await enter(tempToken, await savedCode())).status).toBe(400);
  });

  it('emails a password link that sets the password and nothing else', async () => {
    const res = await h.api('POST', '/api/auth/password-reset', {
      body: { email: hr.email },
    });
    expect(res.status).toBe(201);
    expect(res.data).toBeTruthy();
    const [email] = await h.emailsTo(hr.email, /password/i);
    const token = /\/reset-password\/([\w.-]+)/.exec(email.html!)![1];
    expect(JSON.stringify(res.json)).not.toContain(token);
    expect(JSON.stringify(res.json)).not.toMatch(/eyJ/);
    expect(await opens(token)).toBe(401);
    // The link lasts as long as the email says.
    const { iat, exp } = claims(token) as { iat: number; exp: number };
    expect(exp - iat).toBe(24 * 60 * 60);

    const set = (password: string) =>
      h.api('POST', '/api/auth/reset-password', {
        body: { token, password, passwordConfirmation: password },
      });
    expect((await set('NewPass123!')).status).toBe(200);
    expect((await set('Another123!')).status).toBe(400);
    hr = { ...hr, password: 'NewPass123!' };
    expect((await h.signIn(hr.email, hr.password)).status).toBe(200);

    const nobody = await h.api('POST', '/api/auth/password-reset', {
      body: { email: `nobody-${h.unique()}@example.test` },
    });
    expect(nobody.status).toBe(400);
  });

  it('sends the email confirmation code by email', async () => {
    const { token } = await h.signIn(hr.email, hr.password);
    const res = await h.api('POST', '/api/auth/resend-verification-email', {
      token,
    });
    expect(res.status).toBe(201);
    const [{ token: code }] = await h.sql<{ token: string }>(
      'select token from "verificationToken" where user_id = $1',
      [userId],
    );
    expect(JSON.stringify(res.json)).not.toContain(code);
  });

  it('opens nothing with an invite, offer, reset or onboarding link', async () => {
    const { email, companyId } = hr;
    for (const payload of [
      { email },
      { sub: userId, email },
      { sub: userId, email, type: 'password_reset' },
      { sub: userId, email, purpose: 'password_reset' },
      { sub: userId, email, purpose: 'sign_in_code' },
      { email, company_id: companyId, companyRoleId: userId },
      { email, company_id: companyId, purpose: 'invite' },
      { offerId: userId, email },
      { offerId: userId, email, purpose: 'offer' },
      { employeeId: userId },
      // Named for support, with no grant behind it.
      { sub: userId, email, purpose: 'support' },
      { email, purpose: 'access' },
    ]) {
      expect([payload, await opens(sign(payload))]).toEqual([payload, 401]);
    }
  });

  it('keeps people signed in, whichever refresh token they hold', async () => {
    const { json } = await h.signIn(hr.email, hr.password);
    const refresh = (route: string, token: string) =>
      h.api('POST', `/api/auth/${route}`, {
        headers: { authorization: `Refresh ${token}` },
      });
    const older = new JwtService({
      secret: process.env.JWT_REFRESH_SECRET,
    }).sign({ email: hr.email }, { expiresIn: '1h' });
    for (const held of [json.backendTokens.refreshToken as string, older]) {
      for (const route of ['refresh', 'rotate-refresh']) {
        const res = await refresh(route, held);
        expect(res.status).toBe(201);
        expect(claims(res.json.accessToken).sub).toBe(userId);
        expect(await opens(res.json.accessToken)).toBe(200);
      }
    }
    const gone = new JwtService({
      secret: process.env.JWT_REFRESH_SECRET,
    }).sign({ email: 'nobody@example.test' }, { expiresIn: '1h' });
    expect((await refresh('refresh', gone)).status).toBe(401);
  });

  it('follows the account, not the email, when an address changes hands', async () => {
    const { token } = await h.signIn(hr.email, hr.password);
    const other = await h.registerCompany('hr_manager');
    const mine = hr.email;
    await h.sql('update users set email = $1 where id = $2', [
      `moved-${mine}`,
      userId,
    ]);
    await h.sql('update users set email = $1 where id = $2', [
      mine,
      other.userId,
    ]);
    const me = await h.api('GET', '/api/auth/user', { token });
    expect(me.json.id).toBe(userId);
    await h.sql('update users set email = $1 where id = $2', [
      other.email,
      other.userId,
    ]);
    await h.sql('update users set email = $1 where id = $2', [mine, userId]);
  });
});
