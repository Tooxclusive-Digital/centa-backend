import { announcementHtml } from '../../templates/announcement.html';
import { assessmentReminderHtml } from '../../templates/assessment-reminder.html';
import { assetRequestHtml } from '../../templates/asset-request.html';
import { birthdayHtml, birthdayTeamHtml } from '../../templates/birthday.html';
import { contactMessageHtml } from '../../templates/contact-message.html';
import { emailVerificationHtml } from '../../templates/email-verification.html';
import { employeeInvitationHtml } from '../../templates/employee-invitation.html';
import {
  goalApprovalRequestHtml,
  goalAssignmentHtml,
  goalCheckinHtml,
  goalUpdateHtml,
} from '../../templates/goal.html';
import { invitationHtml } from '../../templates/invitation.html';
import { leaveRequestHtml } from '../../templates/leave-request.html';
import { managerDigestHtml } from '../../templates/manager-digest.html';
import { newsletterHtml } from '../../templates/newsletter.html';
import { offerHtml } from '../../templates/offer.html';
import { oneOnOneHtml } from '../../templates/one-on-one.html';
import { passwordResetHtml } from '../../templates/password-reset.html';
import { signupAlertHtml } from '../../templates/signup-alert.html';
import { payrollApprovalHtml } from '../../templates/payroll-approval.html';
import {
  billingReceiptHtml,
  cardDeclinedHtml,
} from '../../templates/billing-emails.html';
import { subscriptionRenewalHtml } from '../../templates/subscription-renewal.html';
import {
  supportAccessConsentHtml,
  supportAccessDecisionHtml,
} from '../../templates/support-access.html';
import { verifyLoginHtml } from '../../templates/verify-login.html';
import {
  PLATFORM_BRAND,
  companyBrand,
  esc,
  fromHeader,
  renderEmail,
} from '../email-layout';
import { extractPlainText, htmlToText, withPlainText } from '../plain-text';

const LOGO = 'https://support.centahr.com/img/centa-logo.png';

