import { Workbook } from 'exceljs';

import { addReferenceData } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Adding people with only a name, email and start date: one at a time, with
 * onboarding tasks, and from a company's own spreadsheet. What's left out is
 * chased afterwards, and payroll leaves out people it can't pay yet.
 */
describe('adding staff', () => {
  let h: Harness;
  let token: string;
  let companyId: string;
  let run: string;
  const email = (name: string) => `${name}@${run}.example.com`;

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    await h.sql(
      `update company_locations set is_primary = (name = 'Ikeja Office') where company_id = $1`,
      [companyId],
    );
    // Whoever signs up starts today. Put that before the pay months below, so
    // the results don't depend on the day the tests run.
    await h.sql(
      `update employees set employment_start_date = '2026-01-01' where company_id = $1`,
      [companyId],
    );
    token = (await h.signIn(company.email, company.password)).token!;
  });
  afterAll(() => h?.stop());

  const add = (body: Record<string, unknown>) =>
    h.api('POST', '/api/employees/multi', { token, body });

  const person = async (address: string) => {
    const [row] = await h.sql<{
      id: string;
      employee_number: string;
      employment_status: string;
      confirmed: boolean;
      department: string | null;
      job_role: string | null;
      location: string | null;
      pay_group: string | null;
      role: string;
      salary: string | null;
    }>(
      `select e.id, e.employee_number, e.employment_status, e.confirmed,
              d.name department, j.title job_role, l.name location, g.name pay_group,
              r.name as role, c.gross_salary salary
         from employees e
         join users u on u.id = e.user_id
         join company_roles r on r.id = u.company_role_id
         left join departments d on d.id = e.department_id
         left join job_roles j on j.id = e.job_role_id
         left join company_locations l on l.id = e.company_location
         left join pay_groups g on g.id = e.pay_group_id
         left join employee_compensations c on c.employee_id = e.id
        where e.email = $1`,
      [address],
    );
    return row;
  };

  describe('one at a time', () => {
    it('needs only a name, email and start date', async () => {
      const res = await add({
        firstName: 'Ada',
        lastName: 'Obi',
        email: email('Ada'),
        employmentStartDate: '2026-01-05',
        // The form sends what was left blank as empty.
        departmentId: '',
        jobRoleId: '',
        employeeNumber: '',
        grossSalary: '',
        bankName: '',
      });
      expect(res.status).toBe(201);
      expect(await person(email('ada'))).toMatchObject({
        employee_number: expect.stringMatching(/^HR\d{2,}$/),
        employment_status: 'active',
        confirmed: true,
        department: null,
        job_role: null,
        location: 'Ikeja Office',
        pay_group: 'Monthly Staff',
        role: 'employee',
        salary: null,
      });
    });

    it.each([
      ['email', { email: undefined }],
      ['start date', { employmentStartDate: undefined }],
      ['last name', { lastName: ' ' }],
    ])('says so when the %s is missing', async (_what, change) => {
      const res = await add({
        firstName: 'No',
        lastName: 'One',
        email: email('no.one'),
        employmentStartDate: '2026-01-05',
        ...change,
      });
      expect(res.status).toBe(400);
    });

    it('says who has the email or employee ID already', async () => {
      const again = await add({
        firstName: 'Ada',
        lastName: 'Two',
        email: email('ada'),
        employmentStartDate: '2026-01-05',
      });
      expect(again.status).toBe(400);
      expect(again.json.error.message).toContain('already has a Centa account');

      const { employee_number } = await person(email('ada'));
      const sameNumber = await add({
        firstName: 'Bola',
        lastName: 'Ade',
        email: email('bola'),
        employmentStartDate: '2026-01-05',
        employeeNumber: employee_number.toLowerCase(),
      });
      expect(sameNumber.status).toBe(400);
      expect(sameNumber.json.error.message).toContain('Ada Obi');
    });
  });

  describe('with onboarding tasks', () => {
    const template = async (own: string[]) => {
      const [row] = await h.sql<{ id: string }>(
        `insert into onboarding_templates (company_id, name) values ($1, $2) returning id`,
        [companyId, `Welcome ${h.unique()}`],
      );
      for (const title of own) {
        await h.sql(
          `insert into onboarding_template_checklists (template_id, title, assignee, "order")
           values ($1, $2, 'employee', 1)`,
          [row.id, title],
        );
      }
      return row.id;
    };

    const finishTasks = async (id: string) => {
      const tasks = await h.sql<{ checklist_id: string }>(
        'select checklist_id from employee_checklist_status where employee_id = $1',
        [id],
      );
      expect(tasks.length).toBeGreaterThan(0);
      for (const task of tasks) {
        const res = await h.api(
          'PATCH',
          `/api/onboarding/employee-checklist/${id}`,
          {
            token,
            body: { checklistId: task.checklist_id, status: 'completed' },
          },
        );
        expect(res.status).toBeLessThan(300);
      }
    };

    it.each([
      ['Active and confirmed', undefined, 'active', true],
      ['Probation when it hasn’t ended', '2999-01-01', 'probation', false],
      ['Active when probation has ended', '2020-01-01', 'active', true],
    ])(
      'moves them from Onboarding to %s once their tasks are done',
      async (_what, probationEndDate, status, confirmed) => {
        const address = email(`joiner-${h.unique()}`);
        const res = await add({
          firstName: 'New',
          lastName: 'Joiner',
          email: address,
          employmentStartDate: '2026-01-05',
          probationEndDate,
          onboardingTemplateId: await template(['Fill personal details']),
        });
        expect(res.status).toBe(201);
        const before = await person(address);
        expect(before.employment_status).toBe('onboarding');
        await finishTasks(before.id);
        expect(await person(address)).toMatchObject({
          employment_status: status,
          confirmed,
        });
      },
    );
  });

  describe('from a spreadsheet', () => {
    const sheet = () =>
      [
        'Surname,Other,Given Name,E-mail,Date Joined,Dept,Position,Annual Salary',
        `Eze,x,Ngozi,${email('ngozi')},06/06/2022,Opperations,Operations Manager,"₦1,200,000"`,
        `Bello,x,Tunde,${email('tunde')},15/01/2024,Kitchen,Head Chef,`,
        `Musa,x,Ibrahim,${email('ibrahim')},17/08/2026,Kitchen,,`,
        `Danjuma,x,Musa,not-an-email,17/08/2026,Sales,,`,
      ].join('\n');
    let rows: Record<string, unknown>[];

    it('reads its columns and rows', async () => {
      const form = new FormData();
      form.append(
        'file',
        new Blob([sheet()], { type: 'text/csv' }),
        'staff.csv',
      );
      const res = await h.api('POST', '/api/employees/bulk/read', {
        token,
        form,
      });
      expect(res.status).toBe(201);
      expect(res.data.headers).toEqual([
        'Surname',
        'Other',
        'Given Name',
        'E-mail',
        'Date Joined',
        'Dept',
        'Position',
        'Annual Salary',
      ]);
      expect(res.data.rows).toHaveLength(4);
      rows = res.data.rows;
    });

    it('shows what it would do without saving anything', async () => {
      const count = () =>
        h.sql(
          `select (select count(*) from employees where company_id = $1) staff,
                  (select count(*) from departments where company_id = $1) departments`,
          [companyId],
        );
      const before = await count();
      const res = await h.api('POST', '/api/employees/bulk/check', {
        token,
        body: { rows },
      });
      expect(res.status).toBe(201);
      expect(res.data.counts).toEqual({ add: 3, update: 0, skip: 1 });
      expect(res.data.newNames).toEqual({
        departments: [
          { name: 'Opperations', rows: 1, suggestion: 'Operations' },
          { name: 'Kitchen', rows: 2 },
        ],
        jobRoles: [{ name: 'Head Chef', rows: 1 }],
        locations: [],
      });
      expect(res.data.rows[3]).toMatchObject({
        rowIndex: 4,
        action: 'skip',
        error: expect.stringContaining('isn’t an email address'),
      });
      expect(await count()).toEqual(before);
    });

    it('adds the good rows and the new names, using the names HR chose', async () => {
      const res = await h.api('POST', '/api/employees/bulk/import', {
        token,
        body: {
          rows,
          choices: { departments: { Opperations: 'Operations' } },
        },
      });
      expect(res.status).toBe(201);
      expect(res.data).toMatchObject({
        successCount: 3,
        failedCount: 1,
        addedNames: { departments: 1, jobRoles: 1, locations: 0 },
      });
      expect(JSON.stringify(res.data)).not.toMatch(/token/i);
      expect(await person(email('ngozi'))).toMatchObject({
        department: 'Operations',
        salary: '1200000',
      });
      expect(await person(email('ibrahim'))).toMatchObject({
        department: 'Kitchen',
        job_role: null,
        location: 'Ikeja Office',
        salary: null,
      });
    });

    it('keeps what someone has when their row is blank on a second upload', async () => {
      const res = await h.api('POST', '/api/employees/bulk/import', {
        token,
        body: {
          rows: [{ email: email('ngozi'), jobRole: 'Finance Manager' }],
        },
      });
      expect(res.status).toBe(201);
      expect(res.data).toMatchObject({ successCount: 0, updatedCount: 1 });
      expect(await person(email('ngozi'))).toMatchObject({
        department: 'Operations',
        job_role: 'Finance Manager',
        salary: '1200000',
      });
    });

    it('offers a template with the company’s own names', async () => {
      const file = await h.download('/api/employees/template', token);
      expect(file.status).toBe(200);
      const book = new Workbook();
      await book.xlsx.load(file.body as unknown as ArrayBuffer);
      const people = book.getWorksheet('Employees')!;
      const headers = (people.getRow(1).values as string[]).filter(Boolean);
      expect(headers.slice(0, 4)).toEqual([
        'First Name',
        'Last Name',
        'Email',
        'Start Date',
      ]);
      expect(headers).not.toContain('Confirmed');
      const lists = book.getWorksheet('Lists')!;
      expect(lists.getColumn(6).values).toContain('Kitchen');
      const [department, status] = ['F2', 'J2'].map(
        (cell) => people.getCell(cell).dataValidation,
      );
      // A new department can be typed in; a status has to be one of the list.
      expect(department.type).toBe('list');
      expect(department.showErrorMessage).toBeFalsy();
      expect(status.showErrorMessage).toBe(true);
    });
  });

  describe('from any spreadsheet program', () => {
    const read = (body: BlobPart, type: string, name: string) => {
      const form = new FormData();
      form.append('file', new Blob([body], { type }), name);
      return h.api('POST', '/api/employees/bulk/read', { token, form });
    };
    const check = (rows: unknown) =>
      h.api('POST', '/api/employees/bulk/check', { token, body: { rows } });

    it('takes the template back once it’s filled in', async () => {
      const file = await h.download('/api/employees/template', token);
      const book = new Workbook();
      await book.xlsx.load(file.body as unknown as ArrayBuffer);
      const people = book.getWorksheet('Employees')!;
      ['Zainab', 'Lawal', email('zainab')].forEach((value, i) => {
        people.getCell(2, i + 1).value = value;
      });
      // Excel keeps a typed date as a day number, not as text.
      people.getCell('D2').value = new Date(Date.UTC(2026, 7, 17));
      people.getCell('F2').value = 'Kitchen';

      const res = await read(
        (await book.xlsx.writeBuffer()) as unknown as BlobPart,
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'staff.xlsx',
      );
      expect(res.status).toBe(201);
      expect(res.data.rows).toHaveLength(1);

      const checked = await check(res.data.rows);
      expect(checked.data.counts).toEqual({ add: 1, update: 0, skip: 0 });
      expect(checked.data.newNames.departments).toEqual([]);
      const added = await h.api('POST', '/api/employees/bulk/import', {
        token,
        body: { rows: res.data.rows },
      });
      expect(added.data.successCount).toBe(1);
      const [row] = await h.sql<{ start: string }>(
        `select employment_start_date::text as start from employees where email = $1`,
        [email('zainab')],
      );
      expect(row.start).toContain('2026-08-17');
      expect(await person(email('zainab'))).toMatchObject({
        department: 'Kitchen',
        employment_status: 'active',
      });
    });

    it('takes a CSV from Windows, which calls it an Excel file', async () => {
      const res = await read(
        `First Name,Last Name,Email,Start Date\nIfe,Ojo,${email('ife')},2026-01-05`,
        'application/vnd.ms-excel',
        'STAFF.CSV',
      );
      expect(res.status).toBe(201);
      expect(res.data.rows).toHaveLength(1);
    });

    it('keeps people who have left as former staff, without inviting them', async () => {
      const rows = [
        {
          firstName: 'Gone',
          lastName: 'Already',
          email: email('gone'),
          startDate: '2020-02-03',
          employmentStatus: 'Resigned',
        },
      ];
      const checked = await check(rows);
      expect(checked.data.rows[0].warnings).toEqual([
        'Resigned, so they’re kept as former staff and aren’t invited.',
      ]);
      const res = await h.api('POST', '/api/employees/bulk/import', {
        token,
        body: { rows },
      });
      expect(res.data).toMatchObject({
        successCount: 1,
        invitedCount: 0,
        createdEmployeeIds: [],
      });
      expect(await person(email('gone'))).toMatchObject({
        employment_status: 'resigned',
        confirmed: false,
      });
      const tokens = await h.sql(
        `select 1 from "PasswordResetToken" t join users u on u.id = t.user_id
          where u.email = $1`,
        [email('gone')],
      );
      expect(tokens).toEqual([]);
    });

    it('says why it can’t take a file', async () => {
      const wrongKind = await read('hello', 'text/plain', 'staff.txt');
      expect(wrongKind.status).toBe(400);
      expect(wrongKind.json.error.message).toContain('CSV/XLS/XLSX');

      const tooLong = await read(
        ['Email', ...Array.from({ length: 601 }, (_, i) => `a${i}@b.co`)].join(
          '\n',
        ),
        'text/csv',
        'staff.csv',
      );
      expect(tooLong.status).toBe(400);
      expect(tooLong.json.error.message).toContain('601 rows');
    });
  });

  describe('changing a job record', () => {
    const update = async (address: string, change: Record<string, unknown>) => {
      const { id } = await person(address);
      const [now] = await h.sql<Record<string, string>>(
        `select e.employee_number, u.company_role_id from employees e
           join users u on u.id = e.user_id where e.id = $1`,
        [id],
      );
      return h.api('PATCH', `/api/employees/${id}`, {
        token,
        body: {
          employeeNumber: now.employee_number,
          companyRoleId: now.company_role_id,
          employmentStatus: 'active',
          employmentStartDate: '2026-01-05',
          confirmed: true,
          ...change,
        },
      });
    };

    it('clears what’s sent blank and leaves what isn’t sent', async () => {
      const res = await update(email('zainab'), {
        departmentId: '',
        jobRoleId: '',
      });
      expect(res.status).toBe(200);
      expect(await person(email('zainab'))).toMatchObject({
        department: null,
        job_role: null,
        location: 'Ikeja Office',
      });
    });

    it('keeps someone onboarding while their details are filled in', async () => {
      await h.sql(
        `update employees set employment_status = 'onboarding' where email = $1`,
        [email('zainab')],
      );
      const res = await update(email('zainab'), {
        employmentStatus: 'onboarding',
        confirmed: false,
      });
      expect(res.status).toBe(200);
      expect(await person(email('zainab'))).toMatchObject({
        employment_status: 'onboarding',
        confirmed: false,
      });
    });
  });

  describe('chasing what’s missing', () => {
    const missingFor = async (address: string) => {
      const res = await h.api('GET', '/api/employees/missing-details', {
        token,
      });
      expect(res.status).toBe(200);
      const { id } = await person(address);
      return (
        (res.data as { id: string; missing: string[] }[]).find(
          (row) => row.id === id,
        )?.missing ?? []
      );
    };

    it('lists what each person’s record needs, until it’s there', async () => {
      expect(await missingFor(email('ada'))).toEqual([
        'department',
        'jobRole',
        'salary',
        'bankAccount',
        'tin',
        'pensionPin',
        'dateOfBirth',
        'phone',
        'emergencyContact',
      ]);

      const full = await add({
        firstName: 'Full',
        lastName: 'Record',
        email: email('full'),
        employmentStartDate: '2026-01-05',
        grossSalary: 2400000,
        dateOfBirth: '1990-01-01',
        phone: '08030000000',
        emergencyName: 'Sam Record',
        emergencyPhone: '08030000001',
        bankName: 'Access Bank',
        bankAccountNumber: '0123456789',
        bankAccountName: 'Full Record',
        tin: '1234567',
        pensionPin: 'PEN100',
      });
      expect(full.status).toBe(201);
      expect(await missingFor(email('full'))).toEqual([
        'department',
        'jobRole',
      ]);
    });

    it('counts bank details saved blank as missing', async () => {
      const { id } = await person(email('ada'));
      const saved = await h.api('POST', `/api/employee-finance/${id}`, {
        token,
        body: { bankName: '', bankAccountNumber: '', tin: '1234567' },
      });
      expect(saved.status).toBeLessThan(300);
      const missing = await missingFor(email('ada'));
      expect(missing).toContain('bankAccount');
      expect(missing).not.toContain('tin');
    });
  });

  describe('payroll', () => {
    it('lists who a run would leave out, and who needs a detail first', async () => {
      const res = await h.api('GET', '/api/payroll/readiness?date=2026-11-30', {
        token,
      });
      expect(res.status).toBe(200);
      const byEmail = new Map(
        (
          res.data.people as {
            email: string;
            leftOut: boolean;
            missing: string[];
          }[]
        ).map((row) => [row.email, row]),
      );
      expect(byEmail.get(email('ada'))).toMatchObject({
        leftOut: true,
        missing: ['salary', 'bankAccount'],
      });
      expect(byEmail.get(email('ngozi'))).toMatchObject({
        leftOut: false,
        missing: ['bankAccount'],
      });
      expect(byEmail.has(email('full'))).toBe(false);
      expect(res.data.people[0].leftOut).toBe(true);
    });

    it('pays people with a salary, pay group or not, and leaves the rest out', async () => {
      await h.sql('update employees set pay_group_id = null where email = $1', [
        email('ngozi'),
      ]);
      const res = await h.api(
        'POST',
        '/api/payroll/calculate-payroll-for-company/2026-11-30',
        { token },
      );
      if (res.status >= 300) throw new Error(JSON.stringify(res.json));
      expect(res.data.employeeCount).toBe(2);
      expect(
        (res.data.leftOut as { name: string }[]).map((row) => row.name),
      ).toEqual(expect.arrayContaining(['Ada Obi', 'Tunde Bello']));

      const paid = await h.sql<{ email: string }>(
        `select e.email from payroll p join employees e on e.id = p.employee_id
          where p.company_id = $1 order by e.email`,
        [companyId],
      );
      expect(paid.map((row) => row.email)).toEqual([
        email('full'),
        email('ngozi'),
      ]);
    });

    it('pays nobody for a month before they start', async () => {
      const paidIn = async (date: string) => {
        const res = await h.api(
          'POST',
          `/api/payroll/calculate-payroll-for-company/${date}`,
          { token },
        );
        if (res.status >= 300) throw new Error(JSON.stringify(res.json));
        const rows = await h.sql<{ email: string }>(
          `select e.email from payroll p join employees e on e.id = p.employee_id
            where p.company_id = $1 and p.payroll_date = $2`,
          [companyId, date],
        );
        return rows.map((row) => row.email);
      };
      const january = email('january');
      expect(
        (
          await add({
            firstName: 'Jan',
            lastName: 'Starter',
            email: january,
            employmentStartDate: '2027-01-12',
            grossSalary: 2400000,
          })
        ).status,
      ).toBe(201);

      const ready = await h.api(
        'GET',
        '/api/payroll/readiness?date=2026-12-31',
        { token },
      );
      expect(ready.data.startLater).toEqual([
        {
          id: (await person(january)).id,
          name: 'Jan Starter',
          startDate: '2027-01-12',
        },
      ]);
      const listed = (ready.data.people as { email: string }[]).map(
        (row) => row.email,
      );
      expect(listed).not.toContain(january);
      const december = await paidIn('2026-12-31');
      expect(december).not.toContain(january);
      expect(december).toHaveLength(ready.data.ready);
      expect(await paidIn('2027-01-31')).toContain(january);
      const next = await h.api(
        'GET',
        '/api/payroll/readiness?date=2027-01-31',
        { token },
      );
      expect(next.data.startLater).toEqual([]);

      // Their start moves to February: syncing January takes them out again.
      await h.sql(
        `update employees set employment_start_date = '2027-02-01' where email = $1`,
        [january],
      );
      const synced = await paidIn('2027-01-31');
      expect(synced).not.toContain(january);
      expect(synced.length).toBeGreaterThan(0);
      const left = await h.sql(
        `select 1 from payroll_ytd y join employees e on e.id = y.employee_id
          where e.email = $1`,
        [january],
      );
      expect(left).toEqual([]);
    });

    it('counts people with no department or pay group in the cost report', async () => {
      const res = await h.api(
        'GET',
        '/api/payroll-report/payroll-cost?month=2026-11',
        { token },
      );
      expect(res.status).toBe(200);
      const text = JSON.stringify(res.data);
      expect(text).toContain('No department');
      expect(text).toContain('No pay group');
    });
  });
});
