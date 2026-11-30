/**
 * Who should use SalesCenta, and how: learned per company from its own
 * staff, never from what a job title means in general (plan.md, Phase 2,
 * "How suggestions work"). Pure functions, so they're easy to test.
 */

export type HrPerson = {
  employeeId: string;
  email: string;
  firstName: string;
  lastName: string;
  current: boolean;
  jobRoleId: string | null;
  jobRoleTitle: string | null;
  departmentName: string | null;
  locationId: string | null;
  locationName: string | null;
  managerId: string | null;
  managerName: string | null;
};

export type ScUser = {
  userId: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  isOwner: boolean;
};

/** What's known about a colleague: they use SalesCenta (role, stores), or the owner said no. */
export type KnownOutcome = {
  employeeId: string;
  jobRoleId: string | null;
  locationId: string | null;
  managerId: string | null;
  roleName: string | null;
  storeIds: string[];
  /** Given every store (an HR manager, say), not one in particular. */
  allStores?: boolean;
};

export type Pattern = { jobRoleId: string; roleName: string | null };
export type Store = { id: string; name: string };
export type Role = { name: string; displayName: string | null };

export type Suggestion = {
  employeeId: string;
  /** Ticked in the list: strong evidence of access, with a store to give. */
  preTick: boolean;
  /** strong: learned from colleagues or the owner; hint: from words only. */
  strength: 'strong' | 'hint' | 'none';
  /** A SalesCenta role name, or null for "no access". */
  roleName: string | null;
  storeIds: string[];
  /** Every store, like most colleagues in their job: storeIds lists them all. */
  allStores: boolean;
  reason: string | null;
};

/** The four plain choices, by the standard SalesCenta role they land on. */
export const PLAIN_CHOICES = [
  { label: 'Sell', role: 'sales' },
  { label: 'Lead sales', role: 'sales_lead' },
  { label: 'Run the store', role: 'manager' },
  { label: 'Help in the shop', role: 'staff' },
] as const;

// ------------------------------------------------------------ matching

