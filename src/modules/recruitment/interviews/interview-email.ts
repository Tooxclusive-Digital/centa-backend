import { formatInTimeZone } from 'date-fns-tz';

const STAGES: Record<string, string> = {
  phone_screen: 'phone screen',
  tech: 'technical',
  onsite: 'onsite',
  final: 'final',
};

const MODES: Record<string, string> = {
  virtual: 'Video call',
  onsite: 'In person',
  phone: 'Phone call',
};

export type InterviewEmail = {
  candidateName: string;
  companyName: string;
  jobTitle: string;
  recruiterName: string;
  stage: string;
  mode: string | null;
  scheduledFor: Date;
  timeZone: string;
  meetingLink: string | null;
  /** The office's address, for an interview in person. */
  address: string | null;
};

/** What each {{word}} in an email template stands for. */
export function interviewEmailValues(p: InterviewEmail) {
  const inPerson = p.mode === 'onsite';
  const mode = p.mode ? (MODES[p.mode] ?? p.mode) : '';
  const place = p.timeZone.split('/').pop()?.replace(/_/g, ' ');
  return {
    candidateName: p.candidateName,
    companyName: p.companyName,
    jobTitle: p.jobTitle,
    recruiterName: p.recruiterName,
    stage: STAGES[p.stage] ?? p.stage,
    interviewDate: formatInTimeZone(
      p.scheduledFor,
      p.timeZone,
      'EEEE, d MMMM yyyy',
    ),
    interviewTime: `${formatInTimeZone(p.scheduledFor, p.timeZone, 'h:mm a')} (${place} time)`,
    interviewMode: inPerson && p.address ? `${mode}, ${p.address}` : mode,
    meetingLink: inPerson ? '' : (p.meetingLink ?? ''),
    onsiteLocation: inPerson ? (p.address ?? '') : '',
  } as Record<string, string>;
}

/**
 * A template's words without its formatting: the ones written in CentaHR are
 * HTML, and messages to candidates are plain, like a personal email.
 */
export function templateText(body: string) {
  if (!/<[a-z][^>]*>/i.test(body)) return body;
  return body
    .replace(/\s*\n\s*/g, ' ')
    .replace(/<li[^>]*>\s*(?:<p[^>]*>)?/gi, '- ')
    .replace(/(?:<\/p>)?\s*<\/li>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|h[1-6]|ul|ol|blockquote)>/gi, '\n\n')
    .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, (_, href, label) =>
      label === href ? href : `${label} (${href})`,
    )
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/ *\n */g, '\n')
    .trim();
}

/**
 * A template with its {{words}} filled in. A line about something this
 * interview doesn't have, such as the link for one in person, is left out.
 */
export function fillTemplate(text: string, values: Record<string, string>) {
  return text
    .split(/\r?\n/)
    .filter((line) =>
      [...line.matchAll(/{{\s*(\w+)\s*}}/g)].every(
        ([, word]) => values[word] !== '',
      ),
    )
    .join('\n')
    .replace(/{{\s*(\w+)\s*}}/g, (_, word: string) => values[word] ?? '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
