import * as bcrypt from 'bcryptjs';

import { CertificatesService } from 'src/modules/learning/certificates.service';
import { CourseLibrary } from 'src/modules/learning/course-library.service';
import { editionOf, markedQuestions } from 'src/modules/learning/lessons';
import {
  type LearningNotice,
  LearningNoticesService,
} from 'src/modules/learning/learning-notices.service';
import { LearningRemindersService } from 'src/modules/learning/learning-reminders.service';
import { addDays, today } from 'src/modules/learning/progress';

import { COURSES } from '../../courses';
import { courseSql } from '../../courses/sql';
import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Learn: courses Centa writes, that HR assigns and people take a lesson at a
 * time. From the demo company: Kemi and Bola in Finance, Sani in Logistics
 * and Musa, who has left. The company's owner is the HR manager.
 */
describe('learning', () => {
  const slug = 'salescenta-till';
  const course = COURSES.find((c) => c.slug === slug)!;
  const codes = course.lessons.map((lesson) => lesson.code);

  let h: Harness;
  let companyId: string;
  const ids: Record<string, string> = {};
  const roles: Record<string, string> = {};
  const tokens: Record<string, string> = {};
  let run: string;
  const told: { to: string[]; notice: LearningNotice }[] = [];

  const call =
    (method: string) => (who: string, path: string, body?: unknown) =>
      h.api(method, `/api/learning${path}`, { token: tokens[who], body });
  const get = call('GET');
  const post = call('POST');
  const put = call('PUT');
  const del = call('DELETE');

  const terms = { dueDays: 14, remind: true, askAgain: true };
  const assign = (who: string, on: string | string[], body: object) =>
    post(who, '/assignments', { slugs: [on].flat(), ...body });
  const personOn = async (name: string, on = slug) => {
    const { data } = await get('hr', `/courses/${on}/people`);
    return data.people.find(
      (p: { employeeId: string }) => p.employeeId === ids[name],
    );
  };
  const rightChoice = (code: string, index: number) => {
    const lesson = course.lessons.find((l) => l.code === code)!;
    return markedQuestions(lesson)[index];
  };
  async function take(who: string, code: string) {
    for (const index of [0, 1]) {
      const question = rightChoice(code, index);
      const res = await post(who, `/my/${slug}/lessons/${code}/answers`, {
        question: question.id,
        choice: question.right,
      });
      expect(res.data).toEqual({ right: true, text: question.why });
    }
    return post(who, `/my/${slug}/lessons/${code}/finish`);
  }

  beforeAll(async () => {
    h = await startApp();
    // Published as Centa publishes them: with the SQL in sql/courses.
    for (const [i, one] of COURSES.entries()) {
      await h.sql(courseSql(one, i + 1));
    }
    await h.get(CourseLibrary).refresh();
    jest
      .spyOn(h.get(LearningNoticesService), 'tell')
      .mockImplementation((_company, to, notice) => {
        if (to.length) told.push({ to, notice });
        return Promise.resolve();
      });
    // CI has no Chromium to make the PDF with; what goes in it is checked.
    jest
      .spyOn(h.get(CertificatesService), 'render')
      .mockImplementation((html) => Promise.resolve(Buffer.from(html)));
    run = h.unique();
    const owner = await h.registerCompany('hr_manager');
    companyId = owner.companyId;
    await addReferenceData(h, companyId);
    tokens.hr = (await h.signIn(owner.email, owner.password)).token!;
    await importDemoEmployees(h, tokens.hr, run);
    await h.sql(
      `update employees set employment_status = 'active' where company_id = $1`,
      [companyId],
    );
    await h.sql(
      `update employees set employment_status = 'terminated' where email = $1`,
      [`musa.danjuma@${run}.example.com`],
    );
    const password = await bcrypt.hash('Password123!', 10);
    for (const name of [
      'kemi.adeyemi',
      'bola.ade',
      'sani.yusuf',
      'musa.danjuma',
    ]) {
      const email = `${name}@${run}.example.com`;
      const [row] = await h.sql<{ id: string; job_role_id: string }>(
        'select id, job_role_id from employees where email = $1',
        [email],
      );
      ids[name] = row.id;
      roles[name] = row.job_role_id;
      if (name === 'musa.danjuma') continue;
      await h.sql('update users set password = $1 where email = $2', [
        password,
        email,
      ]);
      tokens[name] = (await h.signIn(email, 'Password123!')).token!;
    }
  });

  afterAll(() => h?.stop());

  it('shows HR the library, and nobody else', async () => {
    const res = await get('hr', '/courses');
    expect(res.status).toBe(200);
    expect(res.data).toHaveLength(COURSES.length);
    expect(res.data[0]).toMatchObject({
      slug: 'salescenta-sales',
      lessons: 13,
      assigned: 0,
      rulesToFill: 9,
    });

    for (const path of [
      '/courses',
      '/audience',
      '/report',
      `/courses/${slug}`,
      `/courses/${slug}/people`,
      `/courses/${slug}/rules`,
      `/courses/${slug}/lessons/T-01`,
      `/courses/${slug}/certificates`,
    ]) {
      expect((await get('kemi.adeyemi', path)).status).toBe(403);
    }
    expect(
      (
        await assign('kemi.adeyemi', slug, {
          audience: 'everyone',
          ...terms,
        })
      ).status,
    ).toBe(403);
  });

  it('counts who each choice reaches, without leavers', async () => {
    const { data } = await get('hr', '/audience');
    const [{ n }] = await h.sql<{ n: number }>(
      `select count(*)::int n from employees where company_id = $1
       and employment_status = 'active'`,
      [companyId],
    );
    expect(data.everyone).toBe(n);
    const role = data.roles.find(
      (r: { id: string }) => r.id === roles['kemi.adeyemi'],
    );
    expect(role.people).toBeGreaterThanOrEqual(1);
  });

  it('refuses an assignment that makes no sense', async () => {
    const people = { audience: 'people', employeeIds: [ids['kemi.adeyemi']] };
    const people14 = { ...people, ...terms };
    const bad: object[] = [
      { audience: 'everyone', remind: true, askAgain: true },
      { audience: 'everyone', ...terms, dueOn: '2030-01-01' },
      { ...people, remind: true, askAgain: true, dueOn: '2020-01-01' },
      { audience: 'roles', jobRoleIds: [], ...terms },
      { audience: 'people', employeeIds: [], ...terms },
    ];
    for (const body of bad) {
      expect((await assign('hr', slug, body)).status).toBe(400);
    }
    const leaver = await assign('hr', slug, {
      audience: 'people',
      employeeIds: [ids['musa.danjuma']],
      ...terms,
    });
    expect(leaver.status).toBe(404);
    const unknown = await assign('hr', 'nope', {
      audience: 'everyone',
      ...terms,
    });
    expect(unknown.status).toBe(404);
    // Nothing is given if one of the courses isn't there.
    const half = await assign('hr', [slug, 'nope'], people14);
    expect(half.status).toBe(404);
    expect((await assign('hr', [], people14)).status).toBe(400);
    expect((await personOn('kemi.adeyemi')) ?? null).toBeNull();
  });

  it('assigns to people chosen, tells them once, and skips repeats', async () => {
    told.length = 0;
    const body = {
      audience: 'people',
      employeeIds: [ids['kemi.adeyemi'], ids['bola.ade']],
      ...terms,
    };
    const first = await assign('hr', slug, body);
    expect(first.status).toBe(201);
    expect(first.data).toEqual({ assigned: 2, already: 0 });
    expect(told).toHaveLength(1);
    expect(told[0].to.sort()).toEqual(
      [ids['kemi.adeyemi'], ids['bola.ade']].sort(),
    );
    expect(told[0].notice.title).toBe('New course: SalesCenta: Till');

    const again = await assign('hr', slug, body);
    expect(again.data).toEqual({ assigned: 0, already: 2 });
    expect(told).toHaveLength(1);

    const mine = await get('kemi.adeyemi', '/my');
    expect(mine.data).toHaveLength(1);
    expect(mine.data[0]).toMatchObject({
      slug,
      status: 'not_started',
      done: 0,
      total: 9,
      dueOn: addDays(today(), 14),
      next: { code: 'T-01' },
    });
    expect((await get('sani.yusuf', '/my')).data).toEqual([]);
    expect((await get('sani.yusuf', `/my/${slug}`)).status).toBe(404);
    expect((await get('sani.yusuf', `/my/${slug}/lessons/T-01`)).status).toBe(
      404,
    );
  });

  it('fills in company rules, shown to staff in the lesson', async () => {
    const before = await get('hr', `/courses/${slug}/rules`);
    expect(before.data.map((l: { code: string }) => l.code)).toEqual([
      'T-01',
      'T-03',
      'T-05',
      'T-08',
      'T-09',
    ]);
    expect(before.data.every((l: { filled: boolean }) => !l.filled)).toBe(true);

    const saved = await put('hr', `/courses/${slug}/rules`, {
      lessons: [
        {
          code: 'T-09',
          values: {
            return_days: ' 7 ',
            cash_limit: '10,000',
            approver: 'Sales Lead',
            nonsense: 'ignored',
          },
        },
        { code: 'T-08', values: { banked_by: '' } },
      ],
    });
    expect(saved.status).toBe(200);
    expect(saved.data.changed).toEqual(['T-09']);

    const lesson = await get('kemi.adeyemi', `/my/${slug}/lessons/T-09`);
    const rules = lesson.data.slides.find(
      (s: { kind: string }) => s.kind === 'rules',
    );
    expect(rules.missing).toBe(false);
    expect(rules.lines[0][1]).toMatchObject({
      key: 'return_days',
      value: '7',
    });
    expect(JSON.stringify(lesson.data)).not.toContain('nonsense');

    const none = await put('hr', `/courses/${slug}/rules`, {
      lessons: [{ code: 'T-02', values: {} }],
    });
    expect(none.status).toBe(400);
  });

  it('never sends the answers to someone taking a lesson', async () => {
    const { data } = await get('kemi.adeyemi', `/my/${slug}/lessons/T-01`);
    expect(data.questions).toHaveLength(2);
    for (const question of data.questions) {
      expect(Object.keys(question).sort()).toEqual([
        'answered',
        'ask',
        'id',
        'options',
      ]);
      expect(question.answered).toBeNull();
    }
    const preview = await get('hr', `/courses/${slug}/lessons/T-01`);
    expect(preview.data.questions[0].right).toEqual(expect.any(Number));
  });

  it('needs both questions right, and remembers the first try', async () => {
    const path = `/my/${slug}/lessons/T-01`;
    const [one, two] = [rightChoice('T-01', 0), rightChoice('T-01', 1)];

    const wrong = await post('kemi.adeyemi', `${path}/answers`, {
      question: one.id,
      choice: (one.right + 1) % 3,
    });
    expect(wrong.data).toEqual({ right: false, text: one.hint });
    expect((await post('kemi.adeyemi', `${path}/finish`)).status).toBe(400);
    expect((await get('kemi.adeyemi', '/my')).data[0].status).toBe(
      'in_progress',
    );

    await post('kemi.adeyemi', `${path}/answers`, {
      question: one.id,
      choice: one.right,
    });
    const half = await get('kemi.adeyemi', path);
    expect(half.data.questions[0].answered).toEqual({
      choice: one.right,
      why: one.why,
    });
    expect(half.data.questions[1].answered).toBeNull();
    expect((await post('kemi.adeyemi', `${path}/finish`)).status).toBe(400);

    await post('kemi.adeyemi', `${path}/answers`, {
      question: two.id,
      choice: two.right,
    });
    const done = await post('kemi.adeyemi', `${path}/finish`);
    expect(done.status).toBe(201);
    expect(done.data).toMatchObject({
      done: 1,
      finishedNow: false,
      next: { code: 'T-02' },
    });

    expect(await personOn('kemi.adeyemi')).toMatchObject({
      done: 1,
      answered: 2,
      rightFirstTime: 1,
      status: 'in_progress',
    });
    const { data } = await get('hr', `/courses/${slug}/people`);
    expect(data.missed).toEqual([
      { code: 'T-01', ask: one.ask, answered: 1, wrong: 1 },
    ]);

    // Going over it again changes nothing.
    await post('kemi.adeyemi', `${path}/answers`, {
      question: two.id,
      choice: (two.right + 1) % 3,
    });
    expect(await personOn('kemi.adeyemi')).toMatchObject({
      done: 1,
      rightFirstTime: 1,
    });

    for (const bad of [
      { question: 'T-02.1', choice: 0 },
      { question: one.id, choice: 7 },
    ]) {
      const res = await post('kemi.adeyemi', `${path}/answers`, bad);
      expect([400, 404]).toContain(res.status);
    }
  });

  it('gives a certificate for the whole course, and not before', async () => {
    const path = `/api/learning/my/${slug}/certificate`;
    expect((await h.download(path, tokens['kemi.adeyemi'])).status).toBe(404);

    let last: Awaited<ReturnType<typeof take>> | undefined;
    for (const code of codes.slice(1)) last = await take('kemi.adeyemi', code);
    expect(last!.data).toMatchObject({
      status: 'finished',
      done: 9,
      finishedNow: true,
      hasCertificate: true,
      next: null,
    });

    const pdf = await h.download(path, tokens['kemi.adeyemi']);
    expect(pdf.status).toBe(200);
    expect(pdf.contentType).toBe('application/pdf');
    expect(pdf.disposition).toMatch(
      /certificate-salescenta-till-CL-\w{8}\.pdf/,
    );
    const [page] = pdf.body.toString().match(/<section>.*<\/section>/s)!;
    expect(page).toContain('Kemi Adeyemi');
    expect(page).toContain('SalesCenta: Till');

    const all = await h.download(
      `/api/learning/courses/${slug}/certificates`,
      tokens.hr,
    );
    expect(all.status).toBe(200);
    const bola = await h.download(
      `/api/learning/courses/${slug}/certificates?employeeId=${ids['bola.ade']}`,
      tokens.hr,
    );
    expect(bola.status).toBe(404);
  });

  it('asks again only for the lesson whose rules changed', async () => {
    const reminders = h.get(LearningRemindersService);
    await put('hr', `/courses/${slug}/rules`, {
      lessons: [
        {
          code: 'T-09',
          values: {
            return_days: '14',
            cash_limit: '10,000',
            approver: 'Sales Lead',
          },
        },
      ],
    });
    expect(await personOn('kemi.adeyemi')).toMatchObject({
      status: 'changed',
      done: 8,
      hasCertificate: true,
    });

    told.length = 0;
    await reminders.runForCompany(companyId);
    await reminders.runForCompany(companyId);
    const hers = told.filter((t) => t.to.includes(ids['kemi.adeyemi']));
    expect(hers.map((t) => t.notice.title)).toEqual([
      'A lesson has changed in SalesCenta: Till',
    ]);

    const lesson = await get('kemi.adeyemi', `/my/${slug}/lessons/T-09`);
    expect(lesson.data).toMatchObject({ changed: true, done: false });
    expect(lesson.data.questions[0].answered).toBeNull();
    expect(
      (await post('kemi.adeyemi', `/my/${slug}/lessons/T-09/finish`)).status,
    ).toBe(400);
    const redone = await take('kemi.adeyemi', 'T-09');
    expect(redone.data).toMatchObject({
      status: 'finished',
      finishedNow: false,
    });

    // Saving the same words again isn't a change.
    const same = await put('hr', `/courses/${slug}/rules`, {
      lessons: [
        {
          code: 'T-09',
          values: {
            return_days: '14',
            cash_limit: '10,000',
            approver: 'Sales Lead',
          },
        },
      ],
    });
    expect(same.data.changed).toEqual([]);
    expect((await personOn('kemi.adeyemi')).status).toBe('finished');
  });

  it('keeps adding people to a role, and stops when told to', async () => {
    const other = 'salescenta-inventory';
    const role = roles['sani.yusuf'];
    const res = await assign('hr', other, {
      audience: 'roles',
      jobRoleIds: [role],
      ...terms,
    });
    expect(res.data.assigned).toBeGreaterThanOrEqual(1);
    expect((await get('sani.yusuf', '/my')).data[0].slug).toBe(other);
    expect((await personOn('bola.ade', other)) ?? null).toBeNull();

    // Bola moves into the role, and has it the next time they look.
    await h.sql('update employees set job_role_id = $1 where id = $2', [
      role,
      ids['bola.ade'],
    ]);
    const bola = await get('bola.ade', '/my');
    expect(bola.data.map((c: { slug: string }) => c.slug).sort()).toEqual([
      other,
      slug,
    ]);

    // Taken off by HR, they aren't put back.
    const off = await del('hr', `/courses/${other}/people/${ids['bola.ade']}`);
    expect(off.status).toBe(200);
    expect((await get('bola.ade', '/my')).data).toHaveLength(1);
    // Unless HR assigns it to them again.
    const back = await assign('hr', other, {
      audience: 'people',
      employeeIds: [ids['bola.ade']],
      ...terms,
    });
    expect(back.data).toEqual({ assigned: 1, already: 0 });

    const { data } = await get('hr', `/courses/${other}`);
    expect(data.standing).toHaveLength(1);
    const ended = await del('hr', `/assignments/${data.standing[0].id}`);
    expect(ended.status).toBe(200);
    await h.sql('update employees set job_role_id = $1 where id = $2', [
      role,
      ids['kemi.adeyemi'],
    ]);
    expect((await get('kemi.adeyemi', '/my')).data).toHaveLength(1);
    expect((await get('sani.yusuf', '/my')).data).toHaveLength(1);
  });

  it('waits for a new starter’s first day', async () => {
    const other = 'salescenta-sales';
    await h.sql(
      'update employees set employment_start_date = $1 where id = $2',
      [addDays(today(), 7), ids['sani.yusuf']],
    );
    await assign('hr', other, {
      audience: 'everyone',
      ...terms,
    });
    expect((await personOn('sani.yusuf', other)) ?? null).toBeNull();
    await h.sql(
      'update employees set employment_start_date = $1 where id = $2',
      [today(), ids['sani.yusuf']],
    );
    expect(await personOn('sani.yusuf', other)).toMatchObject({
      status: 'not_started',
      dueOn: addDays(today(), 14),
    });
    expect((await personOn('musa.danjuma', other)) ?? null).toBeNull();
  });

  it('reminds before the date, then weekly while late, once each', async () => {
    const reminders = h.get(LearningRemindersService);
    const forBola = async (day: string) => {
      told.length = 0;
      await reminders.runForCompany(companyId, day);
      await reminders.runForCompany(companyId, day);
      return told
        .filter((t) => t.to.includes(ids['bola.ade']))
        .filter((t) => t.notice.courseSlug === slug)
        .map((t) => t.notice.title);
    };
    const due = addDays(today(), 14);
    expect(await forBola(addDays(due, -4))).toEqual([]);
    expect(await forBola(addDays(due, -3))).toHaveLength(1);
    expect(await forBola(addDays(due, -1))).toEqual([]);
    // Lateness is worked out from today's date, so move theirs back.
    await h.sql(
      `update learning_enrolments set due_on = $1
       where employee_id = $2 and course_slug = $3`,
      [addDays(today(), -1), ids['bola.ade'], slug],
    );
    expect(await forBola(today())).toEqual(['SalesCenta: Till is late']);
    expect(await forBola(addDays(today(), 6))).toEqual([]);
    expect(await forBola(addDays(today(), 7))).toHaveLength(1);
    expect((await personOn('bola.ade')).status).toBe('late');
  });

  it('lets HR remind someone once a day', async () => {
    told.length = 0;
    const body = { employeeIds: [ids['bola.ade'], ids['kemi.adeyemi']] };
    const first = await post('hr', `/courses/${slug}/remind`, body);
    // Kemi has finished, so only Bola is reminded.
    expect(first.data).toEqual({ reminded: 1 });
    expect(told[0]).toMatchObject({
      to: [ids['bola.ade']],
      notice: { title: 'Reminder: SalesCenta: Till' },
    });
    expect((await personOn('bola.ade')).remindedToday).toBe(true);
    const second = await post('hr', `/courses/${slug}/remind`, body);
    expect(second.status).toBe(400);
  });

  it('reports every course, and keeps companies apart', async () => {
    const report = await get('hr', '/report');
    expect(
      new Set(
        report.data.map((r: { course: { slug: string } }) => r.course.slug),
      ),
    ).toEqual(new Set([slug, 'salescenta-inventory', 'salescenta-sales']));

    const other = await h.registerCompany('hr_manager');
    tokens.other = (await h.signIn(other.email, other.password)).token!;
    expect((await get('other', '/report')).data).toEqual([]);
    expect(
      (
        await assign('other', slug, {
          audience: 'people',
          employeeIds: [ids['bola.ade']],
          ...terms,
        })
      ).status,
    ).toBe(404);
    expect(
      (
        await assign('other', slug, {
          audience: 'roles',
          jobRoleIds: [roles['sani.yusuf']],
          ...terms,
        })
      ).status,
    ).toBe(404);
    expect(
      (await del('other', `/courses/${slug}/people/${ids['bola.ade']}`)).status,
    ).toBe(404);
    const rules = await get('other', `/courses/${slug}/rules`);
    expect(rules.data.every((l: { filled: boolean }) => !l.filled)).toBe(true);
  });

  describe('courses staff start themselves', () => {
    const lead = 'salescenta-sales-lead';
    const openTo = async (who: string) =>
      (await get(who, '/my/open')).data.map((c: { slug: string }) => c.slug);
    const inLibrary = async () =>
      (await get('hr', '/courses')).data.find(
        (c: { slug: string }) => c.slug === lead,
      );
    const mineOn = async (who: string) =>
      (await get(who, '/my')).data.find(
        (c: { slug: string }) => c.slug === lead,
      );

    it('only offers what HR has opened', async () => {
      expect(await openTo('bola.ade')).toEqual([]);
      expect((await post('bola.ade', `/my/${lead}`)).status).toBe(404);
      expect(
        (await put('bola.ade', `/courses/${lead}/open`, { open: true })).status,
      ).toBe(403);
      expect(
        (await put('hr', `/courses/${lead}/open`, { open: 'yes' })).status,
      ).toBe(400);
      expect(
        (await put('hr', '/courses/nope/open', { open: true })).status,
      ).toBe(404);

      for (let i = 0; i < 2; i++) {
        const res = await put('hr', `/courses/${lead}/open`, { open: true });
        expect(res.status).toBe(200);
        expect(res.data).toEqual({ open: true });
      }
      expect(await inLibrary()).toMatchObject({ open: true, selfAssigned: 0 });
      const { data } = await get('hr', `/courses/${lead}`);
      expect(data.open).toBe(true);
      // It isn't an assignment that adds people.
      expect(data.standing).toEqual([]);

      const [offered] = (await get('bola.ade', '/my/open')).data;
      expect(offered).toMatchObject({
        slug: lead,
        category: 'Sales',
        lessons: COURSES.find((c) => c.slug === lead)!.lessons.length,
        picture: expect.any(Object),
        first: { code: expect.any(String), title: expect.any(String) },
      });
      // Nobody has it until they start it, and other companies can't see it.
      expect(await mineOn('bola.ade')).toBeUndefined();
      expect((await get('other', '/courses')).data[0].open).toBe(false);
    });

    it('starts one with no date, and never calls it late', async () => {
      told.length = 0;
      for (let i = 0; i < 2; i++) {
        const res = await post('bola.ade', `/my/${lead}`);
        expect(res.status).toBe(201);
        expect(res.data).toMatchObject({
          slug: lead,
          status: 'not_started',
          dueOn: null,
          selfAssigned: true,
        });
      }
      await post('sani.yusuf', `/my/${lead}`);
      expect(await openTo('bola.ade')).not.toContain(lead);
      // Their own idea, so there's nothing to tell them.
      expect(told).toEqual([]);
      expect(await personOn('bola.ade', lead)).toMatchObject({
        status: 'not_started',
        dueOn: null,
        selfAssigned: true,
      });
      expect(await inLibrary()).toMatchObject({
        assigned: 0,
        selfAssigned: 2,
        late: 0,
      });

      const reminders = h.get(LearningRemindersService);
      for (const days of [0, 11, 14, 60]) {
        await reminders.runForCompany(companyId, addDays(today(), days));
      }
      expect(told.filter((t) => t.notice.courseSlug === lead)).toEqual([]);
    });

    it('is only chased by name', async () => {
      const everyone = await post('hr', `/courses/${lead}/remind`, {});
      expect(everyone.status).toBe(400);
      told.length = 0;
      const named = await post('hr', `/courses/${lead}/remind`, {
        employeeIds: [ids['bola.ade']],
      });
      expect(named.data).toEqual({ reminded: 1 });
      expect(told[0].notice.body).toMatch(/^0 of \d+ lessons done\.$/);
    });

    it('gets a date once HR assigns it', async () => {
      told.length = 0;
      const byName = await assign('hr', lead, {
        audience: 'people',
        employeeIds: [ids['bola.ade']],
        ...terms,
      });
      expect(byName.data).toEqual({ assigned: 1, already: 0 });
      expect(told[0].to).toEqual([ids['bola.ade']]);
      expect(await mineOn('bola.ade')).toMatchObject({
        dueOn: addDays(today(), 14),
        selfAssigned: false,
      });

      // The same when a role they move into has it.
      const [{ id: role }] = await h.sql<{ id: string }>(
        `select id from job_roles where company_id = $1 and id not in (
           select job_role_id from employees
           where company_id = $1 and job_role_id is not null
         ) limit 1`,
        [companyId],
      );
      await assign('hr', lead, {
        audience: 'roles',
        jobRoleIds: [role],
        ...terms,
        dueDays: 30,
      });
      expect((await mineOn('sani.yusuf')).selfAssigned).toBe(true);
      await h.sql('update employees set job_role_id = $1 where id = $2', [
        role,
        ids['sani.yusuf'],
      ]);
      expect(await mineOn('sani.yusuf')).toMatchObject({
        dueOn: addDays(today(), 30),
        selfAssigned: false,
      });
      // Bola was given it by name, and keeps that date.
      expect((await mineOn('bola.ade')).dueOn).toBe(addDays(today(), 14));
      expect(await inLibrary()).toMatchObject({ assigned: 2, selfAssigned: 0 });
    });

    it('can be closed, and whoever has started keeps it', async () => {
      await post('kemi.adeyemi', `/my/${lead}`);
      const off = await del(
        'hr',
        `/courses/${lead}/people/${ids['kemi.adeyemi']}`,
      );
      expect(off.status).toBe(200);
      // Taken off, they can still choose it again.
      expect(await openTo('kemi.adeyemi')).toEqual([lead]);
      expect((await post('kemi.adeyemi', `/my/${lead}`)).status).toBe(201);

      const res = await put('hr', `/courses/${lead}/open`, { open: false });
      expect(res.data).toEqual({ open: false });
      expect(await inLibrary()).toMatchObject({ open: false, selfAssigned: 1 });
      expect(await mineOn('kemi.adeyemi')).toMatchObject({
        selfAssigned: true,
      });
      await del('hr', `/courses/${lead}/people/${ids['kemi.adeyemi']}`);
      expect(await openTo('kemi.adeyemi')).toEqual([]);
      expect((await post('kemi.adeyemi', `/my/${lead}`)).status).toBe(404);
    });
  });

  it('gives several courses at once, and says so once', async () => {
    const both = ['salescenta-inventory', 'salescenta-sales-lead'];
    // Kemi has had neither for now; Bola has both already.
    for (const on of both) {
      await del('hr', `/courses/${on}/people/${ids['kemi.adeyemi']}`);
    }
    told.length = 0;
    const res = await assign('hr', [...both, both[0]], {
      audience: 'people',
      employeeIds: [ids['kemi.adeyemi'], ids['bola.ade']],
      ...terms,
    });
    expect(res.data).toEqual({ assigned: 1, already: 1 });
    expect(told).toEqual([
      {
        to: [ids['kemi.adeyemi']],
        notice: {
          title: '2 new courses',
          body: expect.stringMatching(
            /^SalesCenta: Inventory, SalesCenta: Sales Lead\. Finish by /,
          ),
          courseSlug: both[0],
        },
      },
    ]);
    for (const on of both) {
      expect(await personOn('kemi.adeyemi', on)).toMatchObject({
        dueOn: addDays(today(), 14),
        selfAssigned: false,
      });
    }
  });

  it('gives certificates only while HR wants them', async () => {
    const other = 'salescenta-inventory';
    const setting = (who: string, on: unknown) =>
      put(who, `/courses/${other}/certificates`, { on });
    const isOn = async () =>
      (await get('hr', `/courses/${other}`)).data.certificates;
    const hasOne = async (name: string) =>
      (await personOn(name, other)).hasCertificate;
    // Every lesson but the last is done, straight in the database.
    const [last, ...rest] = [
      ...COURSES.find((c) => c.slug === other)!.lessons,
    ].reverse();
    const finish = async (name: string) => {
      const [{ id }] = await h.sql<{ id: string }>(
        `select id from learning_enrolments
         where employee_id = $1 and course_slug = $2`,
        [ids[name], other],
      );
      for (const lesson of rest) {
        await h.sql(
          `insert into learning_progress (enrolment_id, lesson_code, edition)
           values ($1, $2, $3)`,
          [id, lesson.code, editionOf(lesson)],
        );
      }
      for (const question of markedQuestions(last)) {
        await post(name, `/my/${other}/lessons/${last.code}/answers`, {
          question: question.id,
          choice: question.right,
        });
      }
      return post(name, `/my/${other}/lessons/${last.code}/finish`);
    };

    expect(await isOn()).toBe(true);
    expect((await setting('bola.ade', false)).status).toBe(403);
    expect((await setting('hr', 'no')).status).toBe(400);
    expect((await finish('bola.ade')).data).toMatchObject({
      status: 'finished',
      finishedNow: true,
      hasCertificate: true,
    });

    expect((await setting('hr', false)).data).toEqual({ on: false });
    expect(await isOn()).toBe(false);
    // For this course, and this company.
    expect((await get('hr', `/courses/${slug}`)).data.certificates).toBe(true);
    expect((await get('other', `/courses/${other}`)).data.certificates).toBe(
      true,
    );
    expect((await finish('kemi.adeyemi')).data).toMatchObject({
      status: 'finished',
      finishedNow: true,
      hasCertificate: false,
    });
    const path = `/api/learning/my/${other}/certificate`;
    expect((await h.download(path, tokens['kemi.adeyemi'])).status).toBe(404);
    expect(await hasOne('bola.ade')).toBe(true);

    // Back on, whoever finished in between gets theirs.
    await setting('hr', true);
    expect(await hasOne('kemi.adeyemi')).toBe(true);
    expect((await h.download(path, tokens['kemi.adeyemi'])).status).toBe(200);
    expect(await hasOne('sani.yusuf')).toBe(false);
  });

  it('sends a course suggestion to us', async () => {
    const res = await post('hr', '/suggestions', {
      message: 'Handling customer complaints',
    });
    expect(res.status).toBe(201);
    const [{ n }] = await h.sql<{ n: number }>(
      'select count(*)::int n from learning_suggestions where company_id = $1',
      [companyId],
    );
    expect(n).toBe(1);
  });

  it('shows a course once it is published, and hides it once retired', async () => {
    const library = h.get(CourseLibrary);
    const later = { ...course, slug: `published-later-${run}` };
    const slugs = async () =>
      (await get('hr', '/courses')).data.map((c: { slug: string }) => c.slug);
    const revisions = () =>
      h.sql<{ revision: number }>(
        `select revision from learning_course_revisions
         where slug = $1 order by revision`,
        [later.slug],
      );

    await h.sql(courseSql(later, 99));
    await library.refresh();
    expect(await slugs()).toEqual([...COURSES.map((c) => c.slug), later.slug]);

    // The same again changes nothing; a change is a new revision.
    await h.sql(courseSql(later, 99));
    expect(await revisions()).toEqual([{ revision: 1 }]);
    await h.sql(courseSql({ ...later, title: 'Till basics, again' }, 99));
    expect(await revisions()).toEqual([{ revision: 1 }, { revision: 2 }]);
    await library.refresh();
    expect(library.find(later.slug)?.title).toBe('Till basics, again');

    // Broken by hand, it isn't shown: the version before stays.
    await h.sql(
      `update learning_courses set content = content - 'lessons' where slug = $1`,
      [later.slug],
    );
    await library.refresh();
    expect(library.find(later.slug)?.title).toBe('Till basics, again');

    await h.sql(
      `update learning_courses set status = 'retired' where slug = $1`,
      [later.slug],
    );
    await library.refresh();
    expect(await slugs()).not.toContain(later.slug);
    expect((await get('hr', `/courses/${later.slug}`)).status).toBe(404);

    for (const table of ['learning_courses', 'learning_course_revisions']) {
      await h.sql(`delete from ${table} where slug = $1`, [later.slug]);
    }
  });
});