describe('renderEmail', () => {
  const render = (overrides = {}) =>
    renderEmail({
      brand: PLATFORM_BRAND,
      title: 'Title',
      preheader: 'Preview text',
      headline: 'Headline',
      blocks: [{ type: 'button', label: 'Go', href: 'https://example.com/go' }],
      ...overrides,
    });

  it('escapes plain string fields', () => {
    const html = render({ headline: '<script>x</script>' });
    expect(html).not.toContain('<script>x</script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('skips falsy blocks', () => {
    const html = render({
      blocks: [false, null, '', 0, { type: 'note', html: 'Kept' }],
    });
    expect(extractPlainText(html).text).toContain('Kept');
  });

  it('carries the CentaHR logo and teal for CentaHR mail', () => {
    const html = render();
    expect(html).toContain(LOGO);
    expect(html).toContain('bgcolor="#00626f"');
  });

  it("uses a company's logo or name for its own mail", () => {
    const withLogo = render({
      brand: companyBrand('Acme & Co', 'https://cdn.example.com/acme.png'),
    });
    expect(withLogo).toContain('https://cdn.example.com/acme.png');
    expect(withLogo).toContain('Sent with');
    expect(withLogo).not.toContain(LOGO);

    const named = render({ brand: companyBrand('Acme & Co') });
    expect(named).toContain('Acme &amp; Co');
  });

  it("doesn't let a stored javascript: link go live", () => {
    const html = render({
      blocks: [{ type: 'button', label: 'Go', href: 'javascript:alert(1)' }],
    });
    expect(html).not.toContain('javascript:alert');
  });

  it('keeps display names from breaking out of the From header', () => {
    expect(fromHeader('Acme <HR>', 'noreply@centahr.com')).toBe(
      'Acme HR <noreply@centahr.com>',
    );
  });
});

describe('plain text', () => {
  it('round-trips the text part through the HTML', () => {
    const html = renderEmail({
      brand: PLATFORM_BRAND,
      title: 'T',
      preheader: 'P',
      headline: 'Your sign-in code',
      blocks: [{ type: 'code', value: '482913' }],
    });
    const { html: clean, text } = extractPlainText(html);
    expect(clean).not.toContain('chr-text:');
    expect(text).toContain('Your sign-in code');
    expect(text).toContain('482913');
  });

  it('withPlainText fills in text for mail built elsewhere', () => {
    const out = withPlainText({
      to: 'a@example.com',
      html: '<p>Hello <a href="https://example.com">there</a></p>',
    });
    expect(out.text).toBe('Hello there (https://example.com)');
  });

  it('withPlainText keeps a text part the caller set', () => {
    expect(withPlainText({ html: '<p>Hi</p>', text: 'Mine' }).text).toBe(
      'Mine',
    );
  });

  it('htmlToText drops the hidden preheader and decodes entities', () => {
    expect(
      htmlToText(
        '<div style="display:none">Preview</div><p>Tom &amp; Jerry&rsquo;s</p>',
      ),
    ).toBe('Tom & Jerry’s');
  });

  it('esc escapes quotes for attributes', () => {
    expect(esc(`"x" 'y'`)).toBe('&quot;x&quot; &#39;y&#39;');
  });
});

describe('every CentaHR email', () => {
  const url = 'https://app.centahr.com/somewhere';
  const emails: Record<string, string> = {
    passwordReset: passwordResetHtml({ name: 'Ada', verifyLink: url }),
    verifyLogin: verifyLoginHtml({ verificationCode: '482913' }),
    emailVerification: emailVerificationHtml({
      verificationCode: '482913',
      companyName: 'Acme',
    }),
    invitation: invitationHtml({
      name: 'Ada',
      companyName: 'Acme',
      role: 'HR manager',
      verifyLink: `${url}/invite/abc`,
    }),
    employeeInvitation: employeeInvitationHtml({
      name: 'Ada',
      companyName: 'Acme',
      verifyLink: url,
    }),
    offer: offerHtml({
      name: 'Ada',
      jobTitle: 'Driver',
      companyName: 'Acme',
      offerLink: url,
    }),
    payrollApproval: payrollApprovalHtml({
      name: 'Ada',
      month: 'November 2026',
      companyName: 'Acme',
      url,
    }),
    leaveRequest: leaveRequestHtml({
      employeeName: 'Ada <b>',
      companyName: 'Acme',
      statusTitle: 'Rejected',
      statusMessage: 'the leave request has been rejected.',
      leaveType: 'Annual',
      startDate: '1 Dec',
      endDate: '5 Dec',
      totalDays: '5',
      rejectionReason: 'Year-end close',
      actionUrl: url,
      actionText: 'View Request',
    }),
    assetRequest: assetRequestHtml({
      employeeName: 'Ada',
      companyName: 'Acme',
      statusTitle: 'Requested',
      statusMessage: 'an asset request has been submitted.',
      assetType: 'Laptop',
      purpose: 'Work',
      urgency: 'High',
      actionUrl: url,
    }),
    announcement: announcementHtml({
      firstName: 'Ada',
      title: 'Office closed Friday',
      body: 'Line one\nLine two',
      companyName: 'Acme',
      url,
    }),
    signupAlert: signupAlertHtml({
      companyName: 'Acme <b>Ltd</b>',
      domain: 'acme',
      country: 'nigeria',
      name: 'Ada Obi',
      email: 'ada@example.com',
      source: 'Google ad',
      campaign: '<i>payroll</i>',
      page: '/pricing',
      when: 'Thursday 17 December 2026 at 10:15',
      adminUrl: url,
    }),
    contactMessage: contactMessageHtml({
      name: 'Ada',
      email: 'ada@example.com',
      message: 'Hello',
      website: 'https://acme.ng',
    }),
    assessmentReminder: assessmentReminderHtml({
      firstName: 'Ada',
      companyName: 'Acme',
      overdue: false,
      reviews: [{ employeeName: 'Sani', cycleName: 'Q4', isSelf: false, url }],
    }),
    managerDigest: managerDigestHtml({
      firstName: 'Ada',
      url,
      approvals: 2,
      overdueTasks: 0,
      reviewsToStart: 1,
      checklistItems: 0,
      offThisWeek: ['Sani, Mon to Wed'],
      comingUp: [],
    }),
    newsletter: newsletterHtml({
      firstName: 'Ada',
      ctaUrl: url,
      unsubscribeUrl: `${url}/unsubscribe`,
    }),
    birthday: birthdayHtml({ firstName: 'Ada', companyName: 'Acme' }),
    birthdayTeam: birthdayTeamHtml({
      firstName: 'Sani',
      celebrantName: 'Ada',
      companyName: 'Acme',
    }),
    subscriptionRenewal: subscriptionRenewalHtml({
      isBillingEmail: true,
      contactName: 'Ada',
      companyName: 'Acme',
      planName: 'Growth',
      cycleLabel: 'Monthly',
      amount: '₦60,000',
      dueOn: '5 Dec 2026',
      daysLeft: 3,
      trial: false,
      pay: {
        by: 'our account',
        bank: {
          bankName: 'GTBank',
          accountName: 'CentaHR',
          accountNumber: '0123456789',
        },
      },
      replyTo: 'billing@centahr.com',
    }),
    billingReceipt: billingReceiptHtml({
      companyName: 'Acme',
      planName: 'Growth',
      receiptNumber: 'CHR-2026-1001',
      lines: [
        {
          label: 'Growth for a month from 14 December 2026',
          note: '40 people at ₦1,500 a month',
          amount: 60000,
        },
      ],
      amountNGN: 60000,
      paidWith: 'Visa ending 4081',
      paidOn: '14 December 2026',
      paidTo: '14 January 2027',
      billingUrl: url,
      replyTo: 'billing@centahr.com',
    }),
    cardDeclined: cardDeclinedHtml({
      contactName: 'Ada',
      companyName: 'Acme',
      planName: 'Growth',
      amountNGN: 60000,
      card: 'Visa ending 4081',
      nextTryOn: '17 January 2027',
      lastDay: '22 January 2027',
      billingUrl: url,
      replyTo: 'billing@centahr.com',
    }),
    goalCheckin: goalCheckinHtml({ firstName: 'Ada', title: 'Q4 sales', url }),
    goalAssignment: goalAssignmentHtml({
      assignedBy: 'Chidi',
      assignedTo: 'Ada',
      title: 'Q4 sales',
      dueDate: '31 Dec',
      description: 'Close ₦10m',
      progress: 'Active',
      url,
    }),
    goalUpdate: goalUpdateHtml({
      firstName: 'Ada',
      addedBy: 'Chidi',
      title: 'Q4 sales',
      url,
    }),
    goalApproval: goalApprovalRequestHtml({
      managerName: 'Chidi',
      employeeName: 'Ada',
      title: 'Q4 sales',
      dueDate: '31 Dec',
      description: '',
      url,
    }),
    oneOnOne: oneOnOneHtml({
      kind: 'completed',
      firstName: 'Ada',
      withName: 'Chidi',
      when: 'Monday 1 December, 10:00',
      sharedNotes: 'Good week',
      openItems: ['Fuel log'],
      url,
    }),
    supportConsent: supportAccessConsentHtml({
      firstName: 'Ada',
      companyName: 'Acme',
      operatorName: 'Bayo',
      reason: 'Fix payroll',
      reviewUrl: url,
    }),
    supportDecision: supportAccessDecisionHtml({
      operatorName: 'Bayo',
      companyName: 'Acme',
      reason: 'Fix payroll',
      approved: true,
    }),
  };

  it.each(Object.entries(emails))(
    '%s is on the layout, with a text part',
    (_name, html) => {
      expect(html).toContain('max-width:600px');
      const { text } = extractPlainText(html);
      expect(text && text.length).toBeGreaterThan(20);
    },
  );

  it('escapes what people typed', () => {
    expect(emails.signupAlert).toContain('Acme &lt;b&gt;Ltd');
    expect(emails.signupAlert).not.toContain('Acme <b>Ltd');
    expect(emails.signupAlert).not.toContain('<i>payroll');
    expect(emails.leaveRequest).toContain('Ada &lt;b&gt;');
    expect(emails.leaveRequest).not.toContain('Ada <b>');
  });
});
