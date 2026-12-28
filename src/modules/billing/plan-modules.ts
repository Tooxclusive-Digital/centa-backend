import { AssetPermissions } from 'src/modules/auth/permissions/permission-keys/assets';
import { BenefitPermissions } from 'src/modules/auth/permissions/permission-keys/benefits';
import { ExpensePermissions } from 'src/modules/auth/permissions/permission-keys/expenses';
import { PayrollPermissions } from 'src/modules/auth/permissions/permission-keys/payroll';
import { PerformancePermissions } from 'src/modules/auth/permissions/permission-keys/performance';
import { RecruitPermissions } from 'src/modules/auth/permissions/permission-keys/recruit';
import { SalaryAdvancePermissions } from 'src/modules/auth/permissions/permission-keys/salary_advance';
import { TaxPermissions } from 'src/modules/auth/permissions/permission-keys/tax';

/**
 * The modules a plan can include. Everything else (staff, leave,
 * attendance, announcements, documents, the employee app, roles, billing)
 * is in every plan.
 */
export const PLAN_MODULES = [
  'payroll',
  'expenses',
  'assets',
  'performance',
  'recruitment',
  'benefits',
] as const;

export type PlanModule = (typeof PLAN_MODULES)[number];

export const MODULE_LABELS: Record<PlanModule, string> = {
  payroll: 'Payroll',
  expenses: 'Reimbursements',
  assets: 'Assets',
  performance: 'Performance',
  recruitment: 'Hiring',
  benefits: 'Benefits',
};

/** What every plan includes, for the Billing and plan page. */
export const CORE_FEATURES =
  'Staff records, leave, attendance, announcements, documents and the employee app';

/**
 * The permissions each module grants. A plan without the module takes them
 * away from every role, so its pages and endpoints close together.
 * Salary advances and tax filings are paid back and remitted through
 * payroll, so they go with it.
 */
const MODULE_PERMISSIONS: Record<PlanModule, readonly string[]> = {
  payroll: [
    ...PayrollPermissions,
    ...TaxPermissions,
    ...SalaryAdvancePermissions,
  ],
  expenses: ExpensePermissions,
  assets: AssetPermissions,
  performance: PerformancePermissions,
  recruitment: RecruitPermissions,
  benefits: BenefitPermissions,
};

const MODULE_OF = new Map<string, PlanModule>(
  PLAN_MODULES.flatMap((module) =>
    MODULE_PERMISSIONS[module].map((key) => [key, module] as const),
  ),
);

/** The module a permission belongs to, or null when every plan has it. */
export function moduleOfPermission(key: string): PlanModule | null {
  return MODULE_OF.get(key) ?? null;
}

export function isPlanModule(value: string): value is PlanModule {
  return (PLAN_MODULES as readonly string[]).includes(value);
}

/** A role's permissions, less those of the modules the plan leaves out. */
export function permissionsAllowedByPlan(
  keys: readonly string[],
  modules: readonly string[],
): string[] {
  return keys.filter((key) => {
    const module = moduleOfPermission(key);
    return !module || modules.includes(module);
  });
}

/** The first of these permissions whose module the plan leaves out. */
export function moduleMissingFromPlan(
  keys: readonly string[],
  modules: readonly string[],
): PlanModule | null {
  for (const key of keys) {
    const module = moduleOfPermission(key);
    if (module && !modules.includes(module)) return module;
  }
  return null;
}

/**
 * The plans a new database starts with: migration 0034's seed, with the
 * minimums from 0055.
 * Prices are naira per active employee per month; Enterprise is agreed.
 */
export const DEFAULT_PLANS: ReadonlyArray<{
  key: string;
  name: string;
  rank: number;
  pricePerEmployeeNGN: number | null;
  minimumMonthlyNGN: number | null;
  modules: readonly PlanModule[];
}> = [
  {
    key: 'starter',
    name: 'Starter',
    rank: 1,
    pricePerEmployeeNGN: 800,
    minimumMonthlyNGN: 15000,
    modules: [],
  },
  {
    key: 'growth',
    name: 'Growth',
    rank: 2,
    pricePerEmployeeNGN: 1500,
    minimumMonthlyNGN: 20000,
    modules: ['payroll', 'expenses', 'assets'],
  },
  {
    key: 'pro',
    name: 'Pro',
    rank: 3,
    pricePerEmployeeNGN: 2500,
    minimumMonthlyNGN: 40000,
    modules: PLAN_MODULES,
  },
  {
    key: 'enterprise',
    name: 'Enterprise',
    rank: 4,
    pricePerEmployeeNGN: null,
    minimumMonthlyNGN: null,
    modules: PLAN_MODULES,
  },
];
