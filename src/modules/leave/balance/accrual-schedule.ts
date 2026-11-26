/**
 * Which accrual frequencies earn leave in a month (0 = January): monthly every
 * month, quarterly in January, April, July and October, annually in January.
 */
export function accrualFrequenciesDue(monthIndex: number): string[] {
  const due = ['monthly'];
  if (monthIndex % 3 === 0) due.push('quarterly');
  if (monthIndex === 0) due.push('annually');
  return due;
}
