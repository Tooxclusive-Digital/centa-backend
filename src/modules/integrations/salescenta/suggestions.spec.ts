import {
  matchPeople,
  sameName,
  suggestFor,
  type HrPerson,
  type KnownOutcome,
} from './suggestions';

const person = (over: Partial<HrPerson> = {}): HrPerson => ({
  employeeId: 'e-new',
  email: 'new@lsa.com',
  firstName: 'New',
  lastName: 'Person',
  current: true,
  jobRoleId: 'job-attendant',
  jobRoleTitle: 'Showroom Attendant',
  departmentName: 'Retail',
  locationId: 'office-lekki',
  locationName: 'Lekki Office',
  managerId: 'e-manager',
  managerName: 'Tunde Bello',
  ...over,
});

const known = (over: Partial<KnownOutcome>): KnownOutcome => ({
  employeeId: Math.random().toString(36),
  jobRoleId: 'job-attendant',
  locationId: 'office-lekki',
  managerId: 'e-manager',
  roleName: 'sales',
  storeIds: ['store-lekki'],
  ...over,
});

const stores = [
  { id: 'store-lekki', name: 'Lekki Store' },
  { id: 'store-ikeja', name: 'Ikeja Store' },
];
const roles = [
  { name: 'sales', displayName: 'Sales' },
  { name: 'sales_lead', displayName: 'Sales lead' },
  { name: 'manager', displayName: 'Manager' },
  { name: 'staff', displayName: 'Staff' },
  { name: 'cashier_plus', displayName: 'Cashier+' },
];

describe('sameName', () => {
  it('ignores case, order, accents and punctuation', () => {
    expect(
      sameName(
        { firstName: 'Adé', lastName: 'Obi' },
        { firstName: 'obi,', lastName: 'ADE' },
      ),
    ).toBe(true);
    expect(
      sameName(
        { firstName: 'Ada', lastName: 'Obi' },
        { firstName: 'Ada', lastName: 'Okafor' },
      ),
    ).toBe(false);
    expect(
      sameName(
        { firstName: '', lastName: '' },
        { firstName: '', lastName: '' },
      ),
    ).toBe(false);
  });
});

describe('matchPeople', () => {
  const hr = [
    person({
      employeeId: 'e1',
      email: 'ada@lsa.com',
      firstName: 'Ada',
      lastName: 'Obi',
    }),
    person({
      employeeId: 'e2',
      email: 'BOLA@lsa.com',
      firstName: 'Bola',
      lastName: 'Ade',
    }),
    person({
      employeeId: 'e3',
      email: 'chi@lsa.com',
      firstName: 'Chi',
      lastName: 'Eze',
    }),
    person({
      employeeId: 'e4',
      email: 'dan@lsa.com',
      firstName: 'Dan',
      lastName: 'Ola',
      current: false,
    }),
    person({
      employeeId: 'e5',
      email: 'eve@lsa.com',
      firstName: 'Eve',
      lastName: 'Uba',
    }),
    person({
      employeeId: 'e6',
      email: 'owner@lsa.com',
      firstName: 'Owner',
      lastName: 'One',
    }),
    person({
      employeeId: 'e7',
      email: 'fem@lsa.com',
      firstName: 'Fem',
      lastName: 'Ibe',
    }),
  ];
  const sc = [
    {
      userId: 'u1',
      email: 'ada@lsa.com',
      firstName: 'Ada',
      lastName: 'Obi',
      isActive: true,
      isOwner: false,
    },
    {
      userId: 'u2',
      email: 'bola@lsa.com',
      firstName: 'Bolanle',
      lastName: 'Ade',
      isActive: true,
      isOwner: false,
    },
    {
      userId: 'u4',
      email: 'dan@lsa.com',
      firstName: 'Dan',
      lastName: 'Ola',
      isActive: true,
      isOwner: false,
    },
    {
      userId: 'u5',
      email: 'eve@lsa.com',
      firstName: 'Eve',
      lastName: 'Uba',
      isActive: false,
      isOwner: false,
    },
    {
      userId: 'u6',
      email: 'owner@lsa.com',
      firstName: 'Owner',
      lastName: 'One',
      isActive: true,
      isOwner: true,
    },
    {
      userId: 'u7',
      email: 'fem@lsa.com',
      firstName: 'Fem',
      lastName: 'Ibe',
      isActive: true,
      isOwner: false,
    },
  ];

  it('sorts people into one-tap, one-by-one and not on SalesCenta', () => {
    const result = matchPeople(hr, sc, {
      employeeIds: new Set(['e7']),
      userIds: new Set(['u7']),
    });
    expect(result.confident).toEqual([{ employeeId: 'e1', userId: 'u1' }]);
    expect(result.odd).toEqual([
      { employeeId: 'e2', userId: 'u2', reason: 'name_differs' },
      { employeeId: 'e4', userId: 'u4', reason: 'left_in_centahr' },
      { employeeId: 'e5', userId: 'u5', reason: 'inactive_in_salescenta' },
    ]);
    // The owner is never synced, nor offered access they already have.
    expect(result.hrOnly).toEqual(['e3']);
  });
});

