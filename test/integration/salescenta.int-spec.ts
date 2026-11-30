import * as bcrypt from 'bcryptjs';
import { randomBytes, randomUUID } from 'crypto';

import { EmployeesService } from 'src/modules/core/employees/employees.service';
import { ProviderError } from 'src/modules/integrations/providers/provider-error';
import {
  SalesCentaClient,
  type SalesCentaUser,
} from 'src/modules/integrations/providers/salescenta/salescenta.client';
import { SalesCentaService } from 'src/modules/integrations/salescenta/salescenta.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * CentaHR's side of the SalesCenta connection (workspace/docs/unification,
 * Phase 2), with SalesCenta's API replaced at the edge by a small fake:
 * connecting, matching people, access at hire and after a bulk upload,
 * learning per company, promotions, and every way of leaving.
 *
 * In the demo company Yemi (the SalesCenta owner) manages Ada, who manages
 * the two Sales Executives, Emeka and Halima. Chidi manages Sani (a driver)
 * and Musa at the Apapa warehouse.
 */
const ENV = {
  INTEGRATIONS_ENCRYPTION_KEY: randomBytes(32).toString('base64'),
  INTEGRATIONS_STATE_SECRET: 'salescenta-state-secret',
  SALESCENTA_CLIENT_ID: 'centahr',
  SALESCENTA_CLIENT_SECRET: 'salescenta-secret',
  SALESCENTA_REDIRECT_URI:
    'http://api.test/api/integrations/salescenta/callback',
  SALESCENTA_API_URL: 'http://salescenta-api.test',
  SALESCENTA_APP_URL: 'http://admin.salescenta.test/',
  INTEGRATIONS_COMING_SOON: 'none',
};

const IKEJA = randomUUID();
const APAPA = randomUUID();
const CSV_HEADER =
  'Employee Number,First Name,Last Name,Email,Department,Job Role,Location,Pay Group,Employment Status,Effective Date,Gross Salary,Confirmed,Role,Manager Email,Is Head of Department';

