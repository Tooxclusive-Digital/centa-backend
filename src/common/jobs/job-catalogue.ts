/**
 * Every scheduled job, as Centa Control names it. A new @Cron needs an entry
 * here and @TrackJob on its method (job-catalogue.spec.ts checks).
 */
export type JobInfo = {
  label: string;
  /** What stops happening when it doesn't run. */
  does: string;
  every: string;
  /** Minutes since its last run before it counts as late: its usual gap,
   * and room for a deploy to have landed on it. */
  lateAfter: number;
};

const HOUR = 60;
const DAY = 24 * HOUR;

const FIVE_MINUTES = { every: 'Every 5 minutes', lateAfter: 30 };
const TEN_MINUTES = { every: 'Every 10 minutes', lateAfter: 45 };
const HALF_HOURLY = { every: 'Every 30 minutes', lateAfter: 2 * HOUR };
const HOURLY = { every: 'Every hour', lateAfter: 3 * HOUR };
const SIX_HOURLY = { every: 'Every 6 hours', lateAfter: 13 * HOUR };
const DAILY = { every: 'Every day', lateAfter: 26 * HOUR };
// Friday's run to Monday's is three days.
const WEEKDAYS = { every: 'Weekdays', lateAfter: 3 * DAY + 2 * HOUR };
const WEEKENDS = { every: 'Weekends', lateAfter: 8 * DAY };
const WEEKLY = { every: 'Every week', lateAfter: 8 * DAY };
const MONTHLY = { every: 'Every month', lateAfter: 32 * DAY };

const catalogue = {
  // Plans
  billing: {
    label: 'Plan renewals',
    does: 'Charges saved cards, ends plans that ran out and sends renewal notices.',
    ...DAILY,
  },
  'billing-payments': {
    label: 'Plan payments',
    does: 'Finds plan payments whose confirmation never arrived.',
    ...HOURLY,
  },
  // Pay
  'pay-schedules': {
    label: 'Pay dates',
    does: 'Adds pay dates to schedules that are running out of them.',
    ...DAILY,
  },
  // Leave
  'leave-accruals': {
    label: 'Leave earned',
    does: 'Adds the leave people earn each month to their balance.',
    ...MONTHLY,
  },
  'leave-balances': {
    label: 'Leave balances set up',
    does: "Gives new staff their leave, and everyone the new year's.",
    ...DAILY,
  },
  'leave-auto-approve': {
    label: 'Leave approved automatically',
    does: 'Approves leave nobody answered, where a company has asked for that.',
    ...DAILY,
  },
  // People
  leavers: {
    label: 'Leavers',
    does: 'Marks people as left, and ends their sign-in, after their last day.',
    ...DAILY,
  },
  'probation-reminders': {
    label: 'Probation reminders',
    does: "Tells managers when someone's probation is about to end.",
    ...DAILY,
  },
  'approval-reminders': {
    label: 'Approval reminders',
    does: 'Reminds people of requests waiting for their answer.',
    ...DAILY,
  },
  celebrations: {
    label: 'Birthdays and anniversaries',
    does: "Posts the day's birthdays and work anniversaries.",
    ...DAILY,
  },
  // Performance
  'review-cycles': {
    label: 'Review cycles',
    does: 'Starts review cycles on their start date, and makes the next one.',
    ...DAILY,
  },
  'goal-rollover': {
    label: 'Repeating goals',
    does: 'Carries repeating goals into the new review cycle.',
    ...DAILY,
  },
  reviews: {
    label: 'Reviews created',
    does: 'Creates the reviews managers are due to write.',
    ...DAILY,
  },
  'performance-reminders': {
    label: 'Goal and review reminders',
    does: 'Emails people about goals and reviews that are due or overdue.',
    ...DAILY,
  },
  'goal-checkins': {
    label: 'Goal check-ins',
    does: 'Asks people how their goals are going.',
    ...WEEKLY,
  },
  'manager-digest': {
    label: "Managers' week ahead",
    does: 'Emails managers their week ahead on Mondays.',
    ...WEEKLY,
  },
  'one-on-ones-tomorrow': {
    label: "Tomorrow's 1-on-1s",
    does: 'Reminds both people the day before a 1-on-1.',
    ...DAILY,
  },
  'one-on-ones-soon': {
    label: '1-on-1s starting soon',
    does: 'Reminds both people 30 minutes before a 1-on-1.',
    ...FIVE_MINUTES,
  },
  // Learning
  'learning-reminders': {
    label: 'Course reminders',
    does: 'Gives people the courses set for them, and reminds them to finish.',
    ...DAILY,
  },
  // Connections
  'salescenta-changes': {
    label: 'Changes sent to SalesCenta',
    does: "Sends changes to SalesCenta that didn't go the first time.",
    ...TEN_MINUTES,
  },
  'salescenta-access': {
    label: 'SalesCenta access',
    does: 'Switches off SalesCenta for anyone who has left.',
    ...DAILY,
  },
  'calendar-changes': {
    label: 'Calendar changes',
    does: "Brings in changes made in people's Google and Outlook calendars.",
    ...HALF_HOURLY,
  },
  'calendar-watches': {
    label: 'Calendar connections renewed',
    does: 'Keeps Google and Outlook telling us about calendar changes.',
    ...HOURLY,
  },
  'slack-whos-out': {
    label: "Who's out on Slack",
    does: "Posts who's out today in each company's Slack channel.",
    ...WEEKDAYS,
  },
  // Housekeeping
  'health-checks': {
    label: 'Health checks',
    does: 'Looks through the data for things that should never be there.',
    ...SIX_HOURLY,
  },
  'export-files': {
    label: 'Old export files',
    does: 'Deletes export files left on the server.',
    ...WEEKENDS,
  },
  'temp-files': {
    label: 'Temporary files',
    does: 'Deletes temporary files left on the server.',
    ...WEEKENDS,
  },
} satisfies Record<string, JobInfo>;

export type JobKey = keyof typeof catalogue;
export const JOBS: Record<JobKey, JobInfo> = catalogue;
