/**
 * Whether someone's first day is after the month being paid, so a run leaves
 * them out. Someone who starts during the month is in it (prorated, where the
 * company prorates). `payDate` is any date in the month, as yyyy-mm-dd.
 */
export function startsAfterPayMonth(startDate: string, payDate: string) {
  // Start dates are kept as text. One that isn't a date we can read never
  // stops someone being paid.
  if (!/^\d{4}-\d{2}/.test(startDate)) return false;
  return startDate.slice(0, 7) > payDate.slice(0, 7);
}

/**
 * The moment the month being paid ends, which is the start of the next one.
 * Anything before it, including on the last day, belongs to the month.
 */
export function endOfPayMonth(payDate: string) {
  const [year, month] = payDate.split('-').map(Number);
  return new Date(Date.UTC(year, month, 1)).toISOString();
}