describe('SalesCenta connection', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  let hrToken: string;
  let hrUserId: string;
  const saved: Record<string, string | undefined> = {};
  const ids: Record<string, string> = {};
  const emailOf = (name: string) => `${name}@${run}.example.com`;
  const day = (offset: number) =>
    new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

  // ------------------------------------------------- SalesCenta, faked

  const sc = {
    company: { id: randomUUID(), name: 'Acme Sales' },
    stores: [
      { id: IKEJA, name: 'Ikeja Store', isDefault: true },
      { id: APAPA, name: 'Apapa Store', isDefault: false },
    ],
    roles: ['owner', 'manager', 'sales_lead', 'sales', 'staff'].map((name) => ({
      name,
      displayName: name,
      isSystem: true,
    })),
    users: [] as SalesCentaUser[],
  };
  const scUser = (
    name: string,
    over: Partial<SalesCentaUser> = {},
  ): SalesCentaUser => {
    const [first, last] = name.split('.');
    const cap = (w: string) => w[0].toUpperCase() + w.slice(1);
    return {
      userId: randomUUID(),
      email: emailOf(name),
      firstName: cap(first),
      lastName: cap(last),
      isActive: true,
      isOwner: false,
      role: { name: 'sales', displayName: 'sales' },
      storeIds: [IKEJA],
      roleSetByHandAt: null,
      externalId: null,
      ...over,
    };
  };
  const scId = (name: string) =>
    sc.users.find((u) => u.email === emailOf(name))!.userId;

  const proto = SalesCentaClient.prototype;
  const exchange = jest.spyOn(proto, 'exchangeCode');
  const staff = jest.spyOn(proto, 'staff');
  const stores = jest.spyOn(proto, 'stores');
  const roles = jest.spyOn(proto, 'roles');
  const openWork = jest.spyOn(proto, 'openWork');
  const createStaff = jest.spyOn(proto, 'createStaff');
  const updateStaff = jest.spyOn(proto, 'updateStaff');
  const links = jest.spyOn(proto, 'links');
  const offboard = jest.spyOn(proto, 'offboard');
  const disconnect = jest.spyOn(proto, 'disconnect');
  // Notices go through the bell and push, which the harness silences.
  type Notice = [string, string[], { title: string; body: string }];
  const tell = jest.spyOn(
    SalesCentaService.prototype as unknown as {
      tell: (...args: Notice) => Promise<void>;
    },
    'tell',
  );

  // ------------------------------------------------------------ helpers

  async function until<T>(
    read: () => Promise<T> | T,
    ms = 10_000,
  ): Promise<NonNullable<T>> {
    const end = Date.now() + ms;
    for (;;) {
      const value = await read();
      if (value) return value as NonNullable<T>;
      if (Date.now() > end) throw new Error('Timed out waiting');
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  type OutboxRow = {
    id: string;
    status: string;
    attempts: number;
    payload: Record<string, any>;
    result: Record<string, any> | null;
    last_error: string | null;
  };
  const outbox = (kind: string, employeeId?: string) =>
    h.sql<OutboxRow>(
      `select id, status, attempts, payload, result, last_error
         from integration_outbox
        where company_id = $1 and kind = $2 ${employeeId ? 'and employee_id = $3' : ''}
        order by created_at desc`,
      employeeId ? [companyId, kind, employeeId] : [companyId, kind],
    );
  const settled = (kind: string, employeeId?: string) =>
    until(async () =>
      (await outbox(kind, employeeId)).find((r) => r.status !== 'pending'),
    );
  const link = async (name: string) => {
    const [row] = await h.sql<{
      salescenta_user_id: string;
      role_name: string | null;
      store_ids: string[];
      source: string;
      ended_at: Date | null;
    }>(
      'select salescenta_user_id, role_name, store_ids, source, ended_at from salescenta_links where employee_id = $1',
      [ids[name]],
    );
    return row ?? null;
  };
  const jobRole = async (title: string) => {
    const [row] = await h.sql<{ id: string }>(
      'select id from job_roles where company_id = $1 and title = $2',
      [companyId, title],
    );
    return row.id;
  };
  const upload = async (rows: string[]) => {
    const form = new FormData();
    form.append(
      'file',
      new Blob([[CSV_HEADER, ...rows].join('\n')], { type: 'text/csv' }),
      'more.csv',
    );
    const res = await h.api('POST', '/api/employees/bulk', {
      token: hrToken,
      form,
    });
    expect(res.status).toBe(201);
    return res.data;
  };
  const employeesService = () => h.get(EmployeesService);

  let offboardingConfig: {
    types: { id: string; name: string }[];
    reasons: { id: string }[];
    checklist: { id: string }[];
  };
  const beginOffboarding = (name: string, terminationDate: string) =>
    h.api('POST', '/api/offboarding/begin', {
      token: hrToken,
      body: {
        employeeId: ids[name],
        terminationType: offboardingConfig.types.find(
          (t) => t.name === 'Fired',
        )!.id,
        terminationReason: offboardingConfig.reasons[0].id,
        terminationDate,
        checklistItemIds: offboardingConfig.checklist.map((c) => c.id),
      },
    });

  beforeAll(async () => {
    for (const [key, value] of Object.entries(ENV)) {
      saved[key] = process.env[key];
      process.env[key] = value;
    }

    exchange.mockImplementation(async (_app, code) => ({
      connectionKey: `sck_${code}`,
      company: sc.company,
    }));
    staff.mockImplementation(async () => sc.users.map((u) => ({ ...u })));
    stores.mockImplementation(async () => sc.stores);
    roles.mockImplementation(async () => sc.roles);
    openWork.mockResolvedValue({ openDeals: 3, openFollowUps: 2 });
    createStaff.mockImplementation(async (_app, _key, _idem, body) => {
      const existing = sc.users.find((u) => u.email === body.email);
      if (existing && !existing.isActive) {
        existing.isActive = true;
        existing.role = { name: body.role, displayName: body.role };
        existing.storeIds = body.storeIds;
        return { userId: existing.userId, status: 'reactivated' };
      }
      if (existing)
        return { userId: existing.userId, status: 'linked_existing' };
      const user: SalesCentaUser = {
        userId: randomUUID(),
        email: body.email,
        firstName: body.firstName,
        lastName: body.lastName,
        isActive: true,
        isOwner: false,
        role: { name: body.role, displayName: body.role },
        storeIds: body.storeIds,
        roleSetByHandAt: null,
        externalId: body.externalId,
      };
      sc.users.push(user);
      return { userId: user.userId, status: 'invited' };
    });
    updateStaff.mockImplementation(async (_app, _key, _idem, userId, body) => {
      const user = sc.users.find((u) => u.userId === userId)!;
      if (body.role) user.role = { name: body.role, displayName: body.role };
      if (body.storeIds) user.storeIds = body.storeIds;
      return {};
    });
    links.mockResolvedValue({});
    offboard.mockImplementation(async (_app, _key, _idem, userId, body) => {
      const user = sc.users.find((u) => u.userId === userId)!;
      user.isActive = false;
      user.storeIds = [];
      const to = sc.users.find((u) => u.userId === body.handoverToUserId);
      return {
        openDeals: 2,
        openFollowUps: 1,
        handedTo: to
          ? { userId: to.userId, name: `${to.firstName} ${to.lastName}` }
          : { userId: 'owner', name: 'Yemi Afolabi' },
      };
    });
    disconnect.mockResolvedValue(undefined);

    h = await startApp();
    run = h.unique();
    const hr = await h.registerCompany('hr_manager');
    companyId = hr.companyId;
    hrUserId = hr.userId;
    await addReferenceData(h, companyId);
    hrToken = (await h.signIn(hr.email, hr.password)).token!;
    await importDemoEmployees(h, hrToken, run);
    await h.api('POST', '/api/offboarding-config/seed', { token: hrToken });
    offboardingConfig = (
      await h.api('GET', '/api/offboarding-config', { token: hrToken })
    ).data;

    const rows = await h.sql<{ id: string; email: string }>(
      'select id, email from employees where company_id = $1',
      [companyId],
    );
    for (const row of rows) ids[row.email.split('@')[0]] = row.id;

    sc.users.push(
      scUser('yemi.afolabi', {
        isOwner: true,
        role: { name: 'owner', displayName: 'Owner' },
      }),
      scUser('ada.obi', { role: { name: 'sales_lead', displayName: 'Lead' } }),
      scUser('emeka.udo'),
      // The same person, under a longer surname.
      { ...scUser('halima.sule'), lastName: 'Suleiman' },
      // Switched off in SalesCenta already.
      scUser('bola.ade', { isActive: false }),
      // Only in SalesCenta.
      { ...scUser('walk.in'), email: `walk-in@${run}.example.com` },
    );
  });

  afterAll(async () => {
    await h?.stop();
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    jest.restoreAllMocks();
  });

  // ------------------------------------------------------------ connecting

  it('is offered on the integrations page, not yet connected', async () => {
    const res = await h.api('GET', '/api/integrations', { token: hrToken });
    expect(res.status).toBe(200);
    expect(res.data.available.salescenta).toBe(true);
    expect(res.data.salescenta).toBeNull();
  });

  it('is for HR, not employees', async () => {
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 10),
      emailOf('sani.yusuf'),
    ]);
    const sani = (await h.signIn(emailOf('sani.yusuf'), 'Password123!')).token!;
    for (const path of ['', '/matches', '/learned', '/connect', '/options']) {
      const res = await h.api('GET', `/api/integrations/salescenta${path}`, {
        token: sani,
      });
      expect(res.status).toBe(403);
    }
  });

  it("asks before anything else once it's set up", async () => {
    const res = await h.api('GET', '/api/integrations/salescenta/matches', {
      token: hrToken,
    });
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.json)).toContain('Connect SalesCenta first');
  });

  it('connects through SalesCenta with signed state and keeps the key encrypted', async () => {
    const start = await h.api(
      'GET',
      `/api/integrations/salescenta/connect?returnTo=${encodeURIComponent('http://evil.test/steal')}`,
      { token: hrToken },
    );
    expect(start.status).toBe(200);
    const url = new URL(start.data.url);
    expect(`${url.origin}${url.pathname}`).toBe(
      'http://admin.salescenta.test/connect/centahr',
    );
    expect(url.searchParams.get('client_id')).toBe('centahr');
    expect(url.searchParams.get('redirect_uri')).toBe(
      ENV.SALESCENTA_REDIRECT_URI,
    );
    const state = url.searchParams.get('state')!;

    const forged = await h.api(
      'GET',
      `/api/integrations/salescenta/callback?code=x&state=${encodeURIComponent(`${state.split('.')[0]}.forged`)}`,
    );
    expect(forged.status).toBe(400);

    const callback = await h.api(
      'GET',
      `/api/integrations/salescenta/callback?code=abc&state=${encodeURIComponent(state)}`,
    );
    expect(callback.status).toBe(200);
    expect(String(callback.json)).toContain('Acme Sales');
    // Not sent anywhere but CentaHR's own sites.
    expect(String(callback.json)).not.toContain('evil.test');

    const [row] = await h.sql<{
      access_token_enc: string;
      account_label: string;
      user_id: string | null;
      status: string;
    }>(
      `select access_token_enc, account_label, user_id, status
         from integration_connections where company_id = $1 and provider = 'salescenta'`,
      [companyId],
    );
    expect(row).toMatchObject({
      account_label: 'Acme Sales',
      user_id: null,
      status: 'active',
    });
    expect(row.access_token_enc).not.toContain('sck_abc');

    const page = await h.api('GET', '/api/integrations', { token: hrToken });
    expect(page.data.salescenta).toMatchObject({
      provider: 'salescenta',
      accountLabel: 'Acme Sales',
      status: 'active',
    });
  });

  // -------------------------------------------------------------- matching

  it('matches people: one tap for the sure ones, the odd ones one by one', async () => {
    const res = await h.api('GET', '/api/integrations/salescenta/matches', {
      token: hrToken,
    });
    expect(res.status).toBe(200);
    const names = (list: { name: string }[]) => list.map((p) => p.name).sort();
    expect(names(res.data.confident)).toEqual(['Ada Obi', 'Emeka Udo']);
    expect(
      res.data.odd.map((p: { name: string; reason: string }) => [
        p.name,
        p.reason,
      ]),
    ).toEqual(
      expect.arrayContaining([
        ['Halima Sule', 'name_differs'],
        ['Bola Ade', 'inactive_in_salescenta'],
      ]),
    );
    expect(res.data.odd).toHaveLength(2);
    const whoElse = res.data.whoElse.map((p: { name: string }) => p.name);
    // The owner already has everything; people only in SalesCenta aren't here.
    expect(whoElse).not.toContain('Yemi Afolabi');
    expect(whoElse).toContain('Sani Yusuf');
    expect(whoElse).not.toContain('Ada Obi');
    expect(whoElse).not.toContain('Bola Ade');
    expect(res.data.stores).toHaveLength(2);
  });

  it('links what HR confirms and tells SalesCenta who is who', async () => {
    const pairs = ['ada.obi', 'emeka.udo', 'halima.sule'].map((name) => ({
      employeeId: ids[name],
      userId: scId(name),
    }));
    const res = await h.api('POST', '/api/integrations/salescenta/matches', {
      token: hrToken,
      body: {
        links: [
          ...pairs,
          // The owner is never linked, whatever is sent.
          { employeeId: ids['yemi.afolabi'], userId: scId('yemi.afolabi') },
        ],
      },
    });
    expect(res.status).toBe(200);
    expect(res.data).toEqual({ linked: 3, switchedOff: 0 });

    const row = await settled('links');
    expect(row.status).toBe('sent');
    const [, , idempotencyKey, sent] = links.mock.calls.at(-1)!;
    expect(idempotencyKey).toBe(row.id);
    expect(sent).toEqual(
      expect.arrayContaining(
        pairs.map((p) => ({ userId: p.userId, externalId: p.employeeId })),
      ),
    );
    expect(await link('ada.obi')).toMatchObject({
      role_name: 'sales_lead',
      store_ids: [IKEJA],
      source: 'matched',
    });
    expect(await link('yemi.afolabi')).toBeNull();

    const again = await h.api('GET', '/api/integrations/salescenta/matches', {
      token: hrToken,
    });
    expect(again.data.alreadyLinked).toBe(3);
    expect(again.data.confident).toEqual([]);
  });

  // ----------------------------------------------- access, in the moment

  it('suggests access for a new hire from colleagues in the same job', async () => {
    const created = await upload([
      `DEMO-017,Tola,Ade,tola.ade@${run}.example.com,Sales,Sales Executive,Ikeja Office,Monthly Staff,active,2026-11-01,350000,Yes,Employee,ada.obi@${run}.example.com,No`,
    ]);
    // What the step after an upload asks about (the upload's only reply
    // naming who was added: it never sends their invite tokens).
    expect(created.createdEmployeeIds).toHaveLength(1);
    ids['tola.ade'] = created.createdEmployeeIds[0];

    // The hire form and upload check first whether to ask at all.
    const options = await h.api('GET', '/api/integrations/salescenta/options', {
      token: hrToken,
    });
    expect(options.status).toBe(200);
    expect(options.data.connected).toBe(true);
    expect(options.data.stores.map((s: { name: string }) => s.name)).toContain(
      'Ikeja Store',
    );

    const res = await h.api(
      'POST',
      '/api/integrations/salescenta/suggestions',
      {
        token: hrToken,
        body: {
          employeeIds: [ids['tola.ade'], ids['sani.yusuf'], ids['emeka.udo']],
        },
      },
    );
    expect(res.status).toBe(200);
    const by = (id: string) =>
      res.data.people.find((p: { employeeId: string }) => p.employeeId === id);
    expect(by(ids['tola.ade'])).toMatchObject({
      status: 'new',
      suggestion: {
        preTick: true,
        strength: 'strong',
        roleName: 'sales',
        storeIds: [IKEJA],
        reason: 'Like 2 others in Sales Executive',
      },
    });
    // A driver: nothing to go on, so nothing is ticked.
    expect(by(ids['sani.yusuf']).suggestion).toMatchObject({
      preTick: false,
      strength: 'none',
    });
    expect(by(ids['emeka.udo']).status).toBe('linked');
  });

  it('gives the ticked access, and learns from the unticked', async () => {
    const bad = await h.api('POST', '/api/integrations/salescenta/access', {
      token: hrToken,
      body: {
        grants: [
          { employeeId: ids['tola.ade'], roleName: 'owner', storeIds: [] },
        ],
      },
    });
    expect(bad.status).toBe(400);

    const res = await h.api('POST', '/api/integrations/salescenta/access', {
      token: hrToken,
      body: {
        grants: [
          { employeeId: ids['tola.ade'], roleName: 'sales', storeIds: [IKEJA] },
        ],
        declined: [ids['sani.yusuf']],
      },
    });
    expect(res.status).toBe(200);
    expect(res.data).toEqual({ queued: 1, declined: 1 });

    const row = await settled('staff.create', ids['tola.ade']);
    expect(row.status).toBe('sent');
    expect(createStaff).toHaveBeenLastCalledWith(
      expect.anything(),
      'sck_abc',
      row.id,
      {
        externalId: ids['tola.ade'],
        email: `tola.ade@${run}.example.com`,
        firstName: 'Tola',
        lastName: 'Ade',
        role: 'sales',
        storeIds: [IKEJA],
      },
    );
    expect(await link('tola.ade')).toMatchObject({
      salescenta_user_id: scId('tola.ade'),
      role_name: 'sales',
      source: 'granted',
    });
    const [choice] = await h.sql<{ role_name: string | null }>(
      'select role_name from salescenta_choices where employee_id = $1',
      [ids['sani.yusuf']],
    );
    expect(choice.role_name).toBeNull();
  });

  it('shows what it has learned, and lets HR correct it', async () => {
    const learned = await h.api('GET', '/api/integrations/salescenta/learned', {
      token: hrToken,
    });
    expect(learned.status).toBe(200);
    const line = (title: string) =>
      learned.data.find(
        (l: { jobRoleTitle: string }) => l.jobRoleTitle === title,
      );
    expect(line('Sales Executive')).toMatchObject({
      roleName: 'sales',
      people: 3,
      setByYou: false,
    });
    expect(line('Driver')).toMatchObject({ roleName: null, people: 1 });

    const supervisor = await jobRole('Sales Supervisor');
    const set = await h.api(
      'PUT',
      `/api/integrations/salescenta/learned/${supervisor}`,
      { token: hrToken, body: { roleName: 'sales_lead' } },
    );
    expect(set.status).toBe(200);
    expect(
      set.data.find((l: { jobRoleId: string }) => l.jobRoleId === supervisor),
    ).toMatchObject({ roleName: 'sales_lead', setByYou: true });
  });

  it('asks once when a promotion means different access', async () => {
    await employeesService().update(
      ids['emeka.udo'],
      companyId,
      { jobRoleId: await jobRole('Sales Supervisor') } as any,
      hrUserId,
      '127.0.0.1',
    );
    const prompts = await h.api('GET', '/api/integrations/salescenta/prompts', {
      token: hrToken,
    });
    expect(prompts.status).toBe(200);
    expect(prompts.data).toHaveLength(1);
    expect(prompts.data[0]).toMatchObject({
      employeeId: ids['emeka.udo'],
      kind: 'role',
      suggestedRole: 'sales_lead',
      reason:
        'Emeka Udo is now Sales Supervisor. Make them sales_lead in SalesCenta too?',
    });

    const yes = await h.api(
      'POST',
      `/api/integrations/salescenta/prompts/${prompts.data[0].id}`,
      { token: hrToken, body: { accept: true } },
    );
    expect(yes.status).toBe(200);
    const row = await settled('staff.update', ids['emeka.udo']);
    expect(row.status).toBe('sent');
    expect(updateStaff).toHaveBeenLastCalledWith(
      expect.anything(),
      'sck_abc',
      row.id,
      scId('emeka.udo'),
      { role: 'sales_lead' },
    );
    expect((await link('emeka.udo'))!.role_name).toBe('sales_lead');
    const after = await h.api('GET', '/api/integrations/salescenta/prompts', {
      token: hrToken,
    });
    expect(after.data).toEqual([]);
  });

  // --------------------------------------------------------------- leaving

  it('warns the manager when offboarding starts', async () => {
    tell.mockClear();
    const res = await beginOffboarding('ada.obi', day(10));
    expect(res.status).toBe(201);
    const call = await until(() =>
      tell.mock.calls.find((c) => c[2].title === 'Deals coming your way'),
    );
    expect(call[1]).toEqual([ids['yemi.afolabi']]);
    expect(call[2].body).toContain(
      "Ada Obi's 3 open deals and 2 follow-ups in SalesCenta move to you after",
    );
    expect(openWork).toHaveBeenCalledWith(
      expect.anything(),
      'sck_abc',
      scId('ada.obi'),
    );
    // Nothing has changed in SalesCenta yet.
    expect(await outbox('staff.offboard', ids['ada.obi'])).toEqual([]);
  });

  it('switches off a leaver and hands their deals to their line manager', async () => {
    tell.mockClear();
    const res = await beginOffboarding('halima.sule', day(-1));
    expect(res.status).toBe(201);

    const row = await settled('staff.offboard', ids['halima.sule']);
    expect(row.status).toBe('sent');
    expect(offboard).toHaveBeenLastCalledWith(
      expect.anything(),
      'sck_abc',
      row.id,
      scId('halima.sule'),
      expect.objectContaining({
        handoverToUserId: scId('ada.obi'),
        reason: 'left',
      }),
    );
    expect((await link('halima.sule'))!.ended_at).not.toBeNull();
    const notice = await until(() =>
      tell.mock.calls.find((c) => /access ended/.test(c[2].title)),
    );
    expect(notice[1]).toContain(ids['ada.obi']);
    expect(notice[2].body).toBe(
      'Halima Sule left. Their 2 open deals and 1 follow-up now belong to Ada Obi.',
    );
  });

  it('does the same when HR marks someone as left on their profile', async () => {
    await employeesService().update(
      ids['tola.ade'],
      companyId,
      { employmentStatus: 'resigned' } as any,
      hrUserId,
      '127.0.0.1',
    );
    const row = await settled('staff.offboard', ids['tola.ade']);
    expect(row.status).toBe('sent');
    expect(offboard).toHaveBeenLastCalledWith(
      expect.anything(),
      'sck_abc',
      row.id,
      scId('tola.ade'),
      expect.objectContaining({ handoverToUserId: scId('ada.obi') }),
    );
  });

  it('switches a rehired person back on, rather than making a new user', async () => {
    const before = scId('tola.ade');
    await employeesService().update(
      ids['tola.ade'],
      companyId,
      { employmentStatus: 'active' } as any,
      hrUserId,
      '127.0.0.1',
    );
    const res = await h.api('POST', '/api/integrations/salescenta/access', {
      token: hrToken,
      body: {
        grants: [
          {
            employeeId: ids['tola.ade'],
            roleName: 'sales_lead',
            storeIds: [APAPA],
          },
        ],
      },
    });
    expect(res.data).toEqual({ queued: 1, declined: 0 });
    const [row] = await until(async () => {
      const rows = await outbox('staff.create', ids['tola.ade']);
      return rows.length === 2 && rows[0].status !== 'pending' && rows;
    });
    expect(row).toMatchObject({
      status: 'sent',
      result: { status: 'reactivated' },
    });
    expect(scId('tola.ade')).toBe(before);
    expect(await link('tola.ade')).toMatchObject({
      salescenta_user_id: before,
      role_name: 'sales_lead',
      store_ids: [APAPA],
      ended_at: null,
    });
  });

  it('asks, rather than switching off, when a bulk upload marks someone as left', async () => {
    const calls = offboard.mock.calls.length;
    await upload([
      `DEMO-015,Emeka,Udo,emeka.udo@${run}.example.com,Sales,Sales Executive,Ikeja Office,Monthly Staff,resigned,2025-01-13,350000,Yes,Employee,ada.obi@${run}.example.com,No`,
    ]);
    const prompts = await h.api('GET', '/api/integrations/salescenta/prompts', {
      token: hrToken,
    });
    const leave = prompts.data.find(
      (p: { kind: string }) => p.kind === 'leave',
    );
    expect(leave).toMatchObject({
      employeeId: ids['emeka.udo'],
      reason:
        'Emeka Udo was imported as left but can still use SalesCenta. Switch off their access?',
    });
    expect(await outbox('staff.offboard', ids['emeka.udo'])).toEqual([]);
    expect(offboard.mock.calls.length).toBe(calls);

    await h.api('POST', `/api/integrations/salescenta/prompts/${leave.id}`, {
      token: hrToken,
      body: { accept: true },
    });
    const row = await settled('staff.offboard', ids['emeka.udo']);
    expect(row.status).toBe('sent');
    expect((await link('emeka.udo'))!.ended_at).not.toBeNull();
  });

  it('switches off someone whose record is deleted, with the handover worked out first', async () => {
    await h.api('POST', '/api/integrations/salescenta/access', {
      token: hrToken,
      body: {
        grants: [
          {
            employeeId: ids['musa.danjuma'],
            roleName: 'staff',
            storeIds: [APAPA],
          },
        ],
      },
    });
    await settled('staff.create', ids['musa.danjuma']);
    const musaUserId = scId('musa.danjuma');

    await employeesService().remove(ids['musa.danjuma'], companyId);
    const row = await until(async () => {
      const [r] = await h.sql<OutboxRow>(
        `select id, status, payload from integration_outbox
          where company_id = $1 and kind = 'staff.offboard'
            and payload->>'userId' = $2 and status <> 'pending'`,
        [companyId, musaUserId],
      );
      return r;
    });
    expect(row.status).toBe('sent');
    // Chidi, their manager, isn't on SalesCenta: the owner takes over.
    expect(row.payload).toMatchObject({
      handoverToUserId: null,
      name: 'Musa Danjuma',
    });
    expect(sc.users.find((u) => u.userId === musaUserId)!.isActive).toBe(false);
  });

  it('stops trying when SalesCenta says no for good', async () => {
    await h.api('POST', '/api/integrations/salescenta/access', {
      token: hrToken,
      body: {
        grants: [
          {
            employeeId: ids['kemi.adeyemi'],
            roleName: 'staff',
            storeIds: [IKEJA],
          },
        ],
      },
    });
    await settled('staff.create', ids['kemi.adeyemi']);
    offboard.mockRejectedValueOnce(
      new ProviderError(
        'SalesCenta offboard: protected',
        403,
        'owner_protected',
      ),
    );
    const calls = offboard.mock.calls.length;
    await employeesService().update(
      ids['kemi.adeyemi'],
      companyId,
      { employmentStatus: 'terminated' } as any,
      hrUserId,
      '127.0.0.1',
    );
    const row = await settled('staff.offboard', ids['kemi.adeyemi']);
    expect(row).toMatchObject({
      status: 'failed',
      result: { code: 'owner_protected' },
    });
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(offboard.mock.calls.length).toBe(calls + 1);

    const status = await h.api('GET', '/api/integrations/salescenta', {
      token: hrToken,
    });
    expect(status.data.failedChanges[0]).toMatchObject({
      kind: 'staff.offboard',
      name: 'Kemi Adeyemi',
    });
  });

  /** A change sent straight to delivery, outside the queue. */
  const deliverNow = async (
    kind: string,
    payload: Record<string, unknown>,
    employeeId: string | null = null,
  ) => {
    const [row] = await h.sql<{ id: string }>(
      `insert into integration_outbox (company_id, provider, kind, employee_id, payload)
       values ($1, 'salescenta', $2, $3, $4) returning id`,
      [companyId, kind, employeeId, JSON.stringify(payload)],
    );
    await h.get(SalesCentaService).deliver(row.id);
    const [after] = await h.sql<OutboxRow>(
      'select id, status, attempts, payload, result, last_error from integration_outbox where id = $1',
      [row.id],
    );
    return after;
  };

  it('gives up on a role or store SalesCenta says is wrong, and keeps the link', async () => {
    expect((await link('ada.obi'))!.ended_at).toBeNull();
    updateStaff.mockRejectedValueOnce(
      new ProviderError(
        'SalesCenta change staff: no such store',
        422,
        'invalid_value',
      ),
    );
    const row = await deliverNow(
      'staff.update',
      { userId: scId('ada.obi'), changes: { storeIds: [randomUUID()] } },
      ids['ada.obi'],
    );
    expect(row).toMatchObject({
      status: 'failed',
      attempts: 1,
      result: { code: 'invalid_value' },
    });
    expect((await link('ada.obi'))!.ended_at).toBeNull();
  });

  it('marks links as failed when SalesCenta answers 404, without unlinking anyone', async () => {
    expect((await link('ada.obi'))!.ended_at).toBeNull();
    links.mockRejectedValueOnce(
      new ProviderError('SalesCenta links: not found', 404, 'not_found'),
    );
    const row = await deliverNow('links', {
      links: [{ userId: scId('ada.obi'), externalId: ids['ada.obi'] }],
    });
    expect(row).toMatchObject({
      status: 'failed',
      attempts: 1,
      result: { code: 'not_found' },
    });
    expect((await link('ada.obi'))!.ended_at).toBeNull();
  });

  it('says so when SalesCenta had no one to hand the work to', async () => {
    tell.mockClear();
    offboard.mockResolvedValueOnce({
      openDeals: 1,
      openFollowUps: 0,
      handedTo: null,
    });
    const row = await deliverNow('staff.offboard', {
      userId: randomUUID(),
      handoverToUserId: null,
      managerEmployeeId: null,
      name: 'Bola Ade',
    });
    expect(row.status).toBe('sent');
    const [, , notice] = tell.mock.calls.find((c) =>
      /access ended/.test(c[2].title),
    )!;
    expect(notice.body).toBe(
      'Bola Ade left. Their 1 open deal is still assigned to them in SalesCenta: there was no one to hand it to.',
    );
  });

  // ---------------------------------------------------------- every night

  it('each night, asks about leavers it was never told about and unlinks removed users', async () => {
    const service = h.get(SalesCentaService);
    // Kemi was refused for good: not tried again.
    const calls = offboard.mock.calls.length;
    // Left some other way (no offboarding, no profile edit).
    await h.sql(
      `update employees set employment_status = 'terminated' where id = $1`,
      [ids['ada.obi']],
    );
    expect(await service.reconcile(companyId)).toEqual({
      switchedOff: 0,
      unlinked: 0,
      asked: 1,
      storesAdded: 0,
    });
    expect(offboard.mock.calls.length).toBe(calls);
    const [prompt] = await h.sql<{ kind: string }>(
      `select kind from salescenta_prompts where employee_id = $1 and status = 'open'`,
      [ids['ada.obi']],
    );
    expect(prompt.kind).toBe('leave');
    // Asked once, not every night.
    expect((await service.reconcile(companyId)).asked).toBe(0);

    sc.users = sc.users.filter((u) => u.email !== emailOf('ada.obi'));
    expect((await service.reconcile(companyId)).unlinked).toBe(1);
    expect((await link('ada.obi'))!.ended_at).not.toBeNull();
  });

  // ------------------------------------------------------ disconnecting

  it('gives every store, and each night adds stores SalesCenta gains', async () => {
    const service = h.get(SalesCentaService);
    const linkRow = async () => {
      const [row] = await h.sql<{ all_stores: boolean; store_ids: string[] }>(
        'select all_stores, store_ids from salescenta_links where employee_id = $1',
        [ids['ifeoma.nnaji']],
      );
      return row;
    };

    // The HR manager runs things everywhere, not at one store.
    const res = await h.api('POST', '/api/integrations/salescenta/access', {
      token: hrToken,
      body: {
        grants: [
          {
            employeeId: ids['ifeoma.nnaji'],
            roleName: 'manager',
            storeIds: [],
            allStores: true,
          },
        ],
      },
    });
    expect(res.status).toBe(200);
    const created = await settled('staff.create', ids['ifeoma.nnaji']);
    expect(created.status).toBe('sent');
    expect(created.payload).toMatchObject({
      role: 'manager',
      storeIds: [IKEJA, APAPA],
      allStores: true,
    });
    expect(await linkRow()).toEqual({
      all_stores: true,
      store_ids: [IKEJA, APAPA],
    });

    // SalesCenta opens a store: that night she's given it too, once.
    const LEKKI = randomUUID();
    sc.stores.push({ id: LEKKI, name: 'Lekki Store', isDefault: false });
    try {
      expect((await service.reconcile(companyId)).storesAdded).toBe(1);
      const update = await settled('staff.update', ids['ifeoma.nnaji']);
      expect(update.status).toBe('sent');
      expect(update.payload.changes).toEqual({
        storeIds: [IKEJA, APAPA, LEKKI],
      });
      expect((await service.reconcile(companyId)).storesAdded).toBe(0);

      // An admin then narrows her stores by hand in SalesCenta: that stands.
      const user = sc.users.find((u) => u.email === emailOf('ifeoma.nnaji'))!;
      user.storeIds = [IKEJA];
      user.roleSetByHandAt = new Date(Date.now() + 60_000).toISOString();
      expect((await service.reconcile(companyId)).storesAdded).toBe(0);
      expect(await linkRow()).toEqual({
        all_stores: false,
        store_ids: [IKEJA],
      });
    } finally {
      sc.stores = sc.stores.filter((s) => s.id !== LEKKI);
    }
  });

  it('marks the connection when SalesCenta revokes the key', async () => {
    staff.mockRejectedValueOnce(
      new ProviderError(
        'SalesCenta staff: revoked',
        401,
        'connection_revoked',
        true,
      ),
    );
    const res = await h.api('GET', '/api/integrations/salescenta/matches', {
      token: hrToken,
    });
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.json)).toContain('needs reconnecting');
    const [row] = await h.sql<{ status: string }>(
      `select status from integration_connections where company_id = $1 and provider = 'salescenta'`,
      [companyId],
    );
    expect(row.status).toBe('needs_reconnect');
  });

  it('reconnects, then disconnects, telling SalesCenta to forget the key', async () => {
    const start = await h.api('GET', '/api/integrations/salescenta/connect', {
      token: hrToken,
    });
    const state = new URL(start.data.url).searchParams.get('state')!;
    const callback = await h.api(
      'GET',
      `/api/integrations/salescenta/callback?code=def&state=${encodeURIComponent(state)}`,
    );
    expect(callback.status).toBe(200);
    const status = await h.api('GET', '/api/integrations/salescenta', {
      token: hrToken,
    });
    expect(status.data.connection.status).toBe('active');

    const res = await h.api('DELETE', '/api/integrations/salescenta', {
      token: hrToken,
    });
    expect(res.status).toBe(200);
    expect(disconnect).toHaveBeenCalledWith(expect.anything(), 'sck_def');
    const page = await h.api('GET', '/api/integrations', { token: hrToken });
    expect(page.data.salescenta).toBeNull();
  });
});
