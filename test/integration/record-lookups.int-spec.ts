import { CacheService } from 'src/common/cache/cache.service';
import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Every record is looked up within the company of whoever is asking. Two
 * companies here, each with a full set of records and an owner who can do
 * everything in their own.
 */
describe('looking up records by ID', () => {
  let h: Harness;
  type Ids = Record<string, string>;
  type Company = { id: string; userId: string; token: string; ids: Ids };
  let ours: Company;
  let theirs: Company;

  const as = (who: Company, method: string, path: string, body?: unknown) =>
    h.api(method, `/api/${path}`, { token: who.token, body });

  const add = async (table: string, row: Record<string, unknown>) => {
    const columns = Object.keys(row);
    const [{ id }] = await h.sql<{ id: string }>(
      `insert into ${table} (${columns.map((c) => `"${c}"`).join(', ')})
       values (${columns.map((_, i) => `$${i + 1}`).join(', ')}) returning id`,
      Object.values(row).map((value) =>
        value && typeof value === 'object' ? JSON.stringify(value) : value,
      ),
    );
    return id;
  };

  /** One of everything a company keeps. */
  async function recordsFor(company_id: string, userId: string): Promise<Ids> {
    const mark = h.unique();
    const people = await h.sql<{ id: string }>(
      'select id from employees where company_id = $1 order by email limit 2',
      [company_id],
    );
    const [employee, colleague] = people.map((p) => p.id);
    const first = async (table: string) =>
      (
        await h.sql<{ id: string }>(
          `select id from ${table} where company_id = $1 order by id limit 1`,
          [company_id],
        )
      )[0].id;

    const location = await add('company_locations', {
      company_id,
      name: 'Head office',
    });
    const department = await first('departments');
    const role = await first('company_roles');
    const schedule = await first('pay_schedules');
    const payGroup = await first('pay_groups');
    const [deductionType] = await h.sql<{ id: string }>(
      `insert into deduction_types (name, code) values ('Union dues', $1) returning id`,
      [`UNION_${mark}`],
    );
    const group = await add('employee_groups', {
      company_id,
      name: `Team ${mark}`,
    });
    const benefitGroup = await add('benefit_groups', {
      company_id,
      name: 'Everyone',
      rules: {},
    });
    const asset = await add('assets', {
      company_id,
      internal_id: `L-${mark}`,
      name: 'Laptop',
      category: 'Laptop',
      serial_number: `SN-${mark}`,
      purchase_price: 500000,
      purchase_date: '2026-01-05',
      location_id: location,
    });
    const category = await add('announcement_categories', {
      company_id,
      name: 'News',
    });
    const template = await add('pipeline_templates', {
      company_id,
      name: 'Hiring',
    });
    const templateStage = await add('pipeline_template_stages', {
      template_id: template,
      name: 'Applied',
      order: 1,
    });
    const job = await add('job_postings', {
      company_id,
      created_by: userId,
      title: 'Driver',
      job_type: 'onsite',
      employment_type: 'permanent',
    });
    const stage = await add('pipeline_stages', {
      job_id: job,
      name: 'Applied',
      order: 1,
    });
    const nextStage = await add('pipeline_stages', {
      job_id: job,
      name: 'Interview',
      order: 2,
    });
    const candidate = await add('candidates', {
      full_name: 'Ada Obi',
      email: `ada.${mark}@example.com`,
    });
    const application = await add('applications', {
      job_id: job,
      candidate_id: candidate,
      current_stage: stage,
    });
    const interview = await add('interviews', {
      application_id: application,
      stage: 'final',
      scheduled_for: '2027-01-05T10:00:00Z',
      duration_mins: 30,
    });

    return {
      employee,
      colleague,
      user: userId,
      location,
      department,
      role,
      schedule,
      payGroup,
      deductionType: deductionType.id,
      group,
      benefitGroup,
      asset,
      template,
      templateStage,
      job,
      stage,
      nextStage,
      application,
      interview,
      costCenter: await add('cost_centers', {
        company_id,
        code: `C-${mark}`,
        name: 'Main',
        budget: 0,
      }),
      folder: await add('company_file_folders', {
        company_id,
        name: 'Policies',
      }),
      allowance: await add('pay_group_allowances', {
        pay_group_id: payGroup,
        allowance_type: 'transport',
        value_type: 'fixed',
        fixed_amount: 5000,
      }),
      deduction: await add('employee_deductions', {
        employee_id: employee,
        deduction_type_id: deductionType.id,
        rate_type: 'fixed',
        rate_value: 5000,
        start_date: '2026-01-01',
      }),
      offCycle: await add('off_cycle_payroll', {
        company_id,
        payroll_run_id: '00000000-0000-4000-8000-000000000001',
        employee_id: employee,
        type: 'bonus',
        amount: 1000,
        payroll_date: '2026-11-30',
      }),
      assetRequest: await add('asset_requests', {
        company_id,
        employee_id: employee,
        request_date: '2026-11-02',
        asset_type: 'Laptop',
        purpose: 'Work',
        urgency: 'Normal',
      }),
      assetReport: await add('asset_reports', {
        company_id,
        employee_id: employee,
        asset_id: asset,
        report_type: 'Damaged',
        description: 'Cracked screen',
      }),
      category,
      announcement: await add('announcements', {
        company_id,
        created_by: userId,
        category_id: category,
        title: 'Hello',
        body: 'All',
      }),
      benefitPlan: await add('benefit_plans', {
        company_id,
        benefit_group_id: benefitGroup,
        name: 'Health',
        category: 'Health',
        coverage_options: ['Single'],
        cost: { Single: '1000' },
        start_date: '2026-01-01',
        split: 'employer',
      }),
      expense: await add('expenses', {
        company_id,
        employee_id: employee,
        date: '2026-11-02',
        category: 'Travel',
        purpose: 'Client visit',
        amount: 2500,
      }),
      cycle: await add('performance_cycles', {
        company_id,
        name: 'Second half',
        start_date: '2026-07-01',
        end_date: '2026-12-31',
      }),
      feedback: await add('performance_feedback', {
        company_id,
        sender_id: userId,
        recipient_id: employee,
        type: 'peer',
      }),
      question: await add('performance_feedback_questions', {
        company_id,
        type: 'peer',
        question: 'What went well?',
        // After the questions every company starts with.
        order: 11,
      }),
      otherQuestion: await add('performance_feedback_questions', {
        company_id,
        type: 'peer',
        question: 'What could be better?',
        order: 12,
      }),
      competency: await add('performance_competencies', {
        company_id,
        name: 'Teamwork',
      }),
      scorecard: await add('scorecard_templates', { company_id, name: 'Card' }),
      emailTemplate: await add('interview_email_templates', {
        company_id,
        name: 'Invite',
        subject: 'Your interview',
        body: 'Hello',
      }),
      offerTemplate: await add('offer_letter_templates', {
        company_id,
        name: 'Offer',
        content: 'Dear Ada',
      }),
      shift: await add('shifts', {
        company_id,
        name: 'Day',
        start_time: '08:00',
        end_time: '17:00',
        working_days: ['monday'],
      }),
      leaveType: await add('leave_types', { company_id, name: 'Annual' }),
    };
  }

  async function setUp(): Promise<Company> {
    const owner = await h.registerCompany('super_admin');
    const token = (await h.signIn(owner.email, owner.password)).token!;
    await addReferenceData(h, owner.companyId);
    await importDemoEmployees(h, token, h.unique());
    const ids = await recordsFor(owner.companyId, owner.userId);
    return { id: owner.companyId, userId: owner.userId, token, ids };
  }

  beforeAll(async () => {
    h = await startApp();
    ours = await setUp();
    theirs = await setUp();
    await h.sql(
      `insert into company_settings (company_id, key, value)
       values ($1, 'payroll.multi_level_approval', 'true')
       on conflict (company_id, key) do update set value = excluded.value`,
      [ours.id],
    );
    await h.get(CacheService).bumpCompanyVersion(ours.id);
    // A worked-out pay run, and a tax return made from it.
    const run = await as(
      ours,
      'POST',
      'payroll/calculate-payroll-for-company/2026-11-30',
    );
    if (run.status >= 300) throw new Error(JSON.stringify(run.json));
    ours.ids.run = run.data.payrollRunId as string;
    const [line] = await h.sql<{ id: string }>(
      'select id from payroll where payroll_run_id = $1 limit 1',
      [ours.ids.run],
    );
    ours.ids.taxFiling = await add('tax_filings', {
      company_id: ours.id,
      payroll_id: line.id,
      tax_type: 'PAYE',
      payroll_month: '2026-11',
      company_tin: '12345678-0001',
    });
  });
  afterAll(() => h?.stop());

  /** Everything a company holds in these tables, to compare before and after. */
  const TABLES = [
    'announcement_categories',
    'announcements',
    'asset_reports',
    'asset_requests',
    'assets',
    'benefit_groups',
    'benefit_plans',
    'payroll_bonuses',
    'company_locations',
    'departments',
    'company_file_folders',
    'employees',
    'expenses',
    'leave_requests',
    'off_cycle_payroll',
    'pay_groups',
    'pay_schedules',
    'payroll',
    'payroll_adjustments',
    'performance_cycles',
    'performance_feedback',
    'performance_feedback_questions',
    'performance_review_questions',
    'pipeline_templates',
    'job_postings',
    'shifts',
    'tax_filings',
  ];
  const CHILDREN = {
    pay_group_allowances:
      'pay_group_id in (select id from pay_groups where company_id = $1)',
    employee_deductions:
      'employee_id in (select id from employees where company_id = $1)',
    pipeline_template_stages:
      'template_id in (select id from pipeline_templates where company_id = $1)',
    pipeline_stages:
      'job_id in (select id from job_postings where company_id = $1)',
    applications:
      'job_id in (select id from job_postings where company_id = $1)',
    application_form_configs:
      'job_id in (select id from job_postings where company_id = $1)',
    interviews: `application_id in (select a.id from applications a
      join job_postings j on j.id = a.job_id where j.company_id = $1)`,
    location_managers:
      'location_id in (select id from company_locations where company_id = $1)',
  };
  async function holdings(companyId: string) {
    const found: Record<string, unknown> = {};
    const wanted = [
      ...TABLES.map((t) => [t, 'company_id = $1']),
      ...Object.entries(CHILDREN),
    ];
    for (const [table, where] of wanted) {
      found[table] = await h.sql(
        `select * from ${table} where ${where} order by id`,
        [companyId],
      );
    }
    return found;
  }

  /** Sends each request as the second company and lists what each got. */
  async function askAll(requests: [string, string, unknown?][]) {
    const got: string[] = [];
    for (const [method, path, body] of requests) {
      const res = await as(theirs, method, path, body);
      got.push(`${res.status} ${method} ${path}`);
    }
    return got;
  }
  const notFound = (requests: [string, string, unknown?][]) =>
    requests.map(([method, path]) => `404 ${method} ${path}`);

  const asset = (ids: Ids) => ({
    name: 'Phone',
    category: 'Phone',
    serialNumber: `P-${h.unique()}`,
    purchasePrice: '1000',
    purchaseDate: '2026-02-02',
    locationId: ids.location,
  });
  const interviewFor = (ids: Ids) => ({
    applicationId: ids.application,
    stage: 'final',
    scheduledFor: '2027-01-06T10:00:00Z',
    durationMins: 30,
    interviewerIds: [ids.user],
    scorecardTemplateId: ids.scorecard,
    emailTemplateId: ids.emailTemplate,
  });
  const offerFor = (ids: Ids) => ({
    applicationId: ids.application,
    templateId: ids.offerTemplate,
    newStageId: ids.nextStage,
    pdfData: {},
  });
  const benefitPlanFor = (ids: Ids) => ({
    benefitGroupId: ids.benefitGroup,
    name: 'Dental',
    category: 'Dental',
    coverageOptions: ['Single'],
    cost: { Single: '1000' },
    startDate: '2026-02-01',
    split: 'employer',
  });
  const jobFrom = (pipelineTemplateId: string) => ({
    pipelineTemplateId,
    title: 'Cook',
    jobType: 'onsite',
    employmentType: 'permanent',
    salaryRangeFrom: 1,
    salaryRangeTo: 2,
    currency: 'NGN',
    responsibilities: ['Cook'],
    requirements: ['Cooking'],
    benefits: [],
  });
  const shiftAt = (locationId: string) => ({
    name: 'Night',
    startTime: '18:00',
    endTime: '23:00',
    workingDays: ['monday'],
    locationId,
  });
  const allowanceFor = (payGroupId: string) => ({
    payGroupId,
    allowanceType: 'meals',
    valueType: 'fixed',
    fixedAmount: 100,
  });
  const deductionFor = (employeeId: string) => ({
    employeeId,
    deductionTypeId: ours.ids.deductionType,
    rateType: 'fixed',
    rateValue: '10',
    startDate: '2026-02-01',
  });

  const payFrequency = {
    payFrequency: 'weekly',
    startDate: '2026-01-01',
    weekendAdjustment: 'none',
    holidayAdjustment: 'none',
    countryCode: 'NG',
  };

  it('finds nothing of another company’s, and changes nothing', async () => {
    const { ids } = ours;
    const before = await holdings(ours.id);
    const requests: [string, string, unknown?][] = [
      // Company
      ['GET', `locations/${ids.location}`],
      ['PATCH', `locations/${ids.location}`, { name: 'Changed' }],
      ['DELETE', `locations/${ids.location}`],
      ['GET', `locations/${ids.location}/managers`],
      ['POST', `locations/${ids.location}/${theirs.ids.employee}`],
      ['DELETE', `locations/${ids.location}/${ids.employee}`],
      ['GET', `documents/folders/${ids.folder}`],
      ['PATCH', `documents/folders/${ids.folder}`, { name: 'Changed' }],
      ['DELETE', `documents/folders/${ids.folder}`],
      // Pay
      ['PATCH', `tax/${ids.taxFiling}`, { status: 'filed' }],
      ['GET', `payroll-allowances/${ids.allowance}`],
      ['PATCH', `payroll-allowances/${ids.allowance}`, { allowanceType: 'x' }],
      ['DELETE', `payroll-allowances/${ids.allowance}`],
      [
        'PATCH',
        `deductions/employee-deductions/${ids.deduction}`,
        deductionFor(theirs.ids.employee),
      ],
      ['DELETE', `deductions/employee-deductions/${ids.deduction}`],
      ['GET', `pay-groups/${ids.payGroup}`],
      ['PATCH', `pay-groups/${ids.payGroup}`, { name: 'Changed' }],
      ['DELETE', `pay-groups/${ids.payGroup}`],
      ['GET', `pay-groups/${ids.payGroup}/employees`],
      ['POST', `pay-groups/${ids.payGroup}/employees`, [theirs.ids.employee]],
      [
        'DELETE',
        `pay-groups/${ids.payGroup}/employees`,
        { employee_id: ids.employee },
      ],
      ['GET', `pay-schedules/${ids.schedule}`],
      ['PATCH', `pay-schedules/${ids.schedule}`, payFrequency],
      ['DELETE', `pay-schedules/${ids.schedule}`],
      ['DELETE', `off-cycle/${ids.offCycle}`],
      ['PATCH', `payroll/${ids.run}/send-for-approval`],
      ['PATCH', `payroll/${ids.run}/approve`, { remarks: 'Fine' }],
      ['PATCH', `payroll/${ids.run}/payment-in-progress`],
      // Assets, claims, news and benefits
      ['GET', `assets/${ids.asset}`],
      ['PATCH', `assets/${ids.asset}`, { name: 'Changed' }],
      ['PATCH', `assets/${ids.asset}/status`, { status: 'lost' }],
      ['DELETE', `assets/${ids.asset}`],
      ['GET', `asset-requests/${ids.assetRequest}`],
      ['PATCH', `asset-requests/${ids.assetRequest}`, { purpose: 'x' }],
      [
        'PATCH',
        `asset-requests/${ids.assetRequest}/approve`,
        { action: 'approved' },
      ],
      ['GET', `asset-reports/${ids.assetReport}`],
      ['PATCH', `announcement/category/${ids.category}`, { name: 'x' }],
      ['DELETE', `announcement/category/${ids.category}`],
      ['GET', `benefit-plan/${ids.benefitPlan}`],
      ['PATCH', `benefit-plan/${ids.benefitPlan}`, { name: 'x' }],
      ['DELETE', `benefit-plan/${ids.benefitPlan}`],
      ['PATCH', `expenses/${ids.expense}`, { purpose: 'x' }],
      ['PATCH', `expenses/${ids.expense}/approve`, { action: 'approved' }],
      ['DELETE', `expenses/${ids.expense}`],
      // Performance
      ['GET', `performance-cycle/${ids.cycle}`],
      ['GET', `feedback/${ids.feedback}`],
      ['PATCH', `feedback/${ids.feedback}`, { type: 'self' }],
      ['DELETE', `feedback/${ids.feedback}`],
      ['GET', `feedback-questions/${ids.question}`],
      ['PATCH', `feedback-questions/${ids.question}`, { question: 'x' }],
      ['DELETE', `feedback-questions/${ids.question}`],
      // Hiring
      ['GET', `pipeline/template/${ids.template}`],
      [
        'PATCH',
        `pipeline/template/${ids.template}`,
        { name: 'x', stages: ['x'] },
      ],
      ['DELETE', `pipeline/template/${ids.template}`],
      [
        'POST',
        `jobs/${ids.job}/application-form`,
        { config: { style: 'resume_only' } },
      ],
      [
        'PATCH',
        `interviews/${ids.interview}/reschedule`,
        interviewFor(theirs.ids),
      ],
    ];
    expect(await askAll(requests)).toEqual(notFound(requests));
    expect(await holdings(ours.id)).toEqual(before);
  });

  it('won’t link its own records to another company’s', async () => {
    const mine = theirs.ids;
    const { ids } = ours;
    const before = await holdings(ours.id);
    const beforeTheirs = await holdings(theirs.id);
    const requests: [string, string, unknown?][] = [
      ['POST', `locations/${mine.location}/${ids.employee}`],
      [
        'POST',
        'documents/folders',
        {
          name: 'Shared',
          parentId: null,
          permissionControlled: true,
          departmentIds: [ids.department],
        },
      ],
      ['POST', 'payroll-allowances', allowanceFor(ids.payGroup)],
      [
        'POST',
        'deductions/employee-deductions',
        { ...deductionFor(ids.employee), deductionTypeId: mine.deductionType },
      ],
      ['PATCH', `pay-groups/${mine.payGroup}`, { payScheduleId: ids.schedule }],
      ['POST', `pay-groups/${mine.payGroup}/employees`, [ids.employee]],
      [
        'POST',
        'off-cycle',
        {
          employeeId: ids.employee,
          type: 'bonus',
          amount: '10',
          payrollDate: '2026-12-31',
        },
      ],
      [
        'POST',
        'bonuses',
        {
          employeeId: ids.employee,
          bonusType: 'Thirteenth month',
          amount: '10',
          effectiveDate: '2026-12-31',
        },
      ],
      [
        'POST',
        'payroll-adjustments',
        {
          employeeId: ids.employee,
          type: 'deduction',
          amount: 10,
          payrollDate: '2026-12-31',
        },
      ],
      ['POST', 'assets', { ...asset(mine), locationId: ids.location }],
      ['POST', 'assets', { ...asset(mine), employeeId: ids.employee }],
      ['PATCH', `assets/${mine.asset}`, { employeeId: ids.employee }],
      [
        'POST',
        'asset-requests',
        {
          employeeId: ids.employee,
          requestDate: '2026-11-03',
          assetType: 'Phone',
          purpose: 'Work',
          urgency: 'Normal',
        },
      ],
      [
        'POST',
        'asset-reports',
        {
          employeeId: mine.employee,
          assetId: ids.asset,
          reportType: 'Lost',
          description: 'Gone',
        },
      ],
      [
        'POST',
        'announcement',
        { title: 'Hi', body: 'All', departmentId: ids.department },
      ],
      [
        'PATCH',
        `announcement/${mine.announcement}`,
        { title: 'Hi', body: 'All', locationId: ids.location },
      ],
      ['POST', 'benefit-plan', benefitPlanFor(ids)],
      ['POST', 'benefit-groups', { name: 'x', teamId: ids.group, rules: {} }],
      [
        'POST',
        'expenses',
        {
          employeeId: ids.employee,
          date: '2026-11-03',
          category: 'Travel',
          purpose: 'Visit',
          amount: '10',
        },
      ],
      ['PATCH', `expenses/${mine.expense}`, { employeeId: ids.employee }],
      [
        'POST',
        'performance-seed/question',
        { question: 'x', type: 'text', competencyId: ids.competency },
      ],
      ['POST', 'department', { name: 'x', headId: ids.employee }],
      ['POST', 'department', { name: 'x', costCenterId: ids.costCenter }],
      [
        'PATCH',
        `department/${mine.department}`,
        { parentDepartmentId: ids.department },
      ],
      ['POST', 'shifts', shiftAt(ids.location)],
      ['PATCH', `shifts/${mine.shift}`, { locationId: ids.location }],
      [
        'POST',
        'leave-request',
        {
          employeeId: ids.employee,
          leaveTypeId: mine.leaveType,
          startDate: '2027-01-11',
          endDate: '2027-01-12',
          reason: 'Rest',
        },
      ],
      ['POST', 'jobs', jobFrom(ids.template)],
      [
        'PATCH',
        'applications/move-stage',
        { applicationId: mine.application, newStageId: ids.stage },
      ],
      [
        'POST',
        'interviews/schedule',
        { ...interviewFor(mine), interviewerIds: [ids.user] },
      ],
      [
        'PATCH',
        `interviews/${mine.interview}/reschedule`,
        { ...interviewFor(mine), scorecardTemplateId: ids.scorecard },
      ],
      [
        'POST',
        'interviews/schedule',
        { ...interviewFor(mine), emailTemplateId: ids.emailTemplate },
      ],
      ['POST', 'offers', { ...offerFor(mine), templateId: ids.offerTemplate }],
      ['POST', 'offers', { ...offerFor(mine), newStageId: ids.stage }],
      [
        'GET',
        `offers/variables?templateId=${ids.offerTemplate}&applicationId=${mine.application}`,
      ],
    ];
    expect(await askAll(requests)).toEqual(notFound(requests));
    expect(await holdings(ours.id)).toEqual(before);
    expect(await holdings(theirs.id)).toEqual(beforeTheirs);
  });

  it('keeps each person’s lists to their own company', async () => {
    const { ids } = theirs;
    const save = (lists: Record<string, string>) =>
      as(theirs, 'PATCH', `employees/${ids.employee}`, {
        employeeNumber: 'E-1',
        companyRoleId: ids.role,
        employmentStatus: 'active',
        employmentStartDate: '2026-01-05',
        confirmed: true,
        ...lists,
      });
    const lists = {
      departmentId: 'department',
      locationId: 'location',
      payGroupId: 'payGroup',
      costCenterId: 'costCenter',
    };
    const got: Record<string, number[]> = {};
    for (const [field, kind] of Object.entries(lists)) {
      got[field] = [
        (await save({ [field]: ids[kind] })).status,
        (await save({ [field]: ours.ids[kind] })).status,
      ];
    }
    expect(got).toEqual({
      departmentId: [200, 400],
      locationId: [200, 400],
      payGroupId: [200, 400],
      costCenterId: [200, 400],
    });
  });

  it('changes and removes one feedback question at a time', async () => {
    const texts = async () =>
      (
        await h.sql<{ question: string }>(
          `select question from performance_feedback_questions
           where company_id = $1 and type = 'peer' order by "order"`,
          [ours.id],
        )
      ).map((q) => q.question);
    const all = await texts();
    const path = `feedback-questions/${ours.ids.question}`;

    const changed = await as(ours, 'PATCH', path, { question: 'New words' });
    expect(changed.status).toBe(200);
    const after = all.map((q) => (q === 'What went well?' ? 'New words' : q));
    expect(await texts()).toEqual(after);

    expect((await as(ours, 'DELETE', path)).status).toBe(200);
    expect(await texts()).toEqual(after.filter((q) => q !== 'New words'));
  });

  it('still works for the company they belong to', async () => {
    const { ids } = ours;
    const requests: [string, string, unknown?][] = [
      ['GET', `locations/${ids.location}`],
      ['PATCH', `locations/${ids.location}`, { name: 'New name' }],
      ['POST', `locations/${ids.location}/${ids.employee}`],
      ['GET', `locations/${ids.location}/managers`],
      ['GET', `documents/folders/${ids.folder}`],
      ['PATCH', `tax/${ids.taxFiling}`, { status: 'filed' }],
      ['GET', `payroll-allowances/${ids.allowance}`],
      ['POST', 'payroll-allowances', allowanceFor(ids.payGroup)],
      [
        'PATCH',
        `payroll-allowances/${ids.allowance}`,
        { allowanceType: 'housing' },
      ],
      ['POST', 'deductions/employee-deductions', deductionFor(ids.colleague)],
      [
        'PATCH',
        `deductions/employee-deductions/${ids.deduction}`,
        { ...deductionFor(ids.employee), rateValue: '20' },
      ],
      ['GET', `pay-groups/${ids.payGroup}`],
      ['GET', `pay-groups/${ids.payGroup}/employees`],
      ['PATCH', `pay-groups/${ids.payGroup}`, { name: 'Monthly' }],
      ['GET', `pay-schedules/${ids.schedule}`],
      ['PATCH', `payroll/${ids.run}/send-for-approval`],
      ['GET', `assets/${ids.asset}`],
      ['POST', 'assets', { ...asset(ids), employeeId: ids.employee }],
      ['PATCH', `assets/${ids.asset}`, { name: 'Laptop 2' }],
      ['GET', `asset-requests/${ids.assetRequest}`],
      ['GET', `asset-reports/${ids.assetReport}`],
      ['PATCH', `announcement/category/${ids.category}`, { name: 'Updates' }],
      ['GET', `benefit-plan/${ids.benefitPlan}`],
      ['POST', 'benefit-plan', benefitPlanFor(ids)],
      ['PATCH', `expenses/${ids.expense}`, { purpose: 'Site visit' }],
      ['GET', `performance-cycle/${ids.cycle}`],
      ['GET', `feedback/${ids.feedback}`],
      [
        'POST',
        'performance-seed/question',
        { question: 'x', type: 'text', competencyId: ids.competency },
      ],
      [
        'PATCH',
        `department/${ids.department}`,
        { headId: ids.employee, costCenterId: ids.costCenter },
      ],
      ['POST', 'shifts', shiftAt(ids.location)],
      ['GET', `pipeline/template/${ids.template}`],
      ['POST', 'jobs', jobFrom(ids.template)],
      [
        'POST',
        `jobs/${ids.job}/application-form`,
        { config: { style: 'resume_only' } },
      ],
      [
        'PATCH',
        'applications/move-stage',
        { applicationId: ids.application, newStageId: ids.nextStage },
      ],
      ['POST', 'interviews/schedule', interviewFor(ids)],
      ['POST', 'offers', offerFor(ids)],
      ['DELETE', `expenses/${ids.expense}`],
      ['DELETE', `assets/${ids.asset}`],
      ['DELETE', `pipeline/template/${ids.template}`],
    ];
    const failed: string[] = [];
    for (const [method, path, body] of requests) {
      const res = await as(ours, method, path, body);
      if (res.status >= 300) {
        failed.push(
          `${res.status} ${method} ${path} ${JSON.stringify(res.json)}`,
        );
      }
    }
    expect(failed).toEqual([]);
  });

  it('offers everyone the ready-made pipelines, and lets nobody change them', async () => {
    const shared = await add('pipeline_templates', { name: 'Ready-made' });
    await add('pipeline_template_stages', {
      template_id: shared,
      name: 'Applied',
      order: 1,
    });
    const path = `pipeline/template/${shared}`;

    expect((await as(theirs, 'GET', path)).status).toBe(200);
    expect((await as(theirs, 'POST', 'jobs', jobFrom(shared))).status).toBe(
      201,
    );
    const change = { name: 'x', stages: ['x'] };
    expect((await as(theirs, 'PATCH', path, change)).status).toBe(404);
    expect((await as(theirs, 'DELETE', path)).status).toBe(404);
    const stages = await h.sql(
      'select name from pipeline_template_stages where template_id = $1',
      [shared],
    );
    expect(stages).toEqual([{ name: 'Applied' }]);
    await h.sql('delete from pipeline_templates where id = $1', [shared]);
  });
});
