/**
 * The integrations CentaHR offers, and the vocabulary shared by the backend
 * and the dashboard's Settings > Integrations page.
 */

/** Something a person or company signs in to: a stored connection. */
export const CONNECTION_PROVIDERS = [
  'google_calendar',
  'microsoft_calendar',
  'slack',
  'salescenta',
] as const;
export type ConnectionProvider = (typeof CONNECTION_PROVIDERS)[number];

/** Calendar providers a person can connect their own calendar from. */
export const CALENDAR_PROVIDERS = [
  'google_calendar',
  'microsoft_calendar',
] as const;
export type CalendarProvider = (typeof CALENDAR_PROVIDERS)[number];

export const isCalendarProvider = (value: string): value is CalendarProvider =>
  (CALENDAR_PROVIDERS as readonly string[]).includes(value);

/** Everything that shows on Settings > Integrations. */
export type IntegrationKey =
  | 'google_calendar'
  | 'microsoft_calendar'
  | 'slack'
  | 'calendar_feeds'
  | 'google_workspace'
  | 'salescenta';

/**
 * Shown as "Coming soon" and switched off, even when configured, until
 * INTEGRATIONS_COMING_SOON says otherwise: Google while its app review is
 * pending, Outlook until its Microsoft app is set up, SalesCenta until its
 * side of the Phase 2 API ships.
 */
export const COMING_SOON_BY_DEFAULT: IntegrationKey[] = [
  'google_calendar',
  'microsoft_calendar',
  'google_workspace',
  'salescenta',
];

/**
 * What INTEGRATIONS_COMING_SOON holds back: a comma list ("none" for
 * nothing), else COMING_SOON_BY_DEFAULT.
 */
export function heldBack(setting: string | null | undefined): IntegrationKey[] {
  const raw = setting?.trim();
  if (!raw) return COMING_SOON_BY_DEFAULT;
  if (raw.toLowerCase() === 'none') return [];
  return raw
    .split(',')
    .map((key) => key.trim())
    .filter(Boolean) as IntegrationKey[];
}

/** Company-level settings, one row each in company_integrations. */
export const COMPANY_INTEGRATIONS = [
  'calendar',
  'slack',
  'calendar_feeds',
  'google_workspace',
] as const;
export type CompanyIntegrationKey = (typeof COMPANY_INTEGRATIONS)[number];

/** What a connected calendar is used for. Each can be switched off. */
export const CALENDAR_FEATURES = ['oneOnOnes', 'interviews', 'leave'] as const;
export type CalendarFeature = (typeof CALENDAR_FEATURES)[number];

/** Records that put something on someone's calendar. */
export const CALENDAR_SOURCE_KINDS = [
  'one_on_one',
  'interview',
  'leave',
] as const;
export type CalendarSourceKind = (typeof CALENDAR_SOURCE_KINDS)[number];

/** Subscribe-by-link calendars. */
export const FEED_KINDS = ['whos_out', 'holidays', 'my_shifts'] as const;
export type FeedKind = (typeof FEED_KINDS)[number];

export type CalendarSettings = {
  enabled: boolean;
  providers: Record<CalendarProvider, boolean>;
  features: Record<CalendarFeature, boolean>;
};

export type SlackSettings = {
  /** Channel for announcements and the daily "who's out". */
  channelId: string | null;
  channelName: string | null;
  announcements: boolean;
  whosOutDaily: boolean;
  /** Each person's CentaHR notifications, as Slack direct messages. */
  directMessages: boolean;
};

export type FeedSettings = {
  enabled: boolean;
  kinds: Record<FeedKind, boolean>;
};

export type WorkspaceSettings = {
  /** The company's Google Workspace domain, e.g. acme.com. */
  domain: string | null;
  /** When an admin last proved the delegation works. */
  verifiedAt: string | null;
  /** Put approved leave on everyone's calendar, connected or not. */
  outOfOffice: boolean;
};

export type CompanyIntegrationSettings = {
  calendar: CalendarSettings;
  slack: SlackSettings;
  calendar_feeds: FeedSettings;
  google_workspace: WorkspaceSettings;
};

/**
 * Defaults when a company has never changed anything: personal calendars
 * work out of the box; anything that shares data beyond CentaHR (feeds,
 * Slack, Workspace-wide access) waits for an admin to turn it on.
 */
export const DEFAULT_SETTINGS: CompanyIntegrationSettings = {
  calendar: {
    enabled: true,
    providers: { google_calendar: true, microsoft_calendar: true },
    features: { oneOnOnes: true, interviews: true, leave: true },
  },
  slack: {
    channelId: null,
    channelName: null,
    announcements: true,
    whosOutDaily: true,
    directMessages: true,
  },
  calendar_feeds: {
    enabled: false,
    kinds: { whos_out: true, holidays: true, my_shifts: true },
  },
  google_workspace: { domain: null, verifiedAt: null, outOfOffice: false },
};

/** Connection health, as the UI shows it. */
export type ConnectionStatus = 'active' | 'needs_reconnect';

/** 1-on-1s and holidays are shown in Lagos time, like the rest of the app. */
export const DEFAULT_TIME_ZONE = 'Africa/Lagos';
