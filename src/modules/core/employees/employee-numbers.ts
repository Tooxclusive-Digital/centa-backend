import { eq } from 'drizzle-orm';
import type { db } from 'src/drizzle/types/drizzle';
import { employees } from './schema/employee.schema';
import { employeeSequences } from './schema/employee-sequences.schema';

/** How a generated employee ID looks: HR01, HR02, … HR100. */
export const formatEmployeeNumber = (n: number) =>
  `HR${String(n).padStart(2, '0')}`;

/**
 * The next `count` free employee IDs for a company, moving its counter past
 * them. A number someone already has (typed by hand, or from an upload) is
 * skipped, as is any in `alsoTaken`.
 */
export async function reserveEmployeeNumbers(
  trx: db,
  companyId: string,
  count: number,
  alsoTaken: Iterable<string> = [],
): Promise<string[]> {
  if (count <= 0) return [];

  const [seq] = await trx
    .select({ next: employeeSequences.nextNumber })
    .from(employeeSequences)
    .where(eq(employeeSequences.companyId, companyId))
    .for('update')
    .execute();

  const taken = new Set(
    (
      await trx
        .select({ number: employees.employeeNumber })
        .from(employees)
        .where(eq(employees.companyId, companyId))
        .execute()
    ).map((row) => row.number.trim().toUpperCase()),
  );
  for (const number of alsoTaken) taken.add(number.trim().toUpperCase());

  let n = seq?.next ?? 1;
  const numbers: string[] = [];
  while (numbers.length < count) {
    const candidate = formatEmployeeNumber(n);
    n += 1;
    if (taken.has(candidate)) continue;
    taken.add(candidate);
    numbers.push(candidate);
  }

  if (seq) {
    await trx
      .update(employeeSequences)
      .set({ nextNumber: n })
      .where(eq(employeeSequences.companyId, companyId))
      .execute();
  } else {
    await trx
      .insert(employeeSequences)
      .values({ companyId, nextNumber: n })
      .execute();
  }
  return numbers;
}
