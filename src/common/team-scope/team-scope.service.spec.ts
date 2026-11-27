import { TeamScopeService } from './team-scope.service';

/** The reporting lines without a database: who reports to whom, and status. */
function scopeWith(
  rows: {
    id: string;
    managerId: string | null;
    userId: string | null;
    employmentStatus: string;
  }[],
) {
  return Object.assign(Object.create(TeamScopeService.prototype), {
    lines: () => Promise.resolve(rows),
  }) as TeamScopeService;
}

describe('who counts as a line manager', () => {
  const scope = scopeWith([
    // Ada manages Ben, who is still here.
    { id: 'ada', managerId: null, userId: 'u-ada', employmentStatus: 'active' },
    {
      id: 'ben',
      managerId: 'ada',
      userId: 'u-ben',
      employmentStatus: 'active',
    },
    // Chi's only report has left.
    { id: 'chi', managerId: null, userId: 'u-chi', employmentStatus: 'active' },
    { id: 'dan', managerId: 'chi', userId: null, employmentStatus: 'resigned' },
    // Eve's direct report has left, but someone under them is still here.
    { id: 'eve', managerId: null, userId: 'u-eve', employmentStatus: 'active' },
    {
      id: 'fay',
      managerId: 'eve',
      userId: null,
      employmentStatus: 'terminated',
    },
    {
      id: 'gus',
      managerId: 'fay',
      userId: 'u-gus',
      employmentStatus: 'probation',
    },
  ]);

  it('is anyone with someone still employed under them', async () => {
    expect(await scope.hasCurrentReports('co', 'u-ada')).toBe(true);
  });

  it('counts people further down the line', async () => {
    expect(await scope.hasCurrentReports('co', 'u-eve')).toBe(true);
  });

  it("isn't someone whose reports have all left", async () => {
    expect(await scope.hasCurrentReports('co', 'u-chi')).toBe(false);
  });

  it("isn't someone with nobody under them", async () => {
    expect(await scope.hasCurrentReports('co', 'u-ben')).toBe(false);
  });

  it("isn't an account without an employee record", async () => {
    expect(await scope.hasCurrentReports('co', 'u-nobody')).toBe(false);
  });
});

/** Line managers for approvals, with a default manager setting. */
function scopeWithDefault(
  rows: {
    id: string;
    managerId: string | null;
    userId: string | null;
    employmentStatus: string;
  }[],
  defaultManager = '',
) {
  return Object.assign(Object.create(TeamScopeService.prototype), {
    lines: () => Promise.resolve(rows),
    companySettings: {
      getDefaultManager: () => Promise.resolve({ defaultManager }),
    },
  }) as TeamScopeService;
}

describe('whose line manager approves', () => {
  const rows = [
    { id: 'ceo', managerId: null, userId: 'u-ceo', employmentStatus: 'active' },
    {
      id: 'head',
      managerId: 'ceo',
      userId: 'u-head',
      employmentStatus: 'active',
    },
    {
      id: 'gone',
      managerId: 'head',
      userId: 'u-gone',
      employmentStatus: 'resigned',
    },
    {
      id: 'ada',
      managerId: 'gone',
      userId: 'u-ada',
      employmentStatus: 'active',
    },
    {
      id: 'solo',
      managerId: null,
      userId: 'u-solo',
      employmentStatus: 'active',
    },
    { id: 'hr', managerId: null, userId: 'u-hr', employmentStatus: 'active' },
  ];

  it('skips a manager who has left, to the next one up', async () => {
    expect(await scopeWithDefault(rows).lineManagerUserId('co', 'ada')).toBe(
      'u-head',
    );
  });

  it('uses the default manager for someone with no manager', async () => {
    expect(
      await scopeWithDefault(rows, 'hr').lineManagerUserId('co', 'solo'),
    ).toBe('u-hr');
  });

  it('has nobody when no default manager is set', async () => {
    expect(
      await scopeWithDefault(rows).lineManagerUserId('co', 'solo'),
    ).toBeNull();
  });

  it("isn't a default manager who has left", async () => {
    expect(
      await scopeWithDefault(rows, 'gone').lineManagerUserId('co', 'solo'),
    ).toBeNull();
  });
});
