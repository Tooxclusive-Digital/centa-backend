import * as bcrypt from 'bcryptjs';

import { AnnouncementService } from 'src/modules/announcement/announcement.service';
import {
  CelebrationsService,
  utcToday,
} from 'src/modules/announcement/feed/celebrations.service';
import { ShoutoutsService } from 'src/modules/announcement/feed/shoutouts.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * The company feed: who sees which posts, the daily celebrations, company
 * values and shoutouts.
 *
 * In the demo company Ngozi runs Operations (Amara, Tunde, Chidi); Chidi,
 * at Apapa, manages Sani and Musa in Logistics; Zainab runs Finance (Kemi,
 * Bola) at Ikeja; Ada runs Sales (Emeka, Halima); Ifeoma is the HR manager
 * and Funke the recruiter. Chidi, Ngozi, Zainab and Ada hold the manager
 * role, which may post announcements.
 */
describe('company feed', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  let companyName: string;
  const ids: Record<string, string> = {};
  const userIds: Record<string, string> = {};
  const tokens: Record<string, string> = {};
  const emailOf = (name: string) => `${name}@${run}.example.com`;
  const today = utcToday();
  const year = Number(today.slice(0, 4));

  type Item = {
    id: string;
    kind: string;
    title: string;
    body: string;
    createdBy: string;
    role: string | null;
    subject: {
      employeeId: string;
      name: string;
      jobTitle: string | null;
      department: string | null;
    } | null;
    value: { id: string; name: string } | null;
    years: number | null;
  };

  /** Push calls made through a service, recorded instead of sent. */
  type Pushed = { to: string[]; title: string; route?: string; data?: any };
  const recordPushes = (service: object) => {
    const pushed: Pushed[] = [];
    (service as { push: unknown }).push = {
      createAndSendToEmployee: (employeeId: string, dto: any) => {
        pushed.push({ to: [employeeId], ...dto });
        return Promise.resolve();
      },
      createAndSendToCompany: (_company: string, dto: any, opts: any) => {
        pushed.push({ to: opts?.employeeIds ?? ['EVERYONE'], ...dto });
        return Promise.resolve();
      },
    };
    return pushed;
  };

  async function signInAs(name: string) {
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 10),
      emailOf(name),
    ]);
    const session = await h.signIn(emailOf(name), 'Password123!');
    expect(session.status).toBe(200);
    return session.token!;
  }

  const feed = async (name: string, query = '') => {
    const res = await h.api('GET', `/api/announcement${query}`, {
      token: tokens[name],
    });
    expect(res.status).toBe(200);
    return res.data as Item[];
  };

  const shoutout = (name: string, body: Record<string, unknown>) =>
    h.api('POST', '/api/feed/shoutouts', { token: tokens[name], body });

  /** A date of birth or start date on today's day and month, `ago` years back. */
  const yearsAgo = (ago: number) => `${year - ago}${today.slice(4)}`;

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const hr = await h.registerCompany('hr_manager');
    companyId = hr.companyId;
    await addReferenceData(h, hr.companyId);
    const hrToken = (await h.signIn(hr.email, hr.password)).token!;
    await importDemoEmployees(h, hrToken, run);
    [{ name: companyName }] = await h.sql<{ name: string }>(
      'select name from companies where id = $1',
      [companyId],
    );

    // Nobody's demo start date may fall on today, or the day's
    // celebrations would include them.
    await h.sql(
      `update employees set employment_start_date = $2 where company_id = $1`,
      [companyId, today.slice(5) === '01-01' ? '2020-07-01' : '2020-01-01'],
    );

    for (const name of [
      'ngozi.eze',
      'amara.okafor',
      'tunde.bakare',
      'chidi.nwosu',
      'sani.yusuf',
      'musa.danjuma',
      'kemi.adeyemi',
      'bola.ade',
      'ifeoma.nnaji',
      'funke.ibe',
      'halima.sule',
    ]) {
      const [row] = await h.sql<{ id: string; user_id: string }>(
        'select id, user_id from employees where email = $1',
        [emailOf(name)],
      );
      ids[name] = row.id;
      userIds[name] = row.user_id;
      tokens[name] = await signInAs(name);
    }
  });
  afterAll(() => h?.stop());

  describe('who sees a post', () => {
    let categoryId: string;
    let logisticsId: string;
    let apapaId: string;

    beforeAll(async () => {
      const category = await h.api('POST', '/api/announcement/category', {
        token: tokens['ifeoma.nnaji'],
        body: { name: 'News' },
      });
      expect(category.status).toBeLessThan(300);
      [{ id: categoryId }] = await h.sql<{ id: string }>(
        `select id from announcement_categories where company_id = $1 and name = 'News'`,
        [companyId],
      );
      [{ id: logisticsId }] = await h.sql<{ id: string }>(
        `select id from departments where company_id = $1 and name = 'Logistics'`,
        [companyId],
      );
      [{ id: apapaId }] = await h.sql<{ id: string }>(
        `select id from company_locations where company_id = $1 and name = 'Apapa Warehouse'`,
        [companyId],
      );
    });

    it('shows a department post only to that department, and pushes only to it', async () => {
      const service = h.get(AnnouncementService);
      const realPush = (service as unknown as { push: unknown }).push;
      const pushed = recordPushes(service);
      try {
        const res = await h.api('POST', '/api/announcement', {
          token: tokens['ifeoma.nnaji'],
          body: {
            title: `Logistics only ${run}`,
            body: '<p>New delivery routes from Monday.</p>',
            categoryId,
            departmentId: logisticsId,
          },
        });
        expect(res.status).toBeLessThan(300);
        const id = res.data.id as string;

        const titles = async (name: string) =>
          (await feed(name)).map((item) => item.title);
        expect(await titles('sani.yusuf')).toContain(`Logistics only ${run}`);
        expect(await titles('kemi.adeyemi')).not.toContain(
          `Logistics only ${run}`,
        );
        // HR and managers, who can edit any post, see them all.
        expect(await titles('ifeoma.nnaji')).toContain(`Logistics only ${run}`);
        expect(await titles('ngozi.eze')).toContain(`Logistics only ${run}`);

        const two = await h.api('GET', '/api/announcement/limit-two', {
          token: tokens['kemi.adeyemi'],
        });
        expect((two.data as Item[]).map((item) => item.title)).not.toContain(
          `Logistics only ${run}`,
        );

        // Nor in the titles on their Home.
        const home = async (name: string) => {
          const res = await h.api(
            'GET',
            `/api/company/employee-summary/${ids[name]}`,
            { token: tokens[name] },
          );
          expect(res.status).toBe(200);
          return (res.data.announcements as { title: string }[]).map(
            (a) => a.title,
          );
        };
        expect(await home('kemi.adeyemi')).not.toContain(
          `Logistics only ${run}`,
        );
        expect(await home('sani.yusuf')).toContain(`Logistics only ${run}`);

        const detail = await h.api('GET', `/api/announcement/${id}`, {
          token: tokens['kemi.adeyemi'],
        });
        expect(detail.status).toBe(400);
        const theirs = await h.api('GET', `/api/announcement/${id}`, {
          token: tokens['sani.yusuf'],
        });
        expect(theirs.status).toBe(200);
        expect(theirs.data.kind).toBe('announcement');

        expect(pushed).toHaveLength(1);
        expect(pushed[0].to.sort()).toEqual(
          [ids['sani.yusuf'], ids['musa.danjuma']].sort(),
        );
      } finally {
        (service as unknown as { push: unknown }).push = realPush;
      }
    });

    it('emails an office post only to the people at that office', async () => {
      const res = await h.api('POST', '/api/announcement', {
        token: tokens['ifeoma.nnaji'],
        body: {
          title: `Apapa only ${run}`,
          body: '<p>The warehouse closes early on Friday.</p>',
          categoryId,
          locationId: apapaId,
        },
      });
      expect(res.status).toBeLessThan(300);

      const subject = new RegExp(`Apapa only ${run}`);
      expect(await h.emailsTo(emailOf('sani.yusuf'), subject)).toHaveLength(1);
      // Sent in the same batch, so it would be here by now.
      expect(await h.emailsTo(emailOf('kemi.adeyemi'), subject)).toHaveLength(
        0,
      );
    });

    it('lets people remove their own comments, and HR remove anyone’s', async () => {
      const [{ id }] = await h.sql<{ id: string }>(
        `select id from announcements where title = $1`,
        [`Logistics only ${run}`],
      );
      const comment = async (body: string) => {
        const res = await h.api('POST', `/api/announcement/${id}/comment`, {
          token: tokens['sani.yusuf'],
          body: { comment: body },
        });
        expect(res.status).toBeLessThan(300);
        const [row] = await h.sql<{ id: string }>(
          `select id from announcement_comments where announcement_id = $1 and comment = $2`,
          [id, body],
        );
        return row.id;
      };
      const first = await comment('See you Monday');
      const second = await comment('Which gate?');

      const remove = (name: string, commentId: string) =>
        h.api('DELETE', `/api/announcement/comment/${commentId}`, {
          token: tokens[name],
        });
      expect((await remove('musa.danjuma', first)).status).toBe(400);
      expect((await remove('sani.yusuf', first)).status).toBe(200);
      expect((await remove('ifeoma.nnaji', second)).status).toBe(200);
      const left = await h.sql(
        `select id from announcement_comments where announcement_id = $1`,
        [id],
      );
      expect(left).toHaveLength(0);
    });
  });

  describe('settings', () => {
    it('starts a new company with anniversaries, welcomes and shoutouts on', async () => {
      const res = await h.api('GET', '/api/feed/settings', {
        token: tokens['amara.okafor'],
      });
      expect(res.status).toBe(200);
      expect(res.data).toEqual({
        birthdays: false,
        anniversaries: true,
        welcomes: true,
        shoutouts: true,
      });
    });

    it('keeps automatic posts off for a company that never had the setting', async () => {
      await h.sql(
        `delete from company_settings where company_id = $1 and key = 'announcements.welcomes_enabled'`,
        [companyId],
      );
      const res = await h.api('GET', '/api/feed/settings', {
        token: tokens['amara.okafor'],
      });
      expect(res.data.welcomes).toBe(false);
    });

    it('lets only HR change them', async () => {
      const patch = (name: string) =>
        h.api('PATCH', '/api/feed/settings', {
          token: tokens[name],
          body: { birthdays: true, welcomes: true },
        });
      expect((await patch('amara.okafor')).status).toBe(403);
      // Managers post announcements; recruiters edit company details.
      expect((await patch('chidi.nwosu')).status).toBe(403);
      expect((await patch('funke.ibe')).status).toBe(403);
      const ok = await patch('ifeoma.nnaji');
      expect(ok.status).toBe(200);
      expect(ok.data).toEqual({
        birthdays: true,
        anniversaries: true,
        welcomes: true,
        shoutouts: true,
      });
    });
  });

  describe('celebrations', () => {
    let items: Item[];
    let pushed: Pushed[];
    let emailed: jest.SpyInstance;

    beforeAll(async () => {
      const setBirthday = async (name: string, dateOfBirth: string) => {
        await h.sql('delete from employee_profiles where employee_id = $1', [
          ids[name],
        ]);
        await h.sql(
          'insert into employee_profiles (employee_id, date_of_birth) values ($1, $2)',
          [ids[name], dateOfBirth],
        );
      };
      await setBirthday('sani.yusuf', yearsAgo(30));
      await setBirthday('kemi.adeyemi', yearsAgo(28));
      // A date picker left on today: a placeholder, not a birthday.
      await setBirthday('amara.okafor', today);
      await h.sql(
        'update employees set employment_start_date = $2 where id = $1',
        [ids['musa.danjuma'], yearsAgo(2)],
      );
      await h.sql(
        'update employees set employment_start_date = $2 where id = $1',
        [ids['halima.sule'], today],
      );

      const hidden = await h.api('PATCH', '/api/feed/me', {
        token: tokens['kemi.adeyemi'],
        body: { hideBirthday: true },
      });
      expect(hidden.status).toBe(200);
      expect(hidden.data).toEqual({ hideBirthday: true });

      const celebrations = h.get(CelebrationsService);
      pushed = recordPushes(celebrations);
      emailed = jest.spyOn(
        h.get(AnnouncementService),
        'queueAnnouncementEmails',
      );
      const result = await celebrations.runForCompany(companyId, today);
      expect(result.posted).toBe(3);
      items = await feed('amara.okafor', '?kind=birthday,anniversary,welcome');
    });
    afterAll(() => emailed.mockRestore());

    it('posts a birthday, signed by the company', () => {
      const birthday = items.find((item) => item.kind === 'birthday')!;
      expect(birthday.title).toBe('🎂 Happy birthday, Sani Yusuf!');
      expect(birthday.subject).toMatchObject({
        employeeId: ids['sani.yusuf'],
        name: 'Sani Yusuf',
        department: 'Logistics',
      });
      expect(birthday.createdBy).toBe(companyName);
      expect(birthday.role).toBeNull();
    });

    it('leaves out hidden birthdays and placeholder dates', () => {
      const about = items.map((item) => item.subject?.employeeId);
      expect(about).not.toContain(ids['kemi.adeyemi']);
      expect(about).not.toContain(ids['amara.okafor']);
    });

    it('posts a work anniversary with the years', () => {
      const anniversary = items.find((item) => item.kind === 'anniversary')!;
      expect(anniversary.subject?.name).toBe('Musa Danjuma');
      expect(anniversary.years).toBe(2);
      expect(anniversary.title).toBe(
        `🎉 Musa Danjuma: 2 years at ${companyName}`,
      );
    });

    it('welcomes a new joiner with their role and team', () => {
      const welcome = items.find((item) => item.kind === 'welcome')!;
      expect(welcome.subject).toMatchObject({
        name: 'Halima Sule',
        jobTitle: 'Sales Executive',
        department: 'Sales',
      });
      expect(welcome.body).toContain('as Sales Executive in Sales');
    });

    it('pushes to the person, and to their department and manager, not everyone', () => {
      const birthday = items.find((item) => item.kind === 'birthday')!;
      const forIt = pushed.filter((p) => p.data?.id === birthday.id);
      expect(forIt).toHaveLength(2);
      expect(forIt[0].to).toEqual([ids['sani.yusuf']]);
      expect(forIt[1].to.sort()).toEqual(
        [ids['musa.danjuma'], ids['chidi.nwosu']].sort(),
      );
      expect(forIt.every((p) => p.route?.endsWith('announcement-detail'))).toBe(
        true,
      );
    });

    it('emails nobody', () => {
      expect(emailed).not.toHaveBeenCalled();
    });

    it('posts each one once, however often it runs', async () => {
      const again = await h
        .get(CelebrationsService)
        .runForCompany(companyId, today);
      expect(again.posted).toBe(0);
      const rows = await h.sql(
        `select id from announcements where company_id = $1 and kind in ('birthday', 'anniversary', 'welcome')`,
        [companyId],
      );
      expect(rows).toHaveLength(3);
    });

    it('keeps a hidden birthday off the birthday list', async () => {
      const res = await h.api('GET', '/api/company/birthdays?windowDays=30', {
        token: tokens['ifeoma.nnaji'],
      });
      expect(res.status).toBe(200);
      const listed = (res.data as { employeeId: string }[]).map(
        (b) => b.employeeId,
      );
      expect(listed).toContain(ids['sani.yusuf']);
      expect(listed).not.toContain(ids['kemi.adeyemi']);
    });
  });

  describe('company values', () => {
    const create = (name: string, value: string) =>
      h.api('POST', '/api/feed/values', {
        token: tokens[name],
        body: { name: value, description: `We live ${value}` },
      });

    it('lets HR add values, without duplicates', async () => {
      expect((await create('ifeoma.nnaji', 'Teamwork')).status).toBe(201);
      expect((await create('ifeoma.nnaji', 'Ownership')).status).toBe(201);
      expect((await create('ifeoma.nnaji', 'teamwork')).status).toBe(400);
      expect((await create('chidi.nwosu', 'Speed')).status).toBe(403);

      const list = await h.api('GET', '/api/feed/values', {
        token: tokens['sani.yusuf'],
      });
      expect(list.status).toBe(200);
      expect((list.data as { name: string }[]).map((v) => v.name)).toEqual([
        'Teamwork',
        'Ownership',
      ]);
    });
  });

  describe('shoutouts', () => {
    let pushed: Pushed[];
    let teamworkId: string;
    let ownershipId: string;
    let first: Item;

    beforeAll(async () => {
      const service = h.get(ShoutoutsService);
      pushed = recordPushes(service);
      (service as unknown as { pusher: unknown }).pusher = {
        createEmployeeNotification: () => Promise.resolve(),
      };
      const values = await h.sql<{ id: string; name: string }>(
        'select id, name from company_values where company_id = $1',
        [companyId],
      );
      teamworkId = values.find((v) => v.name === 'Teamwork')!.id;
      ownershipId = values.find((v) => v.name === 'Ownership')!.id;
    });

    it('posts a shoutout everyone can see, naming the value', async () => {
      const res = await shoutout('kemi.adeyemi', {
        recipientId: ids['tunde.bakare'],
        valueId: teamworkId,
        message: 'Thanks for staying late to fix the <b>stock</b> count.',
      });
      expect(res.status).toBe(201);
      first = res.data as Item;
      expect(first).toMatchObject({
        kind: 'shoutout',
        title: '🙌 Shoutout to Tunde Bakare · Teamwork',
        createdBy: 'Kemi Adeyemi',
        subject: { name: 'Tunde Bakare', department: 'Operations' },
        value: { id: teamworkId, name: 'Teamwork' },
      });
      expect(first.body).toContain('&lt;b&gt;stock&lt;/b&gt;');

      // Sani is in another department and office; shoutouts are for everyone.
      const theirs = await feed('sani.yusuf', '?kind=shoutout');
      expect(theirs.map((item) => item.id)).toContain(first.id);
    });

    it('leaves praise in their feedback that they and their manager see', async () => {
      const [praise] = await h.sql<{
        id: string;
        kind: string;
        type: string;
        sender_id: string;
      }>(
        `select f.id, f.kind, f.type, f.sender_id from performance_feedback f
         join announcements a on a.feedback_id = f.id where a.id = $1`,
        [first.id],
      );
      expect(praise).toMatchObject({
        kind: 'praise',
        type: 'peer',
        sender_id: userIds['kemi.adeyemi'],
      });
      const viewers = await h.sql<{ user_id: string }>(
        'select user_id from performance_feedback_viewers where feedback_id = $1',
        [praise.id],
      );
      expect(viewers.map((v) => v.user_id).sort()).toEqual(
        [userIds['tunde.bakare'], userIds['ngozi.eze']].sort(),
      );
    });

    it('tells the person and their manager', () => {
      const forIt = pushed.filter((p) => p.data?.id === first.id);
      expect(forIt.map((p) => p.to[0]).sort()).toEqual(
        [ids['tunde.bakare'], ids['ngozi.eze']].sort(),
      );
      expect(forIt.find((p) => p.to[0] === ids['tunde.bakare'])?.title).toBe(
        '🙌 You got a shoutout',
      );
    });

    it("doesn't tell the manager twice when they gave it", async () => {
      const res = await shoutout('ngozi.eze', {
        recipientId: ids['amara.okafor'],
        message: 'Great report this week.',
      });
      expect(res.status).toBe(201);
      const forIt = pushed.filter((p) => p.data?.id === res.data.id);
      expect(forIt.map((p) => p.to[0])).toEqual([ids['amara.okafor']]);
      const [praise] = await h.sql<{ type: string }>(
        `select f.type from performance_feedback f
         join announcements a on a.feedback_id = f.id where a.id = $1`,
        [res.data.id],
      );
      expect(praise.type).toBe('manager_to_employee');
    });

    it('refuses yourself, leavers and archived values', async () => {
      expect(
        (
          await shoutout('kemi.adeyemi', {
            recipientId: ids['kemi.adeyemi'],
            message: 'Me!',
          })
        ).status,
      ).toBe(400);

      await h.sql(
        `update employees set employment_status = 'resigned' where id = $1`,
        [ids['bola.ade']],
      );
      expect(
        (
          await shoutout('kemi.adeyemi', {
            recipientId: ids['bola.ade'],
            message: 'Miss you',
          })
        ).status,
      ).toBe(400);

      const archived = await h.api(
        'DELETE',
        `/api/feed/values/${ownershipId}`,
        {
          token: tokens['ifeoma.nnaji'],
        },
      );
      expect(archived.status).toBe(200);
      expect(
        (
          await shoutout('kemi.adeyemi', {
            recipientId: ids['tunde.bakare'],
            valueId: ownershipId,
            message: 'Owned it',
          })
        ).status,
      ).toBe(404);
    });

    it('allows ten a day each', async () => {
      // Ngozi gave one above.
      for (let i = 1; i < 10; i++) {
        const res = await shoutout('ngozi.eze', {
          recipientId: ids['tunde.bakare'],
          message: `Thanks, number ${i}`,
        });
        expect(res.status).toBe(201);
      }
      const eleventh = await shoutout('ngozi.eze', {
        recipientId: ids['tunde.bakare'],
        message: 'One more',
      });
      expect(eleventh.status).toBe(400);
    });

    it("can't be given when the company turns them off", async () => {
      const off = await h.api('PATCH', '/api/feed/settings', {
        token: tokens['ifeoma.nnaji'],
        body: { shoutouts: false },
      });
      expect(off.status).toBe(200);
      const res = await shoutout('kemi.adeyemi', {
        recipientId: ids['tunde.bakare'],
        message: 'Thanks',
      });
      expect(res.status).toBe(403);
      await h.api('PATCH', '/api/feed/settings', {
        token: tokens['ifeoma.nnaji'],
        body: { shoutouts: true },
      });
    });

    it('sums up what someone has been thanked for', async () => {
      const res = await h.api(
        'GET',
        `/api/feed/shoutouts/employee/${ids['tunde.bakare']}`,
        { token: tokens['sani.yusuf'] },
      );
      expect(res.status).toBe(200);
      expect(res.data.total).toBe(10);
      expect(res.data.byValue).toEqual([
        { id: teamworkId, name: 'Teamwork', count: 1 },
      ]);
      expect(res.data.recent).toHaveLength(5);
    });

    it('can be taken back by the giver, and its praise goes with it', async () => {
      const remove = (name: string) =>
        h.api('DELETE', `/api/feed/shoutouts/${first.id}`, {
          token: tokens[name],
        });
      expect((await remove('sani.yusuf')).status).toBe(403);
      expect((await remove('kemi.adeyemi')).status).toBe(200);
      expect(
        await h.sql('select id from announcements where id = $1', [first.id]),
      ).toHaveLength(0);
      expect(
        await h.sql(
          `select id from performance_feedback where recipient_id = $1 and sender_id = $2`,
          [ids['tunde.bakare'], userIds['kemi.adeyemi']],
        ),
      ).toHaveLength(0);
    });

    it('can be removed by HR through the feed, praise and all', async () => {
      const [post] = await h.sql<{ id: string; feedback_id: string }>(
        `select id, feedback_id from announcements
         where kind = 'shoutout' and subject_employee_id = $1 limit 1`,
        [ids['amara.okafor']],
      );
      const res = await h.api('DELETE', `/api/announcement/${post.id}`, {
        token: tokens['ifeoma.nnaji'],
      });
      expect(res.status).toBe(200);
      expect(
        await h.sql('select id from performance_feedback where id = $1', [
          post.feedback_id,
        ]),
      ).toHaveLength(0);
    });
  });
});
