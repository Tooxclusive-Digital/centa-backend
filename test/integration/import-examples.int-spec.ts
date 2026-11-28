import { readFileSync } from 'fs';
import { join } from 'path';

import { addReferenceData } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * The example files people download from each "Import" dialog
 * (templates/import-examples, hosted on S3) import cleanly, in the order a
 * new company would use them. Names they refer to (offices, pay groups,
 * departments) come from the reference data, as a real company's would.
 */
const EXAMPLES = join(__dirname, '../../templates/import-examples');

const steps: [file: string, endpoint: string][] = [
  ['departments.csv', '/api/department/bulk'],
  ['job-roles.csv', '/api/job-roles/bulk'],
  ['cost-centers.csv', '/api/cost-centers/bulk'],
  ['employees.csv', '/api/employees/bulk'],
  ['leave-types.csv', '/api/leave-types/bulk'],
  ['leave-policies.csv', '/api/leave-policy/bulk'],
  ['holidays.csv', '/api/holidays/bulk'],
  ['shifts.csv', '/api/shifts/bulk'],
  ['assets.csv', '/api/assets/bulk'],
  ['reimbursements.csv', '/api/expenses/bulk'],
];

describe('import example files', () => {
  let h: Harness;
  let token: string;
  let run: string;
  let companyId: string;

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    token = (await h.signIn(company.email, company.password)).token!;
  });
  afterAll(() => h?.stop());

  it.each(steps)('%s imports through %s', async (file, endpoint) => {
    // Emails are unique across companies, so each run uses its own.
    const text = readFileSync(join(EXAMPLES, file), 'utf8').replace(
      /@example\.com/g,
      `@${run}.example.com`,
    );
    const form = new FormData();
    form.append('file', new Blob([text], { type: 'text/csv' }), file);
    const res = await h.api('POST', endpoint, { token, form });
    if (res.status >= 300) {
      throw new Error(`${file}: ${res.status} ${JSON.stringify(res.json)}`);
    }
  });

  it('reads "false" as no and day names as working days', async () => {
    const shifts = await h.sql<{
      name: string;
      allow_early_clock_in: boolean;
      allow_late_clock_out: boolean;
      working_days: string[];
    }>(
      `select name, allow_early_clock_in, allow_late_clock_out, working_days
       from shifts where company_id = $1 order by name`,
      [companyId],
    );
    expect(shifts).toEqual([
      {
        name: 'Warehouse Evening',
        allow_early_clock_in: false,
        allow_late_clock_out: true,
        working_days: ['monday', 'wednesday', 'friday', 'saturday'],
      },
      {
        name: 'Weekday Morning',
        allow_early_clock_in: true,
        allow_late_clock_out: false,
        working_days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      },
    ]);
  });
});