const normalise = (value: string | null | undefined) =>
  (value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

/** Same name, whatever the order, case or punctuation ("Obi, Ada" = "ada obi"). */
export function sameName(
  a: { firstName: string | null; lastName: string | null },
  b: { firstName: string | null; lastName: string | null },
) {
  const x = normalise(`${a.firstName ?? ''} ${a.lastName ?? ''}`).sort();
  const y = normalise(`${b.firstName ?? ''} ${b.lastName ?? ''}`).sort();
  return x.length > 0 && x.join(' ') === y.join(' ');
}

export type OddReason =
  | 'name_differs'
  | 'left_in_centahr'
  | 'inactive_in_salescenta';

export type Matches = {
  /** Same email and name, current in both: confirmed in one tap. */
  confident: { employeeId: string; userId: string }[];
  /** Confirmed one by one. */
  odd: { employeeId: string; userId: string; reason: OddReason }[];
  /** Current CentaHR staff not on SalesCenta: "Who else will use SalesCenta?" */
  hrOnly: string[];
};

/**
 * Owners are never synced (and, already having everything, aren't offered
 * access either); people already linked aren't shown again.
 */
export function matchPeople(
  hr: HrPerson[],
  sc: ScUser[],
  linked: { employeeIds: Set<string>; userIds: Set<string> },
): Matches {
  const owners = new Set(
    sc.filter((u) => u.isOwner).map((u) => u.email.trim().toLowerCase()),
  );
  const byEmail = new Map(
    sc
      .filter((u) => !u.isOwner && !linked.userIds.has(u.userId))
      .map((u) => [u.email.trim().toLowerCase(), u]),
  );
  const out: Matches = { confident: [], odd: [], hrOnly: [] };
  for (const person of hr) {
    if (linked.employeeIds.has(person.employeeId)) continue;
    if (owners.has(person.email.trim().toLowerCase())) continue;
    const user = byEmail.get(person.email.trim().toLowerCase());
    if (!user) {
      if (person.current) out.hrOnly.push(person.employeeId);
      continue;
    }
    const pair = { employeeId: person.employeeId, userId: user.userId };
    if (!person.current) {
      // Only worth raising if they can still get in.
      if (user.isActive) out.odd.push({ ...pair, reason: 'left_in_centahr' });
    } else if (!sameName(person, user)) {
      out.odd.push({ ...pair, reason: 'name_differs' });
    } else if (!user.isActive) {
      out.odd.push({ ...pair, reason: 'inactive_in_salescenta' });
    } else {
      out.confident.push(pair);
    }
  }
  return out;
}

// ---------------------------------------------------------- suggesting

/** Need at least this many colleagues, and this share agreeing, to pre-tick. */
const MIN_COLLEAGUES = 2;
const AGREEMENT = 2 / 3;

type Vote = { roleName: string | null; storeIds: string[] };

function majority(votes: Vote[]) {
  const counts = new Map<string, { vote: Vote; n: number }>();
  for (const vote of votes) {
    const key = vote.roleName ?? '∅';
    const entry = counts.get(key) ?? { vote, n: 0 };
    entry.n++;
    counts.set(key, entry);
  }
  const top = [...counts.values()].sort((a, b) => b.n - a.n)[0];
  if (!top) return null;
  return { roleName: top.vote.roleName, n: top.n, total: votes.length };
}

/** The store most of these colleagues work at (those with every store don't say which). */
function topStore(outcomes: { storeIds: string[]; allStores?: boolean }[]) {
  const counts = new Map<string, number>();
  for (const o of outcomes) {
    if (o.allStores) continue;
    for (const id of o.storeIds) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

const SALES_WORDS =
  /\b(sales|sell|retail|showroom|cashier|shop|store|merchandis\w*|business development)\b/i;
const LEAD_WORDS = /\b(manager|supervisor|head|lead|team lead)\b/i;
const STORE_WORDS = /\b(store|shop|branch|showroom|outlet)\b/i;

/** From words in the job title or department: a hint, never a pre-tick. */
function hintFromWords(person: HrPerson): string | null {
  const text = `${person.jobRoleTitle ?? ''} ${person.departmentName ?? ''}`;
  if (!SALES_WORDS.test(text)) return null;
  if (LEAD_WORDS.test(person.jobRoleTitle ?? '')) {
    return STORE_WORDS.test(text) ? 'manager' : 'sales_lead';
  }
  return 'sales';
}

/** The store for this person's office: where its staff work, a single store, or a name match. */
function storeFor(
  person: HrPerson,
  known: KnownOutcome[],
  stores: Store[],
): { storeIds: string[]; why: string | null } {
  const sameOffice = known.filter(
    (k) =>
      k.roleName && person.locationId && k.locationId === person.locationId,
  );
  const fromOffice = topStore(sameOffice);
  if (fromOffice && stores.some((s) => s.id === fromOffice)) {
    return { storeIds: [fromOffice], why: 'where their office works' };
  }
  if (stores.length === 1) return { storeIds: [stores[0].id], why: null };
  const office = normalise(person.locationName).filter(
    (w) => !['office', 'branch', 'hq', 'head'].includes(w),
  );
  if (office.length) {
    const byName = stores.find((s) => {
      const words = normalise(s.name);
      return office.every((w) => words.includes(w));
    });
    if (byName) return { storeIds: [byName.id], why: 'by name' };
  }
  const fromManager = topStore(
    known.filter((k) => k.roleName && k.employeeId === person.managerId),
  );
  if (fromManager && stores.some((s) => s.id === fromManager)) {
    return { storeIds: [fromManager], why: "their manager's store" };
  }
  return { storeIds: [], why: null };
}

/** Most colleagues in the same job who use SalesCenta have every store. */
function everyStoreLikeColleagues(person: HrPerson, known: KnownOutcome[]) {
  if (!person.jobRoleId) return false;
  const sameJob = known.filter(
    (k) => k.jobRoleId === person.jobRoleId && k.roleName !== null,
  );
  const withAll = sameJob.filter((k) => k.allStores).length;
  return withAll > 0 && withAll / sameJob.length >= AGREEMENT;
}

const titleOf = (person: HrPerson) =>
  person.jobRoleTitle?.trim() || 'their job';

/**
 * A suggestion for one person, from (strongest first): the owner's
 * correction for their job role, colleagues in the same job role, colleagues
 * under the same manager, then words in their title (a hint only).
 */
export function suggestFor(
  person: HrPerson,
  ctx: {
    known: KnownOutcome[];
    patterns: Pattern[];
    stores: Store[];
    roles: Role[];
  },
): Suggestion {
  const roleExists = (name: string | null) =>
    name === null || ctx.roles.some((r) => r.name === name);
  const others = ctx.known.filter((k) => k.employeeId !== person.employeeId);
  const none: Suggestion = {
    employeeId: person.employeeId,
    preTick: false,
    strength: 'none',
    roleName: null,
    storeIds: [],
    allStores: false,
    reason: null,
  };

  const finish = (
    roleName: string | null,
    reason: string,
    strong: boolean,
  ): Suggestion => {
    if (roleName === null) {
      return { ...none, strength: strong ? 'strong' : 'hint', reason };
    }
    const allStores =
      ctx.stores.length > 1 && everyStoreLikeColleagues(person, others);
    const store = allStores
      ? { storeIds: ctx.stores.map((s) => s.id) }
      : storeFor(person, others, ctx.stores);
    return {
      employeeId: person.employeeId,
      preTick: strong && (store.storeIds.length > 0 || ctx.stores.length === 0),
      strength: strong ? 'strong' : 'hint',
      roleName,
      storeIds: store.storeIds,
      allStores,
      reason,
    };
  };

  // 1. The owner set it for this job role.
  const pattern = ctx.patterns.find((p) => p.jobRoleId === person.jobRoleId);
  if (pattern && roleExists(pattern.roleName)) {
    return finish(
      pattern.roleName,
      pattern.roleName
        ? `You chose this for everyone in ${titleOf(person)}`
        : `You chose no access for ${titleOf(person)}`,
      true,
    );
  }

  // 2. Colleagues in the same job role.
  if (person.jobRoleId) {
    const sameJob = others.filter((k) => k.jobRoleId === person.jobRoleId);
    const top = majority(sameJob);
    if (
      top &&
      top.total >= MIN_COLLEAGUES &&
      top.n / top.total >= AGREEMENT &&
      roleExists(top.roleName)
    ) {
      return finish(
        top.roleName,
        top.roleName
          ? `Like ${top.n} others in ${titleOf(person)}`
          : `${top.n} others in ${titleOf(person)} don't use SalesCenta`,
        true,
      );
    }
  }

  // 3. Colleagues under the same manager.
  if (person.managerId) {
    const team = others.filter(
      (k) => k.managerId === person.managerId && k.roleName !== null,
    );
    const top = majority(team);
    if (
      top &&
      top.total >= MIN_COLLEAGUES &&
      top.n / top.total >= AGREEMENT &&
      roleExists(top.roleName)
    ) {
      return finish(
        top.roleName,
        `Like their teammates under ${person.managerName ?? 'the same manager'}`,
        true,
      );
    }
  }

  // 4. Words in the title or department: shown, never ticked.
  const hinted = hintFromWords(person);
  if (hinted && roleExists(hinted)) {
    return finish(
      hinted,
      `Their job sounds like ${hinted === 'sales' ? 'selling' : 'running sales'}`,
      false,
    );
  }

  return none;
}
