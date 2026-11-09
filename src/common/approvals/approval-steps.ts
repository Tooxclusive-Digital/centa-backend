/**
 * One step in an approval chain, as saved in leave, expense and asset
 * settings. Older settings hold plain strings ("manager"), which still work.
 *
 * `approver` is one of:
 * - `manager`: the requester's line manager (else the default manager)
 * - `manager_of_manager`: their manager's manager
 * - `department_head`: the head of the requester's department
 * - `employee:<employeeId>` or `user:<userId>`: one named person
 * - a role name (`hr_manager`, `finance_officer`, …): anyone with that role
 *
 * `over`: the step only applies above this size, in days for leave and in
 * money for expenses. Leave it out to always apply.
 */
export type ApprovalStep = { approver: string; over?: number };

/** Names older settings and code used for the same approver. */
const ALIASES: Record<string, string> = {
  line_manager: 'manager',
  skip_manager: 'manager_of_manager',
  hr: 'hr_manager',
  ceo: 'super_admin',
  finance_manager: 'finance_officer',
};

export const canonicalApprover = (approver: string) =>
  ALIASES[approver] ?? approver;

const PERSON_STEPS = new Set([
  'manager',
  'manager_of_manager',
  'department_head',
]);

/** Steps that name one person, as opposed to anyone holding a role. */
export const isPersonStep = (approver: string) => {
  const canonical = canonicalApprover(approver);
  return (
    PERSON_STEPS.has(canonical) ||
    canonical.startsWith('user:') ||
    canonical.startsWith('employee:')
  );
};

/** Roles that can act on anything once it has escalated. */
export const ESCALATION_ROLES = ['super_admin', 'admin', 'hr_manager'];

/** Parses saved chains: arrays of strings or `{ approver, over }`, or their JSON. */
export function normalizeSteps(raw: unknown): ApprovalStep[] {
  let value = raw;
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      value = [value];
    }
  }
  if (!Array.isArray(value)) return [];
  const steps: ApprovalStep[] = [];
  for (const item of value) {
    if (typeof item === 'string' && item.trim()) {
      steps.push({ approver: canonicalApprover(item.trim()) });
    } else if (
      item &&
      typeof item === 'object' &&
      typeof (item as ApprovalStep).approver === 'string'
    ) {
      const { approver, over } = item as ApprovalStep;
      const limit = Number(over);
      steps.push({
        approver: canonicalApprover(approver),
        ...(Number.isFinite(limit) && limit > 0 ? { over: limit } : {}),
      });
    }
  }
  return steps;
}

/** The steps that apply to a request of this size. The first always does. */
export function stepsFor(raw: unknown, size: number): ApprovalStep[] {
  return normalizeSteps(raw).filter(
    (step, index) => index === 0 || step.over === undefined || size > step.over,
  );
}

const ROLE_LABELS: Record<string, string> = {
  manager: 'Line manager',
  manager_of_manager: 'Manager’s manager',
  department_head: 'Department head',
  hr_manager: 'HR manager',
  super_admin: 'Super admin',
  admin: 'Admin',
  finance_officer: 'Finance',
  payroll_specialist: 'Payroll',
  it_manager: 'IT',
};

export function stepLabel(approver: string, personName?: string | null) {
  const canonical = canonicalApprover(approver);
  if (canonical.startsWith('user:') || canonical.startsWith('employee:')) {
    return personName ?? 'A named person';
  }
  return (
    ROLE_LABELS[canonical] ??
    canonical.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
  );
}
