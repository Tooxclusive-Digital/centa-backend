import * as bcrypt from 'bcryptjs';

import { OneOnOneNotifier } from 'src/modules/performance/one-on-ones/one-on-one-notifier.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * One-to-ones: the two people in it change it; HR reads every one, and a
 * manager reads those held by leads under them. Private notes stay private.
 * Booking one emails the report a calendar invite, and both get a
 * reminder 30 minutes before.
 *
 * In the demo company Chidi manages Sani and reports to Ngozi; Zainab runs
 * another team; Ifeoma is an HR manager.
 */
describe('one-to-ones', () => {
  let h: Harness;
  let run: string;
  let meetingId: string;
  const ids: Record<string, string> = {};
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

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const hr = await h.registerCompany('hr_manager');
    await addReferenceData(h, hr.companyId);
    const hrToken = (await h.signIn(hr.email, hr.password)).token!;
    await importDemoEmployees(h, hrToken, run);

    for (const name of [
      'chidi.nwosu',
      'sani.yusuf',
      'ngozi.eze',
      'zainab.bello',
      'ifeoma.nnaji',
    ]) {
      const [row] = await h.sql<{ id: string }>(
        'select id from employees where email = $1',
        [emailOf(name)],
      );
      ids[name] = row.id;
      tokens[name] = await signInAs(name);
    }

    const booked = await h.api('POST', '/api/one-on-ones', {
      token: tokens['chidi.nwosu'],
      body: {
        reportEmployeeId: ids['sani.yusuf'],
        scheduledFor: new Date(Date.now() + 3 * 86_400_000).toISOString(),
      },
    });
    expect(booked.status).toBeLessThan(300);
    meetingId = booked.json.data.id;

    await h.api('PUT', `/api/one-on-ones/${meetingId}/private-note`, {
      token: tokens['sani.yusuf'],
      body: { body: 'Only for me' },
    });
  });
  afterAll(() => h?.stop());

  it('emails the report a calendar invite when it is booked', async () => {
    const [email] = await h.emailsTo(emailOf('sani.yusuf'));
    expect(email?.subject).toMatch(/^One-to-one with Chidi Nwosu/);
    const attachments =
      (email as { attachments?: { filename: string }[] }).attachments ?? [];
    expect(attachments.map((a) => a.filename)).toEqual(['one-to-one.ics']);
  });

  it("shows the lead's manager the meeting, to read only, without private notes", async () => {
    const list = await h.api('GET', '/api/one-on-ones', {
      token: tokens['ngozi.eze'],
    });
    const row = (list.json.data as { id: string; myRole: string }[]).find(
      (m) => m.id === meetingId,
    );
    expect(row?.myRole).toBe('viewer');

    const detail = await h.api('GET', `/api/one-on-ones/${meetingId}`, {
      token: tokens['ngozi.eze'],
    });
    expect(detail.status).toBe(200);
    expect(detail.json.data.canEdit).toBe(false);
    expect(detail.json.data.privateNote).toBe('');

    const add = await h.api('POST', `/api/one-on-ones/${meetingId}/agenda`, {
      token: tokens['ngozi.eze'],
      body: { body: 'From the manager above' },
    });
    expect(add.status).toBe(403);
  });

  it('shows HR every one-to-one', async () => {
    const list = await h.api('GET', '/api/one-on-ones', {
      token: tokens['ifeoma.nnaji'],
    });
    expect(
      (list.json.data as { id: string }[]).some((m) => m.id === meetingId),
    ).toBe(true);
  });

  it('keeps it from a manager in another part of the company', async () => {
    const list = await h.api('GET', '/api/one-on-ones', {
      token: tokens['zainab.bello'],
    });
    expect(
      (list.json.data as { id: string }[]).some((m) => m.id === meetingId),
    ).toBe(false);
    const detail = await h.api('GET', `/api/one-on-ones/${meetingId}`, {
      token: tokens['zainab.bello'],
    });
    expect(detail.status).toBe(403);
  });

  it("shows on the manager's My team, under what's coming up", async () => {
    type Row = { kind: string; meetingId?: string; employeeId: string };
    const team = await h.api('GET', '/api/team/overview?include=one_on_ones', {
      token: tokens['chidi.nwosu'],
    });
    const item = (team.json.data.comingUp as Row[]).find(
      (row) => row.kind === 'one_on_one',
    );
    expect(item?.meetingId).toBe(meetingId);
    expect(item?.employeeId).toBe(ids['sani.yusuf']);

    // Only for clients that ask: the 2.0 app can't show them.
    const plain = await h.api('GET', '/api/team/overview', {
      token: tokens['chidi.nwosu'],
    });
    expect(
      (plain.json.data.comingUp as Row[]).some(
        (row) => row.kind === 'one_on_one',
      ),
    ).toBe(false);
  });

  it('reminds both people 30 minutes before it starts', async () => {
    // On a five-minute mark two days out, so one run picks it up.
    const step = 5 * 60_000;
    const at = Math.ceil((Date.now() + 2 * 86_400_000) / step) * step;
    const booked = await h.api('POST', '/api/one-on-ones', {
      token: tokens['chidi.nwosu'],
      body: {
        reportEmployeeId: ids['sani.yusuf'],
        scheduledFor: new Date(at).toISOString(),
      },
    });
    expect(booked.status).toBeLessThan(300);

    // Emails send before the run returns. Other runs may share the
    // database, so count this run's people's emails, not meetings.
    const reminders = async (name: string) =>
      (await h.emailsTo(emailOf(name)))
        .map((e) => String(e.subject))
        .filter((subject) => subject.startsWith('In 30 minutes'));
    const notifier = h.get(OneOnOneNotifier);

    // A run 40 minutes before is too early.
    await notifier.remindStartingSoon(new Date(at - 40 * 60_000));
    expect(await reminders('sani.yusuf')).toEqual([]);

    // The run 30 minutes before tells both of them, once.
    await notifier.remindStartingSoon(new Date(at - 30 * 60_000));
    for (const [to, other] of [
      ['sani.yusuf', 'Chidi Nwosu'],
      ['chidi.nwosu', 'Sani Yusuf'],
    ]) {
      const sent = await reminders(to);
      expect(sent).toHaveLength(1);
      expect(sent[0]).toMatch(
        new RegExp(
          `^In 30 minutes: one-to-one with ${other} at \\d\\d:\\d\\d$`,
        ),
      );
    }
  });

  it('still lets the two people in it change it', async () => {
    const detail = await h.api('GET', `/api/one-on-ones/${meetingId}`, {
      token: tokens['sani.yusuf'],
    });
    expect(detail.json.data.canEdit).toBe(true);
    expect(detail.json.data.privateNote).toBe('Only for me');
  });
});
