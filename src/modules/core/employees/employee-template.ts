import { and, asc, eq, sql } from 'drizzle-orm';
import { Workbook } from 'exceljs';
import type { db } from 'src/drizzle/types/drizzle';
import { companyLocations, departments, jobRoles } from 'src/drizzle/schema';
import { payGroups } from 'src/modules/payroll/schema/pay-groups.schema';
import { MAX_IMPORT_ROWS } from './employee-import-fields';

type Column = {
  header: string;
  width: number;
  required?: boolean;
  note?: string;
  /** Names to pick from. */
  options?: string[];
  /** Nothing outside `options` is accepted. */
  only?: boolean;
};

/**
 * The spreadsheet to fill in for an upload. The first four columns are all
 * anyone needs. Department, job role, location and pay group suggest the
 * company's own names, and the first three also take new ones.
 */
export async function employeeTemplate(
  database: db,
  companyId: string,
): Promise<Workbook> {
  const [depts, roles, places, groups] = await Promise.all([
    database
      .select({ name: departments.name })
      .from(departments)
      .where(eq(departments.companyId, companyId))
      .orderBy(asc(departments.name))
      .execute(),
    database
      .select({ name: jobRoles.title })
      .from(jobRoles)
      .where(eq(jobRoles.companyId, companyId))
      .orderBy(asc(jobRoles.title))
      .execute(),
    database
      .select({ name: companyLocations.name })
      .from(companyLocations)
      .where(
        and(
          eq(companyLocations.companyId, companyId),
          sql`${companyLocations.isActive} is distinct from false`,
        ),
      )
      .orderBy(asc(companyLocations.name))
      .execute(),
    database
      .select({ name: payGroups.name })
      .from(payGroups)
      .where(
        and(eq(payGroups.companyId, companyId), eq(payGroups.isDeleted, false)),
      )
      .orderBy(asc(payGroups.name))
      .execute(),
  ]);
  const names = (rows: { name: string }[]) => rows.map((row) => row.name);

  const columns: Column[] = [
    { header: 'First Name', width: 18, required: true },
    { header: 'Last Name', width: 18, required: true },
    { header: 'Email', width: 32, required: true },
    {
      header: 'Start Date',
      width: 16,
      required: true,
      note: 'Day first, such as 15/01/2026.',
    },
    {
      header: 'Employee Number',
      width: 18,
      note: 'Leave it blank and Centa gives them the next free one.',
    },
    {
      header: 'Department',
      width: 22,
      options: names(depts),
      note: 'A new name is added for you.',
    },
    {
      header: 'Job Role',
      width: 26,
      options: names(roles),
      note: 'A new name is added for you.',
    },
    {
      header: 'Location',
      width: 22,
      options: names(places),
      note: 'Blank means your main office. A new name is added for you.',
    },
    { header: 'Pay Group', width: 20, options: names(groups), only: true },
    {
      header: 'Employment Status',
      width: 20,
      options: ['Active', 'Probation', 'On leave'],
      only: true,
      note: 'Blank means Active.',
    },
    {
      header: 'Gross Salary',
      width: 16,
      note: 'For a year, in naira. You can add it later, before payroll.',
    },
    {
      header: 'Manager Email',
      width: 32,
      note: 'The work email of the person they report to.',
    },
  ];

  const workbook = new Workbook();
  const sheet = workbook.addWorksheet('Employees');
  sheet.columns = columns.map(({ header, width }) => ({
    header,
    key: header,
    width,
  }));
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  const lists = workbook.addWorksheet('Lists', { state: 'hidden' });

  columns.forEach((column, index) => {
    const at = index + 1;
    const heading = sheet.getCell(1, at);
    heading.font = { bold: !!column.required };
    heading.note = [column.required ? 'Required.' : 'Optional.', column.note]
      .filter(Boolean)
      .join(' ');

    const options = column.options ?? [];
    if (!options.length) return;
    options.forEach((name, i) => {
      lists.getCell(i + 1, at).value = name;
    });
    const letter = lists.getColumn(at).letter;
    const range = `Lists!$${letter}$1:$${letter}$${options.length}`;
    for (let row = 2; row <= MAX_IMPORT_ROWS + 1; row++) {
      sheet.getCell(row, at).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [range],
        showErrorMessage: !!column.only,
        errorTitle: column.header,
        error: 'Pick one from the list, or leave it blank.',
      };
    }
  });

  return workbook;
}
