import { startApp, type Harness } from './harness';
import { ResendProvider } from 'src/modules/notification/resend.provider';
import { PlatformMetricsService } from 'src/modules/platform-admin/services/platform-metrics.service';

/*
 * When a company signs up, CentaHR hears about it at NOTIFY_EMAIL_TO, the
 * same address as the contact form. The alert must never cost a sign-up.
 */
describe('sign-up alert', () => {
  let h: Harness;
  const inbox = 'alerts@example.test';

  beforeAll(async () => {
    h = await startApp();
  });
  afterEach(() => {
    delete process.env.NOTIFY_EMAIL_TO;
    jest.restoreAllMocks();
  });
  afterAll(() => h?.stop());

  it('emails NOTIFY_EMAIL_TO with who signed up', async () => {
    process.env.NOTIFY_EMAIL_TO = inbox;
    const company = await h.registerCompany('super_admin');

    const [alert] = await h.emailsTo(inbox, /^New sign-up: /);
    expect(alert).toBeDefined();
    const [row] = await h.sql<{ name: string; domain: string }>(
      'select name, domain from companies where id = $1',
      [company.companyId],
    );
    expect(alert.subject).toBe(`New sign-up: ${row.name}`);
    // The harness's Email type has no replyTo; the message does.
    expect((alert as { replyTo?: string }).replyTo).toBe(company.email);
    expect(alert.html).toContain(row.name);
    expect(alert.html).toContain(company.email);
    expect(alert.html).toContain('Test Director');
  });

  it('says which ad or link brought them, and the admin counts it', async () => {
    process.env.NOTIFY_EMAIL_TO = inbox;
    const campaign = `payroll-${h.unique()}`;
    const company = await h.registerCompany('super_admin', {
      source: 'google',
      medium: 'cpc',
      campaign,
      click: 'gclid',
      via: 'www.google.com',
      page: '/pricing',
    });

    const [saved] = await h.sql(
      'select source, campaign, referrer, page from company_signup_sources where company_id = $1',
      [company.companyId],
    );
    expect(saved).toEqual({
      source: 'Google ad',
      campaign,
      referrer: 'www.google.com',
      page: '/pricing',
    });

    const alert = (await h.emailsTo(inbox, /^New sign-up: /)).find((email) =>
      email.html?.includes(company.email),
    );
    expect(alert?.html).toContain('Google ad');
    expect(alert?.html).toContain(campaign);

    const sources = await h.get(PlatformMetricsService).getSignupSources();
    expect(sources.find((row) => row.campaign === campaign)).toMatchObject({
      source: 'Google ad',
      signups: 1,
      addedStaff: 0,
      paying: 0,
    });
  });

  it('never turns a sign-up away over a strange source', async () => {
    const strange = await h.registerCompany('super_admin', {
      source: { not: 'text' },
      campaign: 'x'.repeat(5000),
      via: 42,
    });
    const [saved] = await h.sql<{ source: string; campaign: string }>(
      'select source, campaign from company_signup_sources where company_id = $1',
      [strange.companyId],
    );
    expect(saved.source).toBe('Direct');
    expect(saved.campaign).toHaveLength(100);

    // An older sign-up page says nothing, so nothing is claimed.
    const silent = await h.registerCompany('super_admin');
    expect(
      await h.sql(
        'select 1 from company_signup_sources where company_id = $1',
        [silent.companyId],
      ),
    ).toHaveLength(0);
  });

  it('still signs the company up when the source cannot be saved', async () => {
    await h.sql('alter table company_signup_sources rename to sources_away');
    try {
      const company = await h.registerCompany('super_admin', { via: 't.co' });
      expect(company.companyId).toBeTruthy();
    } finally {
      await h.sql('alter table sources_away rename to company_signup_sources');
    }
  });

  it('sends nothing when NOTIFY_EMAIL_TO is not set, and the sign-up still works', async () => {
    const before = (await h.emailsTo(inbox, /^New sign-up: /)).length;
    await h.registerCompany('super_admin');
    // The alert would go in the background, so give it time to show up.
    await new Promise((r) => setTimeout(r, 1000));
    expect((await h.emailsTo(inbox, /^New sign-up: /)).length).toBe(before);
  });

  it('still signs the company up when the alert fails to send', async () => {
    process.env.NOTIFY_EMAIL_TO = inbox;
    const emails = h.get(ResendProvider).client.emails;
    const send = emails.send.bind(emails) as (message: unknown) => unknown;
    const failed: string[] = [];
    jest.spyOn(emails, 'send').mockImplementation(((message: {
      subject?: string;
    }) => {
      if (/^New sign-up: /.test(String(message.subject))) {
        failed.push(String(message.subject));
        return Promise.reject(new Error('Resend is down'));
      }
      return send(message);
    }) as typeof emails.send);

    const company = await h.registerCompany('super_admin');
    expect(company.companyId).toBeTruthy();
    // Let the background alert run.
    for (let i = 0; i < 40 && failed.length === 0; i++) {
      await new Promise((r) => setTimeout(r, 50));
    }
    expect(failed).toHaveLength(1);
  });
});
