import { readFileSync } from 'fs';
import { join } from 'path';

import type { Harness } from './harness';

/** What a company sets up before importing: the names the CSV refers to. */
export async function addReferenceData(h: Harness, companyId: string) {
  await h.sql(
    `insert into departments (company_id, name)
     select $1, d from unnest($2::text[]) d`,
    [
      companyId,
      ['Executive', 'Operations', 'Finance', 'People', 'Sales', 'Logistics'],
    ],
  );
  await h.sql(
    `insert into job_roles (company_id, title)
     select $1, t from unnest($2::text[]) t`,
    [
      companyId,
      [
        'Managing Director',
        'Operations Manager',
        'Finance Manager',
        'HR Manager',
        'Sales Supervisor',
        'Operations Analyst',
        'Operations Supervisor',
        'Driver',
        'Warehouse Assistant',
        'Finance Associate',
        'Payroll Specialist',
        'Recruiter',
        'Sales Executive',
      ],
    ],
  );
  await h.sql(
    `insert into company_locations (company_id, name, country)
     values ($1, 'Ikeja Office', 'nigeria'), ($1, 'Apapa Warehouse', 'nigeria')`,
    [companyId],
  );
  await h.sql(
    `with s as (insert into pay_schedules (company_id, start_date) values ($1, '2026-01-01') returning id)
     insert into pay_groups (company_id, name, pay_schedule_id) select $1, 'Monthly Staff', id from s`,
    [companyId],
  );
}

const demoCsv = readFileSync(
  join(__dirname, '../fixtures/demo-employees.csv'),
  'utf8',
);

/** The demo CSV with emails unique to this run (emails are unique across companies). */
export const demoCsvFor = (run: string) =>
  demoCsv.replace(/@example\.com/g, `@${run}.example.com`);

/** Imports the 16 demo employees into a company that has its reference data. */
export async function importDemoEmployees(
  h: Harness,
  token: string,
  run: string,
) {
  const form = new FormData();
  form.append(
    'file',
    new Blob([demoCsvFor(run)], { type: 'text/csv' }),
    'demo-employees.csv',
  );
  const res = await h.api('POST', '/api/employees/bulk', { token, form });
  if (res.status !== 201) {
    throw new Error(`import failed: ${res.status} ${JSON.stringify(res.json)}`);
  }
}