describe('suggestFor', () => {
  const ctx = (
    knownList: KnownOutcome[],
    patterns = [] as { jobRoleId: string; roleName: string | null }[],
  ) => ({
    known: knownList,
    patterns,
    stores,
    roles,
  });

  it('pre-ticks from colleagues in the same job role, at their store', () => {
    const s = suggestFor(
      person(),
      ctx([known({}), known({}), known({ roleName: 'staff' })]),
    );
    expect(s).toMatchObject({
      preTick: true,
      strength: 'strong',
      roleName: 'sales',
      storeIds: ['store-lekki'],
      reason: 'Like 2 others in Showroom Attendant',
    });
  });

  it('needs two colleagues who mostly agree', () => {
    expect(suggestFor(person(), ctx([known({})])).preTick).toBe(false);
    const split = suggestFor(
      person({ departmentName: 'Admin', jobRoleTitle: 'Attendant' }),
      ctx([
        known({}),
        known({ roleName: 'staff' }),
        known({ roleName: 'manager' }),
      ]),
    );
    expect(split.preTick).toBe(false);
  });

  it('learns "no access" from what the owner chose', () => {
    const s = suggestFor(
      person({
        jobRoleId: 'job-driver',
        jobRoleTitle: 'Driver',
        departmentName: 'Logistics',
      }),
      ctx([
        known({ jobRoleId: 'job-driver', roleName: null, storeIds: [] }),
        known({ jobRoleId: 'job-driver', roleName: null, storeIds: [] }),
      ]),
    );
    expect(s).toMatchObject({
      preTick: false,
      strength: 'strong',
      roleName: null,
    });
    expect(s.reason).toBe("2 others in Driver don't use SalesCenta");
  });

  it("puts the owner's correction first", () => {
    const s = suggestFor(
      person(),
      ctx(
        [known({}), known({})],
        [{ jobRoleId: 'job-attendant', roleName: 'cashier_plus' }],
      ),
    );
    expect(s).toMatchObject({ roleName: 'cashier_plus', preTick: true });
  });

  it('falls back to teammates under the same manager', () => {
    const s = suggestFor(
      person({
        jobRoleId: 'job-new-title',
        jobRoleTitle: 'Floor Associate',
        departmentName: null,
      }),
      ctx([known({ jobRoleId: 'x' }), known({ jobRoleId: 'y' })]),
    );
    expect(s).toMatchObject({ preTick: true, roleName: 'sales' });
    expect(s.reason).toBe('Like their teammates under Tunde Bello');
  });

  it('only hints from words in the title, never ticks', () => {
    const s = suggestFor(
      person({
        jobRoleId: 'job-x',
        managerId: null,
        jobRoleTitle: 'Sales Executive',
      }),
      ctx([]),
    );
    expect(s).toMatchObject({
      preTick: false,
      strength: 'hint',
      roleName: 'sales',
    });
    const lead = suggestFor(
      person({
        jobRoleId: 'job-y',
        managerId: null,
        jobRoleTitle: 'Store Manager',
      }),
      ctx([]),
    );
    expect(lead.roleName).toBe('manager');
  });

  it('suggests nothing for a job with no clues', () => {
    const s = suggestFor(
      person({
        jobRoleId: 'job-z',
        managerId: null,
        jobRoleTitle: 'Driver',
        departmentName: 'Logistics',
      }),
      ctx([]),
    );
    expect(s).toMatchObject({
      strength: 'none',
      roleName: null,
      preTick: false,
    });
  });

  it("finds the store by office name when colleagues can't tell", () => {
    const s = suggestFor(
      person({ locationId: 'office-ikeja', locationName: 'Ikeja Office' }),
      ctx([
        known({ locationId: 'elsewhere' }),
        known({ locationId: 'elsewhere' }),
      ]),
    );
    expect(s.storeIds).toEqual(['store-ikeja']);
  });

  it('ignores a learned role the company has since removed', () => {
    const s = suggestFor(
      person({ departmentName: 'Admin', jobRoleTitle: 'Attendant' }),
      ctx([known({ roleName: 'gone' }), known({ roleName: 'gone' })]),
    );
    expect(s.strength).not.toBe('strong');
  });

  it('suggests every store when colleagues in the same job have every store', () => {
    const hr = person({
      jobRoleId: 'job-hr',
      jobRoleTitle: 'HR Manager',
      departmentName: 'People',
    });
    const all = { jobRoleId: 'job-hr', roleName: 'manager', allStores: true };
    const s = suggestFor(
      hr,
      ctx([
        known({ ...all, storeIds: ['store-lekki', 'store-ikeja'] }),
        known({ ...all, storeIds: ['store-lekki', 'store-ikeja'] }),
      ]),
    );
    expect(s).toMatchObject({
      preTick: true,
      roleName: 'manager',
      allStores: true,
      storeIds: ['store-lekki', 'store-ikeja'],
    });
  });

  it("doesn't take a store from colleagues who have every store", () => {
    // Everyone else at their office (in another job) has every store, which
    // says nothing about theirs: counted, it would pick the first store.
    const everyStore = {
      jobRoleId: 'job-hr',
      locationId: 'office-ikeja',
      storeIds: ['store-lekki', 'store-ikeja'],
      allStores: true,
    };
    const s = suggestFor(
      person({ locationId: 'office-ikeja', locationName: 'Ikeja Office' }),
      ctx([known(everyStore), known(everyStore)]),
    );
    // Found by the office's name instead.
    expect(s).toMatchObject({ allStores: false, storeIds: ['store-ikeja'] });
  });
});
