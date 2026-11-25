import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';
import {
  EmployeeShiftsService,
  shiftKey,
} from 'src/modules/time/employee-shifts/employee-shifts.service';
import { ReportService } from 'src/modules/time/report/report.service';

/** Last month, so every day is in the past: 'YYYY-MM' and its first weekdays. */
function lastMonth() {
  const now = new Date();
  const first = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1),
  );
  const yearMonth = first.toISOString().slice(0, 7);
  const days: string[] = [];
  const weekdays: string[] = [];
  for (
    const d = new Date(first);
    d.getUTCMonth() === first.getUTCMonth();
    d.setUTCDate(d.getUTCDate() + 1)
  ) {
    const key = d.toISOString().slice(0, 10);
    days.push(key);
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) weekdays.push(key);
  }
  return { yearMonth, days, d1: weekdays[0], d2: weekdays[1] };
}

/*
 * With shifts on, lateness depends on each person's shift that day. These
 * pages used to look shifts up one person and day at a time; they now load
 * them in one query. The answers must not change.
 *
 *   Amara  early shift (08:00, no tolerance) both days: 08:30 late, 07:55 on time
 *   Tunde  late shift (12:00, 30 min tolerance): 12:10 on time
 *   Sani   a deleted shift, so the default 09:00 applies: 08:30 on time
 *   Musa   no shift, no clock-in
 */
describe('attendance with shifts', () => {
  let h: Harness;
  let token: string;
  let companyId: string;
  const { yearMonth, days, d1, d2 } = lastMonth();
  const ids: Record<string, string> = {};

  beforeAll(async () => {
    h = await startApp();
    const run = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    token = (await h.signIn(company.email, company.password)).token!;
    await importDemoEmployees(h, token, run);

    for (const name of ['Amara', 'Tunde', 'Sani', 'Musa']) {
      const [row] = await h.sql<{ id: string }>(
        'select id from employees where company_id = $1 and first_name = $2',
        [companyId, name],
      );
      ids[name] = row.id;
    }
    // Everyone in UTC, so clock-in times below are exact.
    await h.sql(
      `update company_locations set time_zone = 'UTC' where company_id = $1`,
      [companyId],
    );

    const shift = async (
      name: string,
      start: string,
      end: string,
      tolerance: number,
      deleted = false,
    ) =>
      (
        await h.sql<{ id: string }>(
          `insert into shifts (company_id, name, start_time, end_time, working_days, late_tolerance_minutes, is_deleted)
           values ($1, $2, $3, $4, '["monday","tuesday","wednesday","thursday","friday"]', $5, $6) returning id`,
          [companyId, name, start, end, tolerance, deleted],
        )
      )[0].id;
    const early = await shift('Early', '08:00', '16:00', 0);
    const late = await shift('Late', '12:00', '20:00', 30);
    const gone = await shift('Retired', '06:00', '14:00', 0, true);

    const assign = (employee: string, shiftId: string, day: string) =>
      h.sql(
        'insert into employee_shifts (company_id, employee_id, shift_id, shift_date) values ($1, $2, $3, $4)',
        [companyId, ids[employee], shiftId, day],
      );
    await assign('Amara', early, d1);
    await assign('Amara', early, d2);
    await assign('Tunde', late, d1);
    await assign('Sani', gone, d1);

    const clockIn = (employee: string, at: string) =>
      h.sql(
        "insert into attendance_records (company_id, employee_id, clock_in, clock_out) values ($1, $2, $3, $3::timestamp + interval '8 hours')",
        [companyId, ids[employee], at],
      );
    await clockIn('Amara', `${d1} 08:30:00`);
    await clockIn('Amara', `${d2} 07:55:00`);
    await clockIn('Tunde', `${d1} 12:10:00`);
    await clockIn('Sani', `${d1} 08:30:00`);

    const on = await h.api('PATCH', '/api/attendance-settings/update', {
      token,
      body: { key: 'use_shifts', value: true },
    });
    expect(on.status).toBeLessThan(300);
  });
  afterAll(() => h?.stop());

  it('loads the same shifts as the one-at-a-time lookup, for every person and day', async () => {
    const shifts = h.get(EmployeeShiftsService);
    const people = Object.values(ids);
    const loaded = await shifts.getActiveShiftsForRange(
      companyId,
      people,
      days[0],
      days[days.length - 1],
    );
    const mismatches: string[] = [];
    for (const person of people) {
      for (const day of days) {
        const one = await shifts.getActiveShiftForEmployee(
          person,
          companyId,
          day,
        );
        const batch = loaded.get(shiftKey(person, day)) ?? null;
        if ((one?.id ?? null) !== (batch?.id ?? null))
          mismatches.push(`${person} ${day}`);
      }
    }
    expect(mismatches).toEqual([]);
    expect(loaded.get(shiftKey(ids.Amara, d1))?.name).toBe('Early');
    expect(loaded.get(shiftKey(ids.Sani, d1)) ?? null).toBeNull();
  });

  it('counts lateness by shift in the monthly summary', async () => {
    const res = await h.api(
      'GET',
      `/api/attendance-report/monthly-attendance-summary?yearMonth=${yearMonth}`,
      { token },
    );
    expect(res.status).toBe(200);
    const rows: { employeeUuid: string; late: number; present: number }[] =
      Array.isArray(res.data) ? res.data : res.json;
    const of = (name: string) =>
      rows.find((r) => r.employeeUuid === ids[name])!;
    expect([of('Amara').late, of('Amara').present]).toEqual([1, 1]);
    expect([of('Tunde').late, of('Tunde').present]).toEqual([0, 1]);
    expect([of('Sani').late, of('Sani').present]).toEqual([0, 1]);
  });

  it("marks late days by shift in a person's month", async () => {
    const res = await h.api(
      'GET',
      `/api/clock-in-out/employee-attendance-month?employeeId=${ids.Amara}&yearMonth=${yearMonth}`,
      { token },
    );
    expect(res.status).toBe(200);
    const list: { date: string; status: string }[] =
      res.data?.summaryList ?? res.data?.days ?? res.data;
    const status = (day: string) => list.find((d) => d.date === day)?.status;
    expect([status(d1), status(d2)]).toEqual(['late', 'present']);
  });

  it('marks lateness by shift in the daily list', async () => {
    const list = (await h
      .get(ReportService)
      .getDailySummaryList(companyId, d1)) as {
      employeeId: string;
      status: string;
    }[];
    const status = (name: string) =>
      list.find((r) => r.employeeId === ids[name])?.status;
    expect([status('Amara'), status('Tunde'), status('Sani')]).toEqual([
      'late',
      'present',
      'present',
    ]);
  });
});
