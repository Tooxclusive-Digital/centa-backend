/**
 * The columns an employee upload understands, and how a cell becomes a value.
 * Files come from anywhere (another HR system, a payroll sheet), so headers
 * are matched loosely and every column but name, email and start date is
 * optional. The dashboard keeps the same list to guess its column matching.
 */

/** The most people one upload can hold. */
export const MAX_IMPORT_ROWS = 600;

export const IMPORT_FIELDS = [
  {
    key: 'firstName',
    label: 'First Name',
    aliases: ['first name', 'firstname', 'first', 'given name', 'forename'],
  },
  {
    key: 'lastName',
    label: 'Last Name',
    aliases: ['last name', 'lastname', 'surname', 'family name'],
  },
  {
    key: 'fullName',
    label: 'Full Name',
    aliases: ['full name', 'name', 'employee name', 'staff name'],
  },
  {
    key: 'email',
    label: 'Email',
    aliases: [
      'email',
      'e mail',
      'email address',
      'work email',
      'official email',
      'company email',
    ],
  },
  {
    key: 'startDate',
    label: 'Start Date',
    aliases: [
      'start date',
      'effective date',
      'employment start date',
      'date joined',
      'joining date',
      'date of joining',
      'employment date',
      'hire date',
      'date hired',
      'resumption date',
    ],
  },
  {
    key: 'employeeNumber',
    label: 'Employee Number',
    aliases: [
      'employee number',
      'employee no',
      'employee id',
      'staff id',
      'staff number',
      'staff no',
      'emp no',
      'emp id',
    ],
  },
  {
    key: 'department',
    label: 'Department',
    aliases: ['department', 'dept', 'team', 'unit'],
  },
  {
    key: 'jobRole',
    label: 'Job Role',
    aliases: ['job role', 'job title', 'title', 'position', 'designation'],
  },
  {
    key: 'location',
    label: 'Location',
    aliases: ['location', 'office', 'branch', 'store', 'site', 'work location'],
  },
  {
    key: 'payGroup',
    label: 'Pay Group',
    aliases: ['pay group', 'paygroup', 'payroll group'],
  },
  {
    key: 'employmentStatus',
    label: 'Employment Status',
    aliases: ['employment status', 'status', 'employee status'],
  },
  {
    key: 'grossSalary',
    label: 'Gross Salary',
    aliases: [
      'gross salary',
      'annual gross',
      'annual gross salary',
      'annual salary',
      'yearly salary',
      'yearly gross salary',
      'gross pay',
    ],
  },
  {
    key: 'role',
    label: 'Role',
    aliases: ['role', 'access role', 'user role', 'centa role'],
  },
  {
    key: 'managerEmail',
    label: 'Manager Email',
    aliases: [
      'manager email',
      'line manager email',
      'reports to email',
      'supervisor email',
    ],
  },
  // Older example files had these two. Still read, no longer asked for:
  // Confirmed follows from the status, and heads are set on the department.
  { key: 'confirmed', label: 'Confirmed', aliases: ['confirmed'] },
  {
    key: 'isHeadOfDepartment',
    label: 'Is Head of Department',
    aliases: ['is head of department', 'head of department', 'hod'],
  },
] as const;

export type ImportFieldKey = (typeof IMPORT_FIELDS)[number]['key'];
export type ImportRow = Partial<Record<ImportFieldKey, string>>;

/** For matching headers and names: case, spacing and punctuation ignored. */
export const loose = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** For matching names (departments and so on): case and spacing ignored. */
export const norm = (value: string) =>
  value.trim().replace(/\s+/g, ' ').toLowerCase();

/** A name as it will be saved: trimmed, single spaces. */
export const tidy = (value: string) => value.trim().replace(/\s+/g, ' ');

const KEYS = new Set<string>(IMPORT_FIELDS.map((field) => field.key));
const BY_HEADER = new Map<string, ImportFieldKey>();
for (const field of IMPORT_FIELDS) {
  for (const header of [field.label, ...field.aliases]) {
    if (!BY_HEADER.has(loose(header))) BY_HEADER.set(loose(header), field.key);
  }
}

/** The field a file's header stands for, if any. */
export const fieldForHeader = (header: string): ImportFieldKey | undefined =>
  KEYS.has(header) ? (header as ImportFieldKey) : BY_HEADER.get(loose(header));

const asText = (value: unknown): string => {
  if (value === undefined || value === null) return '';
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).trim();
};

/**
 * A row keyed by field, from one keyed by the file's own headers (or already
 * by field, as the dashboard sends it). Blank cells are left out, and a Full
 * Name fills in a first or last name the row doesn't have.
 */
export function normaliseRow(raw: Record<string, unknown>): ImportRow {
  const row: ImportRow = {};
  for (const [header, value] of Object.entries(raw ?? {})) {
    const key = fieldForHeader(header);
    const text = asText(value);
    if (!key || !text || row[key]) continue;
    row[key] = text;
  }
  if (row.fullName && (!row.firstName || !row.lastName)) {
    const [first, ...rest] = tidy(row.fullName).split(' ');
    row.firstName ??= first;
    if (!row.lastName && rest.length) row.lastName = rest.join(' ');
  }
  delete row.fullName;
  return row;
}

