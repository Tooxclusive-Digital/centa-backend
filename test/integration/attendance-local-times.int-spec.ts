import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';
import { ClockInOutService } from 'src/modules/time/clock-in-out/clock-in-out.service';

/*
 * A person's day in attendance is their own, in their location's time zone,
 * not the server's (UTC). With the company in Lagos (UTC+1) and the default
 * 09:00 start with 10 minutes' tolerance:
 *
 *   Amara  in at 08:30 UTC = 09:30 Lagos on Tuesday 10 November: late
 *   Tunde  in at 23:30 UTC on the 10th = 00:30 Lagos on the 11th
 */
describe('attendance in the employee’s time zone', () => {
  let h: Harness;
  let companyId: string;
  const ids: Record<string, string> = {};

  beforeAll(async () => {
    h = await startApp();
    const run = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    const token = (await h.signIn(company.email, company.password)).token!;
    await importDemoEmployees(h, token, run);

    for (const name of ['Amara', 'Tunde']) {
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

    const clockIn = (employee: string, from: string, to: string) =>
      h.sql(
        'insert into attendance_records (company_id, employee_id, clock_in, clock_out) values ($1, $2, $3, $4)',
        [companyId, ids[employee], from, to],
      );
    await clockIn('Amara', '2026-11-10T08:30:00Z', '2026-11-10T16:45:00Z');
    await clockIn('Tunde', '2026-11-10T23:30:00Z', '2026-11-11T08:00:00Z');
  });
  afterAll(() => h?.stop());

  it('gives check-in and check-out times in Lagos time, and late by the Lagos start', async () => {
    const day = await h
      .get(ClockInOutService)
      .getEmployeeAttendanceByDate(ids.Amara, companyId, '2026-11-10');
    expect(day).toMatchObject({
      date: '2026-11-10',
      checkInTime: '09:30:00',
      checkOutTime: '17:45:00',
      status: 'late',
      isLateArrival: true,
    });
  });

  it('puts a clock-in just after midnight in Lagos on that Lagos day', async () => {
    const svc = h.get(ClockInOutService);
    const before = await svc.getEmployeeAttendanceByDate(
      ids.Tunde,
      companyId,
      '2026-11-10',
    );
    const after = await svc.getEmployeeAttendanceByDate(
      ids.Tunde,
      companyId,
      '2026-11-11',
    );
    expect(before.status).toBe('absent');
    expect(after).toMatchObject({
      date: '2026-11-11',
      checkInTime: '00:30:00',
      checkOutTime: '09:00:00',
    });
  });
});
