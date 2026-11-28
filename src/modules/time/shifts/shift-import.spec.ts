import { isYes, parseWorkingDays } from './shift-import';

describe('reading a shift row', () => {
  it.each([
    ['true', true],
    ['TRUE', true],
    ['yes', true],
    ['Y', true],
    ['1', true],
    ['false', false],
    ['no', false],
    ['', false],
    [undefined, false],
  ])('treats %p as %p', (value, expected) => {
    expect(isYes(value)).toBe(expected);
  });

  it.each([
    ['Monday, Tuesday, Wednesday', ['monday', 'tuesday', 'wednesday']],
    ['mon; TUE / wed', ['monday', 'tuesday', 'wednesday']],
    ['["monday","friday"]', ['monday', 'friday']],
    ['Monday, monday', ['monday']],
  ])('reads working days %p', (value, expected) => {
    expect(parseWorkingDays(value)).toEqual(expected);
  });

  it('refuses days it can’t recognise', () => {
    expect(parseWorkingDays('Monday, Funday')).toBeNull();
    expect(parseWorkingDays('')).toBeNull();
    expect(parseWorkingDays('[not json')).toBeNull();
  });
});
