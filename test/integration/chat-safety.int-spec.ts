import * as bcrypt from 'bcryptjs';

import { CacheService } from 'src/common/cache/cache.service';
import { ChatRealtimeService } from 'src/modules/chat/chat-realtime.service';
import { ChatReportsService } from 'src/modules/chat/chat-reports.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Keeping chat and the feed safe: rules to agree to, blocking, reporting
 * people, comments and posts, and the word filter.
 *
 * Kemi and Bola are colleagues, Sani is a bystander, and the company's owner
 * is its HR manager, signed in as `hr`. Funke joins HR partway.
 */
describe('chat and feed safety', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  const users: Record<string, string> = {};
  const tokens: Record<string, string> = {};
  const emailOf = (name: string) => `${name}@${run}.example.com`;

  const call =
    (method: string) =>
    (name: string, path: string, body: unknown = {}) =>
      h.api(method, `/api${path}`, {
        token: tokens[name],
        ...(method === 'GET' ? {} : { body }),
      });
  const get = call('GET');
  const post = call('POST');
  const patch = call('PATCH');
  const del = call('DELETE');

  const unread = async (name: string) =>
    (await get(name, '/chat/unread')).data.total as number;
  const say = (name: string, chat: string, body: string) =>
    post(name, `/chat/conversations/${chat}/messages`, { body });
  const reports = async (name: string, status = 'open') =>
    (await get(name, `/chat/reports?status=${status}`)).data as any[];

  async function signInAs(name: string) {
    const session = await h.signIn(emailOf(name), 'Password123!');
    expect(session.status).toBe(200);
    return session.token!;
  }

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const owner = await h.registerCompany('hr_manager');
    companyId = owner.companyId;
    await addReferenceData(h, companyId);
    tokens.hr = (await h.signIn(owner.email, owner.password)).token!;
    users.hr = owner.userId;
    await importDemoEmployees(h, tokens.hr, run);
    const password = await bcrypt.hash('Password123!', 10);
    for (const name of [
      'kemi.adeyemi',
      'bola.ade',
      'sani.yusuf',
      'funke.ibe',
    ]) {
      const [row] = await h.sql<{ user_id: string }>(
        `update employees set employment_status = 'active' where email = $1 returning user_id`,
        [emailOf(name)],
      );
      users[name] = row.user_id;
      await h.sql('update users set password = $1 where id = $2', [
        password,
        row.user_id,
      ]);
      tokens[name] = await signInAs(name);
    }
    // The demo company has others in HR. Here the owner is the only one.
    await h.sql(
      `update users set company_role_id =
         (select company_role_id from users where id = $1)
       where company_id = $2 and id <> $3`,
      [users['kemi.adeyemi'], companyId, users.hr],
    );
    await h.get(CacheService).bumpCompanyVersion(companyId);
  });

  afterAll(() => h?.stop());
  afterEach(() => jest.restoreAllMocks());

  let direct: string;
  let group: string;

  it('asks everyone to agree to the rules before they post', async () => {
    const chat = await post('kemi.adeyemi', '/chat/conversations/direct', {
      userId: users['bola.ade'],
    });
    expect(chat.status).toBe(201);
    direct = chat.data.id;

    const rules = await get('kemi.adeyemi', '/chat/rules');
    expect(rules.data).toMatchObject({ version: 1, acceptedAt: null });
    expect(rules.data.rules.length).toBeGreaterThan(3);

    const early = await say('kemi.adeyemi', direct, 'Hello');
    expect(early.status).toBe(403);
    const upload = await post(
      'kemi.adeyemi',
      `/chat/conversations/${direct}/attachments`,
      { file: 'data:text/plain;base64,aGk=', fileName: 'a.txt' },
    );
    expect(upload.status).toBe(403);
    const startGroup = await post('kemi.adeyemi', '/chat/conversations/group', {
      name: 'Early',
      userIds: [users['bola.ade']],
    });
    expect(startGroup.status).toBe(403);

    const stale = await post('kemi.adeyemi', '/chat/rules/accept', {
      version: 99,
    });
    expect(stale.status).toBe(400);
    for (const name of ['kemi.adeyemi', 'bola.ade', 'hr']) {
      const agreed = await post(name, '/chat/rules/accept', { version: 1 });
      expect(agreed.data.acceptedAt).toBeTruthy();
      await post(name, '/chat/rules/accept', { version: 1 });
    }
    expect((await say('kemi.adeyemi', direct, 'Hello')).status).toBe(201);
    // Agreeing is each person's own: Sani hasn't.
    expect((await get('sani.yusuf', '/chat/rules')).data.acceptedAt).toBeNull();
  });

  it('refuses offensive words in messages, edits, names and comments', async () => {
    const bad = await say('kemi.adeyemi', direct, 'You are a bastard');
    expect(bad.status).toBe(400);
    expect(JSON.stringify(bad.json)).toContain('isn’t allowed');

    const fine = await say('kemi.adeyemi', direct, 'This printer is damn slow');
    expect(fine.status).toBe(201);
    const edit = await patch('kemi.adeyemi', `/chat/messages/${fine.data.id}`, {
      body: 'b1tch',
    });
    expect(edit.status).toBe(400);
    const name = await post('kemi.adeyemi', '/chat/conversations/group', {
      name: 'The whores',
      userIds: [users['bola.ade']],
    });
    expect(name.status).toBe(400);
  });

  it('blocks both ways, quietly, and undoes it', async () => {
    expect(await unread('bola.ade')).toBeGreaterThan(0);
    const mine = await say('kemi.adeyemi', direct, 'Before the block');
    const block = await post('bola.ade', '/chat/blocks', {
      userId: users['kemi.adeyemi'],
    });
    expect(block.status).toBe(201);
    await post('bola.ade', '/chat/blocks', { userId: users['kemi.adeyemi'] });

    const list = await get('bola.ade', '/chat/blocks');
    expect(list.data).toHaveLength(1);
    expect(list.data[0]).toMatchObject({ userId: users['kemi.adeyemi'] });
    // The person blocked isn't told, and can't look.
    expect((await get('kemi.adeyemi', '/chat/blocks')).data).toEqual([]);

    // Neither can write, by a new message, an edit or a file.
    const theirs = await say('kemi.adeyemi', direct, 'Hello?');
    expect(theirs.status).toBe(403);
    expect(JSON.stringify(theirs.json)).not.toContain('blocked');
    expect((await say('bola.ade', direct, 'Hi')).status).toBe(403);
    expect(
      (
        await patch('kemi.adeyemi', `/chat/messages/${mine.data.id}`, {
          body: 'After the block',
        })
      ).status,
    ).toBe(403);

    // The old chat still opens, and no longer counts as unread.
    const open = await post('bola.ade', '/chat/conversations/direct', {
      userId: users['kemi.adeyemi'],
    });
    expect(open.data.id).toBe(direct);
    expect(await unread('bola.ade')).toBe(0);

    // Bola isn't offered Kemi any more.
    const people = await get('bola.ade', '/chat/people');
    expect(people.data.map((p: any) => p.userId)).not.toContain(
      users['kemi.adeyemi'],
    );

    // Nor is a group a way round it, from either side.
    for (const [who, other] of [
      ['kemi.adeyemi', 'bola.ade'],
      ['bola.ade', 'kemi.adeyemi'],
    ]) {
      const made = await post(who, '/chat/conversations/group', {
        name: 'Two of us',
        userIds: [users[other]],
      });
      expect(made.status).toBe(400);
    }

    const undone = await del(
      'bola.ade',
      `/chat/blocks/${users['kemi.adeyemi']}`,
    );
    expect(undone.status).toBe(200);
    expect((await say('kemi.adeyemi', direct, 'Hello again')).status).toBe(201);
    expect(await unread('bola.ade')).toBeGreaterThan(0);
  });

  it('starts no new chat past a block', async () => {
    await post('sani.yusuf', '/chat/blocks', { userId: users['kemi.adeyemi'] });
    const start = await post('kemi.adeyemi', '/chat/conversations/direct', {
      userId: users['sani.yusuf'],
    });
    expect(start.status).toBe(403);
    await del('sani.yusuf', `/chat/blocks/${users['kemi.adeyemi']}`);
    expect(
      (
        await post('kemi.adeyemi', '/chat/blocks', {
          userId: users['kemi.adeyemi'],
        })
      ).status,
    ).toBe(400);
  });

  it('keeps shared groups working, without the badge or a push', async () => {
    const made = await post('hr', '/chat/conversations/group', {
      name: 'Stock count',
      userIds: [users['kemi.adeyemi'], users['bola.ade']],
    });
    group = made.data.id;
    await post('bola.ade', '/chat/blocks', { userId: users['kemi.adeyemi'] });
    await post('bola.ade', `/chat/conversations/${group}/read`);
    await post('bola.ade', `/chat/conversations/${direct}/read`);

    const [bola] = await h.sql<{ id: string }>(
      'select id from employees where email = $1',
      [emailOf('bola.ade')],
    );
    const push = jest.spyOn(h.get(ChatRealtimeService), 'notify');
    expect((await say('kemi.adeyemi', group, 'Aisle 4 is done')).status).toBe(
      201,
    );
    expect(await unread('bola.ade')).toBe(0);
    expect(push.mock.calls.flatMap((c) => c[0])).not.toContain(bola.id);

    expect((await say('hr', group, 'Thank you')).status).toBe(201);
    expect(await unread('bola.ade')).toBe(1);
    expect(push.mock.calls.flatMap((c) => c[0])).toContain(bola.id);
    await del('bola.ade', `/chat/blocks/${users['kemi.adeyemi']}`);
  });

  it('takes a report about a person, with what happened', async () => {
    const path = `/chat/people/${users['kemi.adeyemi']}/report`;
    expect((await post('bola.ade', path, { reason: '  ' })).status).toBe(400);
    expect((await post('bola.ade', path, {})).status).toBe(400);
    expect((await post('kemi.adeyemi', path, { reason: 'Me' })).status).toBe(
      400,
    );
    const tell = jest.spyOn(h.get(ChatReportsService) as any, 'tell');
    const sent = await post('bola.ade', path, {
      reason: 'Keeps calling me after work',
    });
    expect(sent.data).toEqual({ reported: true, reviewers: 1 });
    expect(tell).toHaveBeenCalledWith(
      companyId,
      'Someone was reported',
      expect.any(Array),
      true,
    );

    const [report] = await reports('hr');
    expect(report).toMatchObject({
      kind: 'person',
      body: '',
      reason: 'Keeps calling me after work',
      messageSentAt: null,
      removed: false,
    });
    expect(report.sender.userId).toBe(users['kemi.adeyemi']);
    expect(report.reportedBy.userId).toBe(users['bola.ade']);
    expect((await del('hr', `/chat/reports/${report.id}/content`)).status).toBe(
      400,
    );
    expect((await get('kemi.adeyemi', '/chat/reports')).status).toBe(403);
    await patch('hr', `/chat/reports/${report.id}`, { status: 'resolved' });
  });

  it('lets HR take a reported message down and keep their copy', async () => {
    const sent = await say('kemi.adeyemi', direct, 'Something unkind');
    await post('bola.ade', `/chat/messages/${sent.data.id}/report`);
    const [report] = await reports('hr');
    expect(report).toMatchObject({ kind: 'message', removed: false });

    const path = `/chat/reports/${report.id}/content`;
    expect((await del('bola.ade', path)).status).toBe(403);
    expect((await del('hr', path)).status).toBe(200);
    const chat = await get(
      'bola.ade',
      `/chat/conversations/${direct}/messages`,
    );
    const gone = chat.data.messages.find((m: any) => m.id === sent.data.id);
    expect(gone.body).toBe('');
    expect(gone.deletedAt).toBeTruthy();
    const [after] = await reports('hr');
    expect(after).toMatchObject({ body: 'Something unkind', removed: true });
    await patch('hr', `/chat/reports/${report.id}`, { status: 'resolved' });
  });

  it('takes reports about comments and posts in the feed', async () => {
    const values = await get('hr', '/feed/settings');
    expect(values.status).toBe(200);
    const [bola] = await h.sql<{ id: string }>(
      'select id from employees where email = $1',
      [emailOf('bola.ade')],
    );
    const rude = await post('hr', '/feed/shoutouts', {
      recipientId: bola.id,
      message: 'Not bad for a retard',
    });
    expect(rude.status).toBe(400);
    const shoutout = await post('kemi.adeyemi', '/feed/shoutouts', {
      recipientId: bola.id,
      message: 'For staying late on Friday',
    });
    expect(shoutout.status).toBe(201);
    const postId = shoutout.data.id;

    expect(
      (
        await post('kemi.adeyemi', `/announcement/${postId}/comment`, {
          comment: 'What a slut',
        })
      ).status,
    ).toBe(400);
    const comment = await post(
      'kemi.adeyemi',
      `/announcement/${postId}/comment`,
      { comment: 'About time too' },
    );
    expect(comment.status).toBe(201);

    // Who wrote it, so it can be reported or its writer blocked.
    const seen = await get('bola.ade', `/announcement/${postId}`);
    expect(seen.data.comments[0]).toMatchObject({
      mine: false,
      authorId: users['kemi.adeyemi'],
    });

    const own = `/announcement/comment/${comment.data.id}/report`;
    expect((await post('kemi.adeyemi', own)).status).toBe(400);
    expect(
      (await post('kemi.adeyemi', `/announcement/${postId}/report`)).status,
    ).toBe(400);
    expect((await post('bola.ade', own, { reason: 'Unkind' })).status).toBe(
      201,
    );
    await post('bola.ade', own, { reason: 'Twice' });
    expect(
      (await post('bola.ade', `/announcement/${postId}/report`)).status,
    ).toBe(201);

    const open = await reports('hr');
    expect(open).toHaveLength(2);
    const [onPost, onComment] = open;
    expect(onPost).toMatchObject({ kind: 'post', announcementId: postId });
    expect(onPost.body).toContain('For staying late on Friday');
    expect(onPost.body).not.toContain('<p>');
    expect(onComment).toMatchObject({
      kind: 'comment',
      body: 'About time too',
      reason: 'Unkind',
      announcementId: postId,
      removed: false,
    });

    expect(
      (await del('hr', `/chat/reports/${onComment.id}/content`)).status,
    ).toBe(200);
    const after = await get('bola.ade', `/announcement/${postId}`);
    expect(after.data.comments).toEqual([]);
    const kept = (await reports('hr')).find((r) => r.id === onComment.id);
    expect(kept).toMatchObject({ body: 'About time too', removed: true });
    for (const r of open) {
      await patch('hr', `/chat/reports/${r.id}`, { status: 'resolved' });
    }
  });

  it('never shows someone in HR a report about themselves', async () => {
    const path = `/chat/people/${users.hr}/report`;
    // The only person in HR: nobody else could look at it yet.
    const alone = await post('bola.ade', path, { reason: 'Shouts at us' });
    expect(alone.data).toEqual({ reported: true, reviewers: 0 });
    expect(await reports('hr', 'all')).not.toContainEqual(
      expect.objectContaining({ reason: 'Shouts at us' }),
    );

    // Funke joins HR.
    await h.sql(
      `update users set company_role_id =
         (select company_role_id from users where id = $1) where id = $2`,
      [users.hr, users['funke.ibe']],
    );
    tokens['funke.ibe'] = await signInAs('funke.ibe');
    const tell = jest.spyOn(h.get(ChatReportsService) as any, 'tell');
    const second = await post('sani.yusuf', path, { reason: 'Me too' });
    expect(second.data).toEqual({ reported: true, reviewers: 1 });
    // Not on the bell HR shares, where they'd see it.
    const [funke] = await h.sql<{ id: string }>(
      'select id from employees where user_id = $1',
      [users['funke.ibe']],
    );
    expect(tell).toHaveBeenCalledWith(
      companyId,
      'Someone was reported',
      [funke.id],
      false,
    );

    const forFunke = await reports('funke.ibe');
    expect(forFunke.map((r) => r.reason)).toEqual(['Me too', 'Shouts at us']);
    const id = forFunke[0].id;
    expect(
      (await patch('hr', `/chat/reports/${id}`, { status: 'resolved' })).status,
    ).toBe(404);
    expect(
      (await patch('funke.ibe', `/chat/reports/${id}`, { status: 'resolved' }))
        .status,
    ).toBe(200);
  });

  it('stays inside the company', async () => {
    const other = await h.registerCompany('hr_manager');
    tokens.outsider = (await h.signIn(other.email, other.password)).token!;
    const kemi = users['kemi.adeyemi'];
    expect(
      (await post('outsider', '/chat/blocks', { userId: kemi })).status,
    ).toBe(404);
    expect(
      (await post('outsider', `/chat/people/${kemi}/report`, { reason: 'x' }))
        .status,
    ).toBe(404);
    const [comment] = await h.sql<{ id: string; announcement_id: string }>(
      `insert into announcement_comments (announcement_id, created_by, comment)
       select id, $2, 'Hello' from announcements where company_id = $1 limit 1
       returning id, announcement_id`,
      [companyId, kemi],
    );
    for (const path of [
      `/announcement/comment/${comment.id}/report`,
      `/announcement/${comment.announcement_id}/report`,
    ]) {
      expect((await post('outsider', path)).status).toBe(400);
    }
    const [report] = await reports('hr', 'all');
    for (const res of [
      await patch('outsider', `/chat/reports/${report.id}`, { status: 'open' }),
      await del('outsider', `/chat/reports/${report.id}/content`),
    ]) {
      expect(res.status).toBe(404);
    }
  });
});