export const isBlankRow = (raw: Record<string, unknown>) =>
  Object.values(raw ?? {}).every((value) => !asText(value));

const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (y: number, m: number, d: number) => {
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
    ? `${y}-${pad(m)}-${pad(d)}`
    : null;
};

/**
 * A date as yyyy-mm-dd. Takes Excel's day numbers, ISO dates, and dates
 * written day first (15/01/2024, 15-01-24, 15.01.2024), as people write them
 * in Nigeria and the UK; then anything else a browser would read, such as
 * "1 February 2024".
 */
export function parseDate(value: string | undefined): string | null {
  const text = (value ?? '').trim();
  if (!text) return null;

  if (/^\d+(\.\d+)?$/.test(text)) {
    const serial = Number(text);
    if (serial < 1 || serial > 2958465) return null;
    const date = new Date(Date.UTC(1899, 11, 30) + Math.floor(serial) * 864e5);
    return date.toISOString().slice(0, 10);
  }

  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) return ymd(+iso[1], +iso[2], +iso[3]);

  const dayFirst = text.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})$/);
  if (dayFirst) {
    let year = +dayFirst[3];
    if (dayFirst[3].length === 2) year += year < 50 ? 2000 : 1900;
    return ymd(year, +dayFirst[2], +dayFirst[1]);
  }

  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) return null;
  return ymd(parsed.getFullYear(), parsed.getMonth() + 1, parsed.getDate());
}

/** "₦4,500,000", "4500000.00" or "NGN 4 500 000" as a whole number. */
export function parseMoney(value: string | undefined): number | null {
  const text = (value ?? '').replace(/[^0-9.-]/g, '');
  if (!text) return null;
  const amount = Number(text);
  return Number.isFinite(amount) ? Math.round(amount) : null;
}

export function parseYesNo(value: string | undefined): boolean | null {
  const text = norm(value ?? '');
  if (['yes', 'y', 'true', '1'].includes(text)) return true;
  if (['no', 'n', 'false', '0'].includes(text)) return false;
  return null;
}

export type ImportStatus =
  | 'active'
  | 'probation'
  | 'on_leave'
  | 'onboarding'
  | 'resigned'
  | 'terminated'
  | 'inactive';

const STATUSES: Record<string, ImportStatus> = {
  active: 'active',
  confirmed: 'active',
  permanent: 'active',
  'full time': 'active',
  employed: 'active',
  probation: 'probation',
  probationary: 'probation',
  'on probation': 'probation',
  'on leave': 'on_leave',
  leave: 'on_leave',
  onboarding: 'onboarding',
  // A company's own list often keeps people who have left.
  resigned: 'resigned',
  left: 'resigned',
  exited: 'resigned',
  former: 'resigned',
  'former employee': 'resigned',
  'former staff': 'resigned',
  'ex employee': 'resigned',
  'ex staff': 'resigned',
  terminated: 'terminated',
  dismissed: 'terminated',
  sacked: 'terminated',
  inactive: 'inactive',
};

export const parseStatus = (value: string | undefined) =>
  STATUSES[loose(value ?? '')] ?? null;

/** An access role as typed, as the key of the company's role. */
const ROLES: Record<string, string> = {
  employee: 'employee',
  staff: 'employee',
  manager: 'manager',
  'line manager': 'manager',
  'hr manager': 'hr_manager',
  'hr assistant': 'hr_assistant',
  recruiter: 'recruiter',
  'payroll specialist': 'payroll_specialist',
  'benefits admin': 'benefits_admin',
  'finance manager': 'finance_manager',
  'finance officer': 'finance_officer',
  admin: 'admin',
  ceo: 'admin',
  'managing director': 'admin',
  md: 'admin',
  'super admin': 'super_admin',
};

export const parseRole = (value: string | undefined) =>
  ROLES[loose(value ?? '')] ?? null;

const distance = (a: string, b: string) => {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = prev[j];
      prev[j] = Math.min(
        prev[j] + 1,
        prev[j - 1] + 1,
        diagonal + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      diagonal = above;
    }
  }
  return prev[b.length];
};

/**
 * The existing name a new one is probably meant to be: a small typo
 * ("Opperations"), or one name inside the other ("Sales" and "Sales Team").
 */
export function closestName(
  name: string,
  existing: readonly string[],
): string | undefined {
  const typed = loose(name);
  if (!typed) return undefined;
  const words = new Set(typed.split(' '));
  let best: { name: string; score: number } | undefined;
  for (const option of existing) {
    const other = loose(option);
    if (!other || other === typed) continue;
    const otherWords = new Set(other.split(' '));
    const shorter = words.size <= otherWords.size ? words : otherWords;
    const longer = shorter === words ? otherWords : words;
    const inside =
      [...shorter].join(' ').length >= 3 &&
      [...shorter].every((word) => longer.has(word));
    const typo = distance(typed, other);
    const near =
      typo <= Math.max(1, Math.floor(Math.min(typed.length, other.length) / 5));
    if (!inside && !near) continue;
    const score = near ? typo : 10 + Math.abs(longer.size - shorter.size);
    if (!best || score < best.score) best = { name: option, score };
  }
  return best?.name;
}
