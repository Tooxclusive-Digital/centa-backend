/**
 * What anyone with people under them gets on top of their role, so a line
 * manager can manage their team whatever role they hold. Each of these only
 * shows the people under them: the reporting-line filter (TeamScopeService)
 * applies to every endpoint they open.
 */
export const LineManagerPermissions = [
  // The team's timesheet, leave and rota
  'attendance.read',
  'leave.reports',
  'employee_shifts.read',
  'shifts.read',
  // The team's reviews
  'performance.cycles.read',
  'performance.reviews.read_team',
] as const;

/** A role's permissions, plus the line manager's when they have reports. */
export function withLineManagerPermissions(
  keys: readonly string[],
  hasReports: boolean,
): string[] {
  return hasReports
    ? [...new Set([...keys, ...LineManagerPermissions])]
    : [...keys];
}
