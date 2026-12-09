import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';
import { ReportService } from 'src/modules/time/report/report.service';

/** A yyyy-MM-dd key moved by whole days. */
const addDays = (key: string, days: number) => {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/*
 * The dashboard home's two cards. The company is in Lagos (UTC+1), with the
 * default 09:00 start and 10 minutes' tolerance.
 *
 * "Not in today", on fixed past days:
 *   Tuesday 10 Nov, no rota:  Amara clocked in, Sani on leave, Tunde nothing
 *   Thursday 12 Nov, a rota:  only Tunde, on a 12:00 shift with 30 minutes
 *   Saturday 14 Nov, no rota: a weekend
 *
 * "On leave" (the company summary), around the real today.
 */
describe('who is off and who is not in today', () => {
  let h: Harness;
  let token: string;
  let companyId: string;
  const ids: Record<string, string> = {};
  let leaveTypeId: string;

  const at = (iso: string) =>
    h.get(ReportService).getNotInToday(companyId, new Date(iso));
  const reasonOf = (result: Awaited<ReturnType<typeof at>>, name: string) =>
    result.rows.find((r) => r.employeeId === ids[name])?.reason ?? null;

  const leave = (name: string, start: string, end: string) =>
    h.sql(
      `insert into leave_requests (company_id, employee_id, leave_type_id, start_date, end_date, status, total_days)
       values ($1, $2, $3, $4, $5, 'approved', 1)`,
      [companyId, ids[name], leaveTypeId, start, end],
    );

  beforeAll(async () => {
    h = await startApp();
    const run = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    token = (await h.signIn(company.email, company.password)).token!;
    await importDemoEmployees(h, token, run);

    for (const name of [
      'Amara',
      'Tunde',
      'Sani',
      'Musa',
      'Yemi',
      'Ngozi',
      'Zainab',
      'Ifeoma',
    ]) {
      const [row] = await h.sql<{ id: string }>(
        'select id from employees where company_id = $1 and first_name = $2',
        [companyId, name],
      );
      ids[name] = row.id;
    }
    await h.sql(
      `update company_locations set time_zone = 'Africa/Lagos' where company_id = $1`,
      [companyId],
    );
    [{ id: leaveTypeId }] = await h.sql<{ id: string }>(
      `insert into leave_types (company_id, name) values ($1, 'Annual') returning id`,
      [companyId],
    );

    // Tuesday 10 November.
    await h.sql(
      'insert into attendance_records (company_id, employee_id, clock_in) values ($1, $2, $3)',
      [companyId, ids.Amara, '2026-11-10T07:55:00Z'],
    );
    await leave('Sani', '2026-11-09', '2026-11-11');

    // Thursday 12 November: a rota with only Tunde on it.
    const [shift] = await h.sql<{ id: string }>(
      `insert into shifts (company_id, name, start_time, end_time, working_days, late_tolerance_minutes)
       values ($1, 'Late', '12:00', '20:00', '["monday","tuesday","wednesday","thursday","friday"]', 30) returning id`,
      [companyId],
    );
    await h.sql(
      'insert into employee_shifts (company_id, employee_id, shift_id, shift_date) values ($1, $2, $3, $4)',
      [companyId, ids.Tunde, shift.id, '2026-11-12'],
    );
    const on = await h.api('PATCH', '/api/attendance-settings/update', {
      token,
      body: { key: 'use_shifts', value: true },
    });
    expect(on.status).toBeLessThan(300);
  });
  afterAll(() => h?.stop());

  describe('not in today', () => {
    it('lists nobody as absent before the start time plus tolerance', async () => {
      // 09:05 in Lagos.
      const result = await at('2026-11-10T08:05:00Z');
      expect(result.date).toBe('2026-11-10');
      expect(result.rows.filter((r) => r.reason === 'absent')).toEqual([]);
    });

    it('lists people with no clock-in as absent once it has passed, but not those in or on leave', async () => {
      // 10:30 in Lagos.
      const result = await at('2026-11-10T09:30:00Z');
      expect(reasonOf(result, 'Tunde')).toBe('absent');
      expect(result.rows.find((r) => r.employeeId === ids.Tunde)?.dueAt).toBe(
        '09:00',
      );
      expect(reasonOf(result, 'Amara')).toBeNull();
      expect(reasonOf(result, 'Sani')).toBeNull();
      // With no rota, nobody is "no shift".
      expect(result.rows.some((r) => r.reason === 'no_shift')).toBe(false);
    });

    it('with a rota, lists everyone not on it as no shift, and the rostered by their shift start', async () => {
      // 12:30 in Lagos: inside Tunde's 30 minutes.
      const early = await at('2026-11-12T11:30:00Z');
      expect(reasonOf(early, 'Tunde')).toBeNull();
      expect(reasonOf(early, 'Amara')).toBe('no_shift');
      expect(reasonOf(early, 'Musa')).toBe('no_shift');

      // 12:45 in Lagos: past it.
      const late = await at('2026-11-12T11:45:00Z');
      expect(reasonOf(late, 'Tunde')).toBe('absent');
      expect(late.rows.find((r) => r.employeeId === ids.Tunde)?.dueAt).toBe(
        '12:00',
      );
      // Absent first.
      expect(late.rows[0].reason).toBe('absent');
    });

    it('lists nobody at a weekend with no rota', async () => {
      const result = await at('2026-11-14T10:00:00Z');
      expect(result.rows).toEqual([]);
    });

    it('answers on the API', async () => {
      const res = await h.api('GET', '/api/attendance-report/not-in-today', {
        token,
      });
      expect(res.status).toBe(200);
      const body = res.data;
      expect(Array.isArray(body.rows)).toBe(true);
      expect(body.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe('on leave this week', () => {
    it('includes leave from today to Sunday, not leave that has ended or starts next week', async () => {
      const today = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Lagos',
      }).format(new Date());
      const weekday = new Date(`${today}T12:00:00Z`).getUTCDay(); // 0 = Sunday
      const sunday = addDays(today, weekday === 0 ? 0 : 7 - weekday);

      await leave('Yemi', today, today);
      await leave('Ngozi', sunday, sunday);
      await leave('Zainab', addDays(sunday, 1), addDays(sunday, 2));
      await leave('Ifeoma', addDays(today, -3), addDays(today, -1));

      const res = await h.api('GET', '/api/company/summary', { token });
      expect(res.status).toBe(200);
      const summary = res.data;
      const names = (summary.recentLeaves as { name: string }[]).map(
        (l) => l.name.split(' ')[0],
      );
      expect(names).toEqual(expect.arrayContaining(['Yemi', 'Ngozi']));
      expect(names).not.toContain('Zainab');
      expect(names).not.toContain('Ifeoma');
      // Sani's leave in November is long over.
      expect(names).not.toContain('Sani');
    });
  });
});
