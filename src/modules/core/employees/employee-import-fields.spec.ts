import {
  closestName,
  fieldForHeader,
  isBlankRow,
  normaliseRow,
  parseDate,
  parseMoney,
  parseRole,
  parseStatus,
} from './employee-import-fields';
import { formatEmployeeNumber } from './employee-numbers';

describe('employee upload columns', () => {
  it.each([
    ['First Name', 'firstName'],
    ['SURNAME', 'lastName'],
    ['E-mail', 'email'],
    ['Date of Joining', 'startDate'],
    ['Effective Date', 'startDate'],
    ['Staff ID', 'employeeNumber'],
    ['Dept.', 'department'],
    ['Job Title', 'jobRole'],
    ['Branch', 'location'],
    ['Annual Gross Salary', 'grossSalary'],
    // Sent by the dashboard, once the columns are matched.
    ['startDate', 'startDate'],
  ])('reads “%s” as %s', (header, field) => {
    expect(fieldForHeader(header)).toBe(field);
  });

  it('leaves columns it doesn’t know, including a monthly salary, alone', () => {
    expect(fieldForHeader('Favourite colour')).toBeUndefined();
    expect(fieldForHeader('Monthly Salary')).toBeUndefined();
  });

  it('splits a full name, keeping names given on their own', () => {
    expect(normaliseRow({ Name: ' Ada  Obi Nwosu ', Email: 'a@b.co' })).toEqual(
      { firstName: 'Ada', lastName: 'Obi Nwosu', email: 'a@b.co' },
    );
    expect(normaliseRow({ Name: 'Ada Obi', Surname: 'Bello' })).toEqual({
      firstName: 'Ada',
      lastName: 'Bello',
    });
  });

  it('drops blank cells and sees blank rows', () => {
    expect(normaliseRow({ Department: '  ', 'Job Title': 'Cook' })).toEqual({
      jobRole: 'Cook',
    });
    expect(isBlankRow({ a: ' ', b: null, c: undefined })).toBe(true);
    expect(isBlankRow({ a: 0 })).toBe(false);
  });
});

describe('employee upload values', () => {
  it.each([
    ['2026-01-15', '2026-01-15'],
    ['15/01/2026', '2026-01-15'],
    ['5-1-26', '2026-01-05'],
    ['15.01.2026', '2026-01-15'],
    ['1 February 2024', '2024-02-01'],
    // Excel's number for 15 January 2026.
    ['46037', '2026-01-15'],
  ])('reads the date %s', (typed, date) => {
    expect(parseDate(typed)).toBe(date);
  });

  it.each(['31/02/2026', '01/15/2026', 'soon', ''])(
    'doesn’t guess at “%s”',
    (typed) => {
      expect(parseDate(typed)).toBeNull();
    },
  );

  it('reads money, statuses and roles as people write them', () => {
    expect(parseMoney('₦4,500,000.00')).toBe(4_500_000);
    expect(parseMoney('tbc')).toBeNull();
    expect(parseStatus('On Probation')).toBe('probation');
    expect(parseStatus('Ex-staff')).toBe('resigned');
    expect(parseStatus('Dismissed')).toBe('terminated');
    expect(parseStatus('contract')).toBeNull();
    expect(parseRole('Line manager')).toBe('manager');
  });

  it('suggests the name a near miss was meant to be', () => {
    const existing = ['Operations', 'Sales', 'Finance'];
    expect(closestName('Opperations', existing)).toBe('Operations');
    expect(closestName('Sales Team', existing)).toBe('Sales');
    expect(closestName('Kitchen', existing)).toBeUndefined();
  });

  it('numbers people HR01, HR02 … HR100', () => {
    expect([1, 12, 100].map(formatEmployeeNumber)).toEqual([
      'HR01',
      'HR12',
      'HR100',
    ]);
  });
});
