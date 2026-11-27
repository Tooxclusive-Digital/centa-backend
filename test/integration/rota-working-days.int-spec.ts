import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/** Next Monday, "yyyy-mm-dd". */
function nextMonday() {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7));
  return d.toISOString().slice(0, 10);
}

/*
 * On the rota, a manager clicks someone and ticks the days they work,
 * instead of adding one shift at a time.
 */
describe("setting someone's working days on the rota", () => {
  let h: Harness;
  let token: string;
  let companyId: string;
  let employeeId: string;
  let day: string;
  let night: string;
  const monday = nextMonday();

  const shiftsOf = async () =>
    h.sql<{ shift_date: string; shift_id: string }>(
      `select to_char(shift_date, 'YYYY-MM-DD') as shift_date, shift_id
         from employee_shifts
        where employee_id = $1 and is_deleted = false
        order by shift_date`,
      [employeeId],
    );

  const setDays = (body: Record<string, unknown>) =>
    h.api('PUT', `/api/employee-shifts/${employeeId}/working-days`, {
      token,
      body,
    });

  beforeAll(async () => {
    h = await startApp();
    const run = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    token = (await h.signIn(company.email, company.password)).token!;
    await importDemoEmployees(h, token, run);

    const [amara] = await h.sql<{ id: string }>(
      `select id from employees where company_id = $1 and first_name = 'Amara'`,
      [companyId],
    );
    employeeId = amara.id;

    const shift = async (name: string, start: string, end: string) =>
      (
        await h.sql<{ id: string }>(
          `insert into shifts (company_id, name, start_time, end_time, working_days)
           values ($1, $2, $3, $4, '["monday","tuesday","wednesday","thursday","friday"]') returning id`,
          [companyId, name, start, end],
        )
      )[0].id;
    day = await shift('Day', '09:00', '17:00');
    night = await shift('Night', '21:00', '05:00');
  });
  afterAll(() => h?.stop());

  it('puts them on the ticked days, for every week asked for', async () => {
    const res = await setDays({
      shiftId: day,
      weekdays: [1, 2, 3, 4, 5],
      weekStart: monday,
      weeks: 2,
    });
    expect(res.status).toBeLessThan(300);

    const rows = await shiftsOf();
    expect(rows).toHaveLength(10);
    expect(rows.every((row) => row.shift_id === day)).toBe(true);
  });

  it('changes a week without touching the next', async () => {
    // First week only: Monday to Wednesday, on nights.
    const res = await setDays({
      shiftId: night,
      weekdays: [1, 2, 3],
      weekStart: monday,
      weeks: 1,
    });
    expect(res.status).toBeLessThan(300);

    const rows = await shiftsOf();
    const firstWeek = rows.filter((row) => row.shift_date < addDays(monday, 7));
    const secondWeek = rows.filter(
      (row) => row.shift_date >= addDays(monday, 7),
    );
    expect(firstWeek.map((row) => row.shift_id)).toEqual([night, night, night]);
    expect(secondWeek).toHaveLength(5);
  });

  it('refuses a day number that is not a day of the week', async () => {
    const res = await setDays({
      shiftId: day,
      weekdays: [7],
      weekStart: monday,
      weeks: 1,
    });
    expect(res.status).toBe(400);
  });
});

function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
