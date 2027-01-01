import { AnnouncementNotificationService } from '../announcement-notification.service';

describe('sendAssessmentReminder', () => {
  const send = jest.fn();
  const service = new AnnouncementNotificationService(
    { get: () => 'https://app.test' } as any,
    { client: { emails: { send } } } as any,
  );
  const mail = async (payload: any) => {
    // As the planner queues it: saved as JSON, then read back.
    await service.sendAssessmentReminder(JSON.parse(JSON.stringify(payload)));
    const sent = send.mock.calls[0][0];
    expect(sent.subject + sent.html).not.toMatch(
      /undefined|null|Invalid Date|NaN/,
    );
    return sent as { subject: string; html: string };
  };
  const overdue = (assessments: any[]) => ({
    toEmail: 'ada@example.com',
    firstName: 'Ada',
    companyName: '',
    assessments,
    meta: { digest: true, bucket: 'overdue' },
  });
  const self = {
    assessmentId: 'a1',
    employeeName: 'Ada Obi',
    reviewerName: null,
    cycleName: 'Q4 2026',
    dueDate: '2026-12-31',
    type: 'self',
  };
  const team = {
    ...self,
    assessmentId: 'a2',
    employeeName: 'Sani Bello',
    type: 'manager',
  };

  beforeEach(() => send.mockReset().mockResolvedValue({ error: null }));

  it('names the cycle of an overdue self-review and links to it', async () => {
    const { subject, html } = await mail(overdue([self]));
    expect(subject).toBe('Reminder: Q4 2026 review overdue');
    expect(html).toContain('Your self-review');
    expect(html).toContain('31 December 2026');
    expect(html).toContain('https://app.test/ess/performance/reviews/a1"');
  });

  it('lists every overdue review, each with its own cycle and page', async () => {
    const { subject, html } = await mail(
      overdue([self, { ...team, cycleName: 'Probation' }]),
    );
    expect(subject).toBe('Reminder: 2 performance reviews overdue');
    expect(html).toContain('Sani Bello');
    expect(html).toContain('Probation');
    expect(html).toContain('https://app.test/ess/performance/reviews/a1"');
    expect(html).toContain('https://app.test/ess/performance/reviews/team/a2"');
  });

  it('uses the shared cycle and due date before the deadline', async () => {
    const { cycleName, dueDate, ...rest } = team;
    const { subject, html } = await mail({
      ...overdue([rest]),
      cycleName,
      dueDate,
      meta: { digest: true, bucket: 'today' },
    });
    expect(subject).toBe('Reminder: Q4 2026 review');
    expect(html).toContain('Sani Bello');
    expect(html).toContain('31 December 2026');
  });

  it('does not say review twice', async () => {
    const { subject } = await mail(
      overdue([{ ...self, cycleName: 'Annual Review' }]),
    );
    expect(subject).toBe('Reminder: Annual Review overdue');
  });
});
