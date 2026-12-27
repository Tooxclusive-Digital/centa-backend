import type { User } from 'src/common/types/user.type';
import { EmployeesService } from 'src/modules/core/employees/employees.service';
import { ClockInOutService } from 'src/modules/time/clock-in-out/clock-in-out.service';
import { AttendanceCorrectionsService } from 'src/modules/time/corrections/corrections.service';
import { ReportService } from 'src/modules/time/report/report.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * A shift that runs past midnight counts on the day it started. In Lagos
 * (UTC+1), the first week of March 2027, on a 22:00 to 06:00 shift with 10
 * minutes' tolerance, half an hour's early clock-in and up to an hour after:
 *
 *   Amara  Monday, on time. Tuesday, forgets to clock out. Wednesday, on time
 *   Tunde  Monday, starts at 00:30. Tuesday, on time. Thursday, a day shift
 *   Sani   Monday, leaves at 01:00
 *   Musa   Monday, stays until 07:30
 */
const MON = '2027-03-01';
const TUE = '2027-03-02';
const WED = '2027-03-03';
const THU = '2027-03-04';
const FRI = '2027-03-05';

describe('shifts that run past midnight', () => {
  let h: Harness;
  let companyId: string;
  let clock: ClockInOutService;
  const people: Record<string, { id: string; user: User }> = {};

  /** Only the date is ours; timers run as normal. */
  const at = (day: string, time: string) =>
    jest.setSystemTime(new Date(`${day}T${time}:00+01:00`));
  const place = { latitude: '6.5', longitude: '3.4' };
  const clockIn = (name: string) => clock.clockIn(people[name].user, place);
  const clockOut = (name: string) =>
    clock.clockOut(people[name].user, place.latitude, place.longitude);
  const status = (name: string) =>
    clock.getAttendanceStatus(people[name].id, companyId);
  const day = (name: string, date: string) =>
    clock.getEmployeeAttendanceByDate(people[name].id, companyId, date);

  beforeAll(async () => {
    h = await startApp();
    clock = h.get(ClockInOutService);
    const run = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    const token = (await h.signIn(company.email, company.password)).token!;
    await importDemoEmployees(h, token, run);
    await h.sql(
      `update company_locations set time_zone = 'Africa/Lagos', latitude = 6.5, longitude = 3.4, is_active = true
       where company_id = $1`,
      [companyId],
    );
    for (const name of ['Amara', 'Tunde', 'Sani', 'Musa']) {
      const [row] = await h.sql<{ id: string; user_id: string }>(
        `update employees set employment_status = 'active', company_location =
           (select id from company_locations where company_id = $1 limit 1)
         where company_id = $1 and first_name = $2 returning id, user_id`,
        [companyId, name],
      );
      people[name] = {
        id: row.id,
        user: { id: row.user_id, companyId, role: 'employee' } as User,
      };
    }

    const shift = async (
      name: string,
      startTime: string,
      endTime: string,
      extra = {},
    ) => {
      const res = await h.api('POST', '/api/shifts', {
        token,
        body: {
          name,
          startTime,
          endTime,
          workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
          lateToleranceMinutes: 10,
          ...extra,
        },
      });
      expect(res.status).toBe(201);
      return res.data.id as string;
    };
    const night = await shift('Night', '22:00', '06:00', {
      allowEarlyClockIn: true,
      earlyClockInMinutes: 30,
      allowLateClockOut: true,
      lateClockOutMinutes: 60,
    });
    const morning = await shift('Morning', '09:00', '17:00');
    const rota: [string, string, string][] = [
      ['Amara', night, MON],
      ['Amara', night, TUE],
      ['Amara', night, WED],
      ['Tunde', night, MON],
      ['Tunde', night, TUE],
      ['Tunde', morning, THU],
      ['Sani', night, MON],
      ['Musa', night, MON],
    ];
    for (const [name, shiftId, date] of rota) {
      await h.sql(
        'insert into employee_shifts (company_id, employee_id, shift_id, shift_date) values ($1, $2, $3, $4)',
        [companyId, people[name].id, shiftId, date],
      );
    }

    jest.useFakeTimers({
      doNotFake: [
        'hrtime',
        'nextTick',
        'performance',
        'queueMicrotask',
        'setImmediate',
        'clearImmediate',
        'setInterval',
        'clearInterval',
        'setTimeout',
        'clearTimeout',
      ],
    });
    // The company's usual hours apply until shifts are switched on, which
    // counts from the next clock-in.
    at(MON, '05:00');
    await expect(clockIn('Amara')).rejects.toThrow('too early');
    await h.sql(
      `insert into company_settings (company_id, key, value) values ($1, 'attendance.use_shifts', 'true')
       on conflict (company_id, key) do update set value = 'true'`,
      [companyId],
    );
  });
  afterAll(async () => {
    jest.useRealTimers();
    await h?.stop();
  });

  it('clocks out the next morning', async () => {
    at(MON, '21:20');
    await expect(clockIn('Amara')).rejects.toThrow('too early');
    at(MON, '21:50');
    await clockIn('Amara');
    at(TUE, '05:00');
    expect(await status('Amara')).toMatchObject({
      status: 'present',
      checkInTime: new Date(`${MON}T21:50:00+01:00`),
      checkOutTime: null,
    });
    at(TUE, '06:05');
    await clockOut('Amara');

    expect(await day('Amara', MON)).toMatchObject({
      status: 'present',
      checkInTime: '21:50:00',
      checkOutTime: '06:05:00',
      workDurationMinutes: 495,
      overtimeMinutes: 5,
      isLateArrival: false,
      isEarlyDeparture: false,
    });
    const month = await clock.getEmployeeAttendanceByMonth(
      people.Amara.id,
      companyId,
      '2027-03',
    );
    expect(month.summaryList.find((row) => row.date === MON)).toMatchObject({
      status: 'present',
      workedMinutes: 495,
    });
    // Nothing yet for the day it ended on.
    expect(await status('Amara')).toEqual({ status: 'absent' });
    await expect(clockOut('Amara')).rejects.toThrow('not clocked in today');
  });

  it('puts someone who starts after midnight on the day before, late', async () => {
    at(TUE, '00:30');
    await clockIn('Tunde');
    await expect(clockIn('Tunde')).rejects.toThrow();
    at(TUE, '06:00');
    await clockOut('Tunde');
    expect(await day('Tunde', MON)).toMatchObject({
      status: 'late',
      checkInTime: '00:30:00',
      workDurationMinutes: 330,
      isLateArrival: true,
      isEarlyDeparture: false,
    });

    // That night's own shift is still theirs to start.
    at(TUE, '21:45');
    await clockIn('Tunde');
    at(WED, '06:00');
    await clockOut('Tunde');
    expect(await day('Tunde', TUE)).toMatchObject({
      status: 'present',
      checkInTime: '21:45:00',
      workDurationMinutes: 495,
    });
  });

  it('knows leaving early from staying late', async () => {
    at(MON, '22:00');
    await clockIn('Sani');
    await clockIn('Musa');
    at(TUE, '01:00');
    await clockOut('Sani');
    at(TUE, '07:30');
    await clockOut('Musa');
    expect(await day('Sani', MON)).toMatchObject({
      isEarlyDeparture: true,
      overtimeMinutes: 0,
      workDurationMinutes: 180,
    });
    expect(await day('Musa', MON)).toMatchObject({
      isEarlyDeparture: false,
      overtimeMinutes: 60,
      workDurationMinutes: 570,
    });
  });

  it('leaves a forgotten clock-out open, and the next night starts as normal', async () => {
    at(TUE, '22:00');
    await clockIn('Amara');
    at(WED, '14:30');
    expect(await status('Amara')).toEqual({ status: 'absent' });
    await expect(clockOut('Amara')).rejects.toThrow('not clocked in today');
    at(WED, '22:00');
    await clockIn('Amara');
    at(THU, '06:00');
    await clockOut('Amara');
    expect((await day('Amara', TUE)).checkOutTime).toBeNull();
    expect((await day('Amara', WED)).workDurationMinutes).toBe(480);
  });

  it('puts a corrected clock-out on the morning after', async () => {
    const corrections = h.get(AttendanceCorrectionsService);
    // The form gives a time on the day asked about.
    const asked = await corrections.create(people.Amara.user, {
      workDate: TUE,
      clockOut: `${TUE}T06:00:00+01:00`,
      reason: 'Forgot to clock out',
    });
    expect(asked.requestedClockOut).toEqual(new Date(`${WED}T06:00:00+01:00`));
    const [hr] = await h.sql<{ id: string }>(
      `select id from users where company_id = $1 and email like 'hr_manager-%'`,
      [companyId],
    );
    await corrections.decide(
      { id: hr.id, companyId, role: 'hr_manager' } as User,
      asked.id,
      true,
      undefined,
    );
    expect(await day('Amara', TUE)).toMatchObject({
      checkOutTime: '06:00:00',
      workDurationMinutes: 480,
      isEarlyDeparture: false,
    });
  });

  it('doesn’t pick up a day shift left open the day before', async () => {
    at(THU, '09:05');
    await clockIn('Tunde');
    at(FRI, '01:00');
    expect(await status('Tunde')).toEqual({ status: 'absent' });
    await expect(clockOut('Tunde')).rejects.toThrow('not clocked in today');
    expect(await day('Tunde', THU)).toMatchObject({
      status: 'present',
      checkOutTime: null,
    });
  });

  it('counts each shift on the day it started in the reports', async () => {
    at(FRI, '12:00');
    const reports = h.get(ReportService);
    const listed = async (date: string) =>
      Object.fromEntries(
        (await reports.getDailySummaryList(companyId, date)).map((row) => [
          row.name.split(' ')[0],
          row.status,
        ]),
      );
    expect(await listed(MON)).toEqual({
      Amara: 'present',
      Tunde: 'late',
      Sani: 'present',
      Musa: 'present',
    });
    expect(await listed(TUE)).toEqual({ Amara: 'present', Tunde: 'present' });

    const month = await reports.getMonthlyAttendanceSummary(
      companyId,
      '2027-03',
    );
    // Absent on the Friday: nobody has a shift, so it's an ordinary working day.
    expect(
      month.find((row) => row.employeeUuid === people.Tunde.id),
    ).toMatchObject({ present: 2, late: 1, absent: 1 });

    const shifts = await reports.getShiftDetailedDailyReport(
      companyId,
      '2027-03',
    );
    expect(
      shifts
        .filter((row) => row.employeeName?.startsWith('Tunde'))
        .map((row) => [row.date, row.status, row.latenessMinutes]),
    ).toEqual([
      [MON, 'Late', 150],
      [TUE, 'Present', 0],
      // Clocked in and never out, so nothing has marked it late.
      [THU, 'Present', 0],
    ]);

    const profile = await h
      .get(EmployeesService)
      .getEmployeeAttendanceByMonth(people.Tunde.id, companyId, '2027-03');
    expect(profile.summaryList.slice(0, 5).map((row) => row.status)).toEqual([
      'late',
      'present',
      'absent',
      'present',
      'absent',
    ]);
  });
});
