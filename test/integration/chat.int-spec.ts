import * as bcrypt from 'bcryptjs';

import { AwsService } from 'src/common/aws/aws.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Staff chat: direct and group conversations that only the people in them
 * can read, with messages reported to HR as a copy.
 *
 * From the demo company: Kemi and Bola in Finance, Sani in Logistics, Funke
 * the recruiter, Tunde (who leaves partway) and Musa, who has already left.
 * The company's owner is the HR manager, signed in as `hr`.
 */
describe('staff chat', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  let hr: { token: string; userId: string };
  const users: Record<string, string> = {};
  const tokens: Record<string, string> = {};
  const emailOf = (name: string) => `${name}@${run}.example.com`;

  async function signInAs(name: string) {
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 10),
      emailOf(name),
    ]);
    const session = await h.signIn(emailOf(name), 'Password123!');
    expect(session.status).toBe(200);
    return session.token!;
  }

  const as = (name: string) => ({
    get: (path: string) =>
      h.api('GET', `/api/chat${path}`, { token: tokens[name] }),
    post: (path: string, body: unknown = {}) =>
      h.api('POST', `/api/chat${path}`, { token: tokens[name], body }),
    patch: (path: string, body: unknown) =>
      h.api('PATCH', `/api/chat${path}`, { token: tokens[name], body }),
    del: (path: string) =>
      h.api('DELETE', `/api/chat${path}`, { token: tokens[name] }),
  });

  const unread = async (name: string) =>
    (await as(name).get('/unread')).data.total as number;

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const owner = await h.registerCompany('hr_manager');
    companyId = owner.companyId;
    await addReferenceData(h, owner.companyId);
    hr = {
      token: (await h.signIn(owner.email, owner.password)).token!,
      userId: owner.userId,
    };
    tokens.hr = hr.token;
    users.hr = owner.userId;
    await importDemoEmployees(h, hr.token, run);

    const people = [
      'kemi.adeyemi',
      'bola.ade',
      'sani.yusuf',
      'funke.ibe',
      'tunde.bakare',
      'musa.danjuma',
    ];
    for (const name of people) {
      const [row] = await h.sql<{ user_id: string }>(
        'select user_id from employees where email = $1',
        [emailOf(name)],
      );
      expect(row?.user_id).toBeTruthy();
      users[name] = row.user_id;
      tokens[name] = await signInAs(name);
    }
    // Everyone here has agreed to the rules; chat-safety covers those who haven't.
    for (const name of [...people, 'hr']) {
      const agreed = await as(name).post('/rules/accept', { version: 1 });
      expect(agreed.status).toBe(201);
    }
    await h.sql(
      `update employees set employment_status = 'active' where company_id = $1`,
      [companyId],
    );
    await h.sql(
      `update employees set employment_status = 'terminated' where email = $1`,
      [emailOf('musa.danjuma')],
    );
  });

  afterAll(() => h?.stop());

  let direct: string;

  it('lists who you can message: not yourself, and not leavers', async () => {
    const res = await as('kemi.adeyemi').get('/people');
    expect(res.status).toBe(200);
    const ids = (res.data as { userId: string }[]).map((p) => p.userId);
    expect(ids).toContain(users['bola.ade']);
    expect(ids).toContain(users.hr);
    expect(ids).not.toContain(users['kemi.adeyemi']);
    expect(ids).not.toContain(users['musa.danjuma']);

    const search = await as('kemi.adeyemi').get('/people?search=bola');
    expect(search.data.map((p: { userId: string }) => p.userId)).toEqual([
      users['bola.ade'],
    ]);
    const wildcard = await as('kemi.adeyemi').get('/people?search=%25');
    expect(wildcard.data).toEqual([]);
  });

  it('keeps leavers out of chat altogether', async () => {
    // Their sign-in already stops working; chat checks again regardless.
    expect((await as('musa.danjuma').get('/conversations')).status).toBe(401);
    const start = await as('kemi.adeyemi').post('/conversations/direct', {
      userId: users['musa.danjuma'],
    });
    expect(start.status).toBe(404);
  });

  it('has one direct chat per pair, shown to the other person once it has a message', async () => {
    const start = await as('kemi.adeyemi').post('/conversations/direct', {
      userId: users['bola.ade'],
    });
    expect(start.status).toBe(201);
    expect(start.data).toMatchObject({ kind: 'direct', unread: 0 });
    expect(start.data.other.userId).toBe(users['bola.ade']);
    direct = start.data.id;

    const again = await as('bola.ade').post('/conversations/direct', {
      userId: users['kemi.adeyemi'],
    });
    expect(again.data.id).toBe(direct);

    const kemiList = await as('kemi.adeyemi').get('/conversations');
    expect(kemiList.data.map((c: { id: string }) => c.id)).toContain(direct);
    const bolaList = await as('bola.ade').get('/conversations');
    expect(bolaList.data.map((c: { id: string }) => c.id)).not.toContain(
      direct,
    );

    const self = await as('kemi.adeyemi').post('/conversations/direct', {
      userId: users['kemi.adeyemi'],
    });
    expect(self.status).toBe(400);
  });

  it('sends once per client id, counts unread, and clears it on read', async () => {
    const sent = await as('kemi.adeyemi').post(
      `/conversations/${direct}/messages`,
      { body: '  Hello Bola  ', clientId: 'c-1' },
    );
    expect(sent.status).toBe(201);
    expect(sent.data.body).toBe('Hello Bola');

    const retry = await as('kemi.adeyemi').post(
      `/conversations/${direct}/messages`,
      { body: 'Hello Bola', clientId: 'c-1' },
    );
    expect(retry.data.id).toBe(sent.data.id);
    const [{ n }] = await h.sql<{ n: number }>(
      'select count(*)::int as n from chat_messages where conversation_id = $1',
      [direct],
    );
    expect(n).toBe(1);

    const blank = await as('kemi.adeyemi').post(
      `/conversations/${direct}/messages`,
      { body: '   ' },
    );
    expect(blank.status).toBe(400);

    expect(await unread('bola.ade')).toBe(1);
    expect(await unread('kemi.adeyemi')).toBe(0);
    expect((await as('bola.ade').get('/unread')).data.userId).toBe(
      users['bola.ade'],
    );
    const list = await as('bola.ade').get('/conversations');
    const row = list.data.find((c: { id: string }) => c.id === direct);
    expect(row).toMatchObject({
      unread: 1,
      name: expect.stringMatching(/Kemi/),
    });
    expect(row.lastMessage.body).toBe('Hello Bola');

    const page = await as('bola.ade').get(`/conversations/${direct}/messages`);
    expect(page.data.messages.map((m: { body: string }) => m.body)).toEqual([
      'Hello Bola',
    ]);
    expect(page.data.people[users['kemi.adeyemi']].name).toMatch(/Kemi/);

    expect(
      (await as('bola.ade').post(`/conversations/${direct}/read`)).status,
    ).toBe(201);
    expect(await unread('bola.ade')).toBe(0);
    const seen = await as('kemi.adeyemi').get(`/conversations/${direct}`);
    const bola = seen.data.members.find(
      (m: { userId: string }) => m.userId === users['bola.ade'],
    );
    expect(bola.lastReadAt).toBeTruthy();
  });

  it('pages back through older messages', async () => {
    for (let i = 1; i <= 4; i++) {
      await as('bola.ade').post(`/conversations/${direct}/messages`, {
        body: `Reply ${i}`,
      });
    }
    const latest = await as('kemi.adeyemi').get(
      `/conversations/${direct}/messages?limit=2`,
    );
    expect(latest.data.messages.map((m: { body: string }) => m.body)).toEqual([
      'Reply 3',
      'Reply 4',
    ]);
    expect(latest.data.hasMore).toBe(true);
    const older = await as('kemi.adeyemi').get(
      `/conversations/${direct}/messages?limit=10&before=${latest.data.messages[0].id}`,
    );
    expect(older.data.messages.map((m: { body: string }) => m.body)).toEqual([
      'Hello Bola',
      'Reply 1',
      'Reply 2',
    ]);
    expect(older.data.hasMore).toBe(false);
  });

  it('is private: no one outside the chat can read or write it, HR included', async () => {
    for (const name of ['sani.yusuf', 'hr']) {
      expect((await as(name).get(`/conversations/${direct}`)).status).toBe(404);
      expect(
        (await as(name).get(`/conversations/${direct}/messages`)).status,
      ).toBe(404);
      expect(
        (
          await as(name).post(`/conversations/${direct}/messages`, {
            body: 'Hi',
          })
        ).status,
      ).toBe(404);
    }
    const [message] = await h.sql<{ id: string }>(
      'select id from chat_messages where conversation_id = $1 limit 1',
      [direct],
    );
    expect(
      (await as('sani.yusuf').post(`/messages/${message.id}/report`)).status,
    ).toBe(404);
  });

  it('lets you edit and delete only your own messages', async () => {
    const sent = await as('kemi.adeyemi').post(
      `/conversations/${direct}/messages`,
      { body: 'Typo here' },
    );
    const id = sent.data.id;
    expect(
      (await as('bola.ade').patch(`/messages/${id}`, { body: 'Mine now' }))
        .status,
    ).toBe(403);

    const edited = await as('kemi.adeyemi').patch(`/messages/${id}`, {
      body: 'Fixed',
    });
    expect(edited.data).toMatchObject({ body: 'Fixed' });
    expect(edited.data.editedAt).toBeTruthy();

    const deleted = await as('kemi.adeyemi').del(`/messages/${id}`);
    expect(deleted.data).toMatchObject({ body: '' });
    expect(deleted.data.deletedAt).toBeTruthy();
    const [row] = await h.sql<{ body: string }>(
      'select body from chat_messages where id = $1',
      [id],
    );
    expect(row.body).toBe('');
    expect(
      (await as('kemi.adeyemi').patch(`/messages/${id}`, { body: 'Back' }))
        .status,
    ).toBe(400);
  });

  let group: string;

  it('runs a group: name, people in and out, and history from when you joined', async () => {
    const blank = await as('kemi.adeyemi').post('/conversations/group', {
      name: '  ',
      userIds: [users['bola.ade']],
    });
    expect(blank.status).toBe(400);
    const withLeaver = await as('kemi.adeyemi').post('/conversations/group', {
      name: 'Finance',
      userIds: [users['bola.ade'], users['musa.danjuma']],
    });
    expect(withLeaver.status).toBe(400);

    const made = await as('kemi.adeyemi').post('/conversations/group', {
      name: 'Month end',
      userIds: [users['bola.ade'], users['sani.yusuf']],
    });
    expect(made.status).toBe(201);
    expect(made.data).toMatchObject({ kind: 'group', name: 'Month end' });
    expect(made.data.members).toHaveLength(3);
    group = made.data.id;

    const saniList = await as('sani.yusuf').get('/conversations');
    const row = saniList.data.find((c: { id: string }) => c.id === group);
    expect(row.unread).toBe(1);
    expect(row.lastMessage).toMatchObject({ kind: 'system' });
    expect(row.lastMessage.body).toMatch(/created the group/);

    await as('kemi.adeyemi').post(`/conversations/${group}/messages`, {
      body: 'Before Funke joins',
    });
    const renamed = await as('sani.yusuf').patch(`/conversations/${group}`, {
      name: 'Month-end close',
    });
    expect(renamed.data.name).toBe('Month-end close');

    const added = await as('bola.ade').post(`/conversations/${group}/members`, {
      userIds: [users['funke.ibe'], users['bola.ade']],
    });
    expect(added.data.members).toHaveLength(4);
    const funkeSees = await as('funke.ibe').get(
      `/conversations/${group}/messages`,
    );
    const bodies = funkeSees.data.messages.map((m: { body: string }) => m.body);
    expect(bodies).not.toContain('Before Funke joins');
    expect(bodies.join(' ')).toMatch(/added/);

    const left = await as('sani.yusuf').del(
      `/conversations/${group}/members/${users['sani.yusuf']}`,
    );
    expect(left.data).toEqual({ left: true });
    expect((await as('sani.yusuf').get(`/conversations/${group}`)).status).toBe(
      404,
    );

    const removed = await as('kemi.adeyemi').del(
      `/conversations/${group}/members/${users['funke.ibe']}`,
    );
    expect(removed.data.members).toHaveLength(2);
    expect(
      (await as('funke.ibe').get(`/conversations/${group}/messages`)).status,
    ).toBe(404);

    const leaveDirect = await as('kemi.adeyemi').del(
      `/conversations/${direct}/members/${users['kemi.adeyemi']}`,
    );
    expect(leaveDirect.status).toBe(400);
  });

  it('leaves muted chats out of the badge', async () => {
    await as('kemi.adeyemi').post(`/conversations/${group}/messages`, {
      body: 'Ping',
    });
    const before = await unread('bola.ade');
    expect(before).toBeGreaterThan(0);
    await as('bola.ade').patch(`/conversations/${group}/mute`, { muted: true });
    expect(await unread('bola.ade')).toBeLessThan(before);
    const row = (await as('bola.ade').get('/conversations')).data.find(
      (c: { id: string }) => c.id === group,
    );
    expect(row).toMatchObject({ muted: true });
    expect(row.unread).toBeGreaterThan(0);
  });

  it('sends HR a copy of a reported message, and nothing else', async () => {
    const sent = await as('kemi.adeyemi').post(
      `/conversations/${direct}/messages`,
      { body: 'Something unkind' },
    );
    const id = sent.data.id;
    expect(
      (await as('kemi.adeyemi').post(`/messages/${id}/report`)).status,
    ).toBe(400);

    const reported = await as('bola.ade').post(`/messages/${id}/report`, {
      reason: 'Rude',
    });
    expect(reported.status).toBe(201);
    await as('bola.ade').post(`/messages/${id}/report`, { reason: 'Again' });
    // Editing it afterwards doesn't change what HR sees.
    await as('kemi.adeyemi').patch(`/messages/${id}`, {
      body: 'Something kind',
    });

    for (const name of ['kemi.adeyemi', 'funke.ibe']) {
      expect((await as(name).get('/reports')).status).toBe(403);
    }
    const reports = await as('hr').get('/reports');
    expect(reports.status).toBe(200);
    expect(reports.data).toHaveLength(1);
    const report = reports.data[0];
    expect(report).toMatchObject({
      body: 'Something unkind',
      reason: 'Rude',
      status: 'open',
    });
    expect(report.sender.userId).toBe(users['kemi.adeyemi']);
    expect(report.reportedBy.userId).toBe(users['bola.ade']);
    expect(JSON.stringify(report)).not.toContain(direct);

    const resolved = await as('hr').patch(`/reports/${report.id}`, {
      status: 'resolved',
    });
    expect(resolved.data).toMatchObject({ status: 'resolved' });
    expect((await as('hr').get('/reports')).data).toHaveLength(0);
    expect((await as('hr').get('/reports?status=all')).data).toHaveLength(1);
  });

  describe('photos and documents', () => {
    const PNG = `data:image/png;base64,${Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3,
    ]).toString('base64')}`;
    const PDF = `data:application/pdf;base64,${Buffer.from(
      '%PDF-1.4 rota',
    ).toString('base64')}`;
    const stored: string[] = [];
    const deleted: string[] = [];
    let spies: jest.SpyInstance[] = [];

    // Never reach S3 from a test. The link names the key, so a test can see
    // what a link would give away.
    beforeAll(() => {
      spies = [
        jest
          .spyOn(AwsService.prototype, 'uploadPrivateFile')
          .mockImplementation(async (key: string) => {
            stored.push(key);
            return key;
          }),
        jest
          .spyOn(AwsService.prototype, 'deleteFile')
          .mockImplementation(async (key: string) => {
            deleted.push(key);
          }),
        jest
          .spyOn(AwsService.prototype, 'getSignedUrl')
          .mockImplementation(
            async (key: string) => `https://files.example/${key}?signed=1`,
          ),
      ];
    });
    afterAll(() => spies.forEach((spy) => spy.mockRestore()));
    beforeEach(() => {
      stored.length = 0;
      deleted.length = 0;
    });

    const upload = (name: string, file: string, fileName: string) =>
      as(name).post(`/conversations/${direct}/attachments`, {
        file,
        fileName,
      });

    it('sends them to the chat, and only the chat can open them', async () => {
      const photo = await upload('kemi.adeyemi', PNG, 'Receipt.png');
      expect(photo.status).toBe(201);
      expect(photo.data).toMatchObject({
        kind: 'image',
        fileName: 'Receipt.png',
        contentType: 'image/png',
      });
      expect(stored).toHaveLength(1);
      expect(stored[0]).not.toContain(direct);

      const html = 'data:text/html;base64,PGgxPkhpPC9oMT4=';
      expect((await upload('kemi.adeyemi', html, 'page.html')).status).toBe(
        400,
      );
      const fake = `data:image/png;base64,${Buffer.from('<svg/>').toString('base64')}`;
      expect((await upload('kemi.adeyemi', fake, 'fake.png')).status).toBe(400);
      expect((await upload('sani.yusuf', PNG, 'mine.png')).status).toBe(404);
      expect(stored).toHaveLength(1);

      // Someone else's upload isn't yours to send.
      const stolen = await as('bola.ade').post(
        `/conversations/${direct}/messages`,
        { attachmentIds: [photo.data.id] },
      );
      expect(stolen.status).toBe(400);

      const send = () =>
        as('kemi.adeyemi').post(`/conversations/${direct}/messages`, {
          attachmentIds: [photo.data.id],
          clientId: 'files-1',
        });
      const sent = await send();
      expect(sent.status).toBe(201);
      expect(sent.data.body).toBe('');
      expect(sent.data.attachments).toEqual([
        expect.objectContaining({
          id: photo.data.id,
          kind: 'image',
          url: expect.stringContaining('signed=1'),
        }),
      ]);
      // A retry gets the same message back, files and all.
      const retry = await send();
      expect(retry.data.id).toBe(sent.data.id);
      expect(retry.data.attachments).toHaveLength(1);
      // A file goes with one message only.
      const again = await as('kemi.adeyemi').post(
        `/conversations/${direct}/messages`,
        { body: 'Again', attachmentIds: [photo.data.id] },
      );
      expect(again.status).toBe(400);

      const page = await as('bola.ade').get(
        `/conversations/${direct}/messages`,
      );
      const shown = page.data.messages.find(
        (m: { id: string }) => m.id === sent.data.id,
      );
      expect(shown.attachments[0].fileName).toBe('Receipt.png');
      const list = await as('bola.ade').get('/conversations');
      const row = list.data.find((c: { id: string }) => c.id === direct);
      expect(row.lastMessage.attachments).toHaveLength(1);

      const link = await as('bola.ade').get(`/attachments/${photo.data.id}`);
      expect(link.status).toBe(200);
      expect(link.data.url).toContain('signed=1');
      for (const name of ['sani.yusuf', 'hr']) {
        expect(
          (await as(name).get(`/attachments/${photo.data.id}`)).status,
        ).toBe(404);
      }

      // Deleted: the file goes too.
      await as('kemi.adeyemi').del(`/messages/${sent.data.id}`);
      expect(deleted).toEqual(stored);
      expect(
        (await as('bola.ade').get(`/attachments/${photo.data.id}`)).status,
      ).toBe(404);
    });

    it('keeps a reported message’s files for HR, even once it’s deleted', async () => {
      const doc = await upload('kemi.adeyemi', PDF, 'Rota plan.pdf');
      expect(doc.data.kind).toBe('file');
      const sent = await as('kemi.adeyemi').post(
        `/conversations/${direct}/messages`,
        { body: 'See attached', attachmentIds: [doc.data.id] },
      );
      expect(sent.status).toBe(201);
      await as('bola.ade').post(`/messages/${sent.data.id}/report`, {
        reason: 'Not for chat',
      });
      await as('kemi.adeyemi').del(`/messages/${sent.data.id}`);
      expect(deleted).toEqual([]);

      const reports = await as('hr').get('/reports');
      const report = reports.data.find(
        (r: { body: string }) => r.body === 'See attached',
      );
      expect(report.attachments).toEqual([
        expect.objectContaining({ fileName: 'Rota plan.pdf', kind: 'file' }),
      ]);
      expect(JSON.stringify(report)).not.toContain(direct);
      // Gone from the chat itself.
      expect(
        (await as('bola.ade').get(`/attachments/${doc.data.id}`)).status,
      ).toBe(404);
    });
  });

  it('stops messages to someone who has left, but keeps the chat', async () => {
    const start = await as('kemi.adeyemi').post('/conversations/direct', {
      userId: users['tunde.bakare'],
    });
    const id = start.data.id;
    await as('kemi.adeyemi').post(`/conversations/${id}/messages`, {
      body: 'Before you go',
    });
    await h.sql(
      `update employees set employment_status = 'resigned' where email = $1`,
      [emailOf('tunde.bakare')],
    );
    const after = await as('kemi.adeyemi').post(
      `/conversations/${id}/messages`,
      {
        body: 'Still there?',
      },
    );
    expect(after.status).toBe(403);
    const page = await as('kemi.adeyemi').get(`/conversations/${id}/messages`);
    expect(page.status).toBe(200);
    expect(page.data.messages).toHaveLength(1);
  });

  it('lets you join only your own live channel', async () => {
    const other = await as('kemi.adeyemi').post('/realtime/auth', {
      socketId: '123.456',
      channelName: `private-chat-${users['bola.ade']}`,
    });
    expect(other.status).toBe(403);
    const mine = await as('kemi.adeyemi').post('/realtime/auth', {
      socketId: '123.456',
      channelName: `private-chat-${users['kemi.adeyemi']}`,
    });
    expect(mine.status).toBe(201);
  });

  it('keeps one company’s people out of another’s chats', async () => {
    const other = await h.registerCompany('hr_manager');
    tokens.outsider = (await h.signIn(other.email, other.password)).token!;
    const start = await as('outsider').post('/conversations/direct', {
      userId: users['kemi.adeyemi'],
    });
    expect(start.status).toBe(404);
    expect((await as('outsider').get(`/conversations/${direct}`)).status).toBe(
      404,
    );
  });
});
