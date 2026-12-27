import { readSignupSource } from './signup-source';

const name = (arrival: Record<string, unknown>) =>
  readSignupSource(arrival)?.source;

describe('which ad or link brought a company', () => {
  it.each([
    ['Google ad', { click: 'gclid', via: 'google.com' }],
    ['Google ad', { source: 'google', medium: 'cpc' }],
    ['Google', { via: 'www.google.com.ng' }],
    ['LinkedIn ad', { click: 'li_fat_id' }],
    ['LinkedIn ad', { source: 'linkedin', medium: 'paid_social' }],
    ['LinkedIn', { via: 'www.linkedin.com' }],
    ['X (Twitter) ad', { source: 'twitter', medium: 'paid' }],
    ['X (Twitter)', { via: 't.co' }],
    ['Instagram ad', { source: 'ig', medium: 'paid', via: 'instagram.com' }],
    ['WhatsApp', { source: 'whatsapp' }],
    ['ChatGPT', { source: 'chatgpt.com' }],
    ['Gemini', { via: 'gemini.google.com' }],
    ['Email', { source: 'google', medium: 'email' }],
    ['Email', { via: 'mail.google.com' }],
    ['App store', { via: 'play.google.com' }],
    ['CentaHR website', { via: 'centahr.com' }],
    ['support.centahr.com', { via: 'support.centahr.com' }],
    ['lagos-hr-fair', { source: 'lagos-hr-fair', via: 'l.wl.co' }],
    ['techcabal.com', { via: 'www.techcabal.com' }],
    ['Facebook or Instagram', { click: 'fbclid' }],
    ['Direct', { via: 'accounts.google.com' }],
    ['Direct', { page: '/' }],
    ['Direct', { click: 'constructor' }],
  ])('%s: %j', (expected, arrival) => {
    expect(name(arrival)).toBe(expected);
  });

  it('keeps what the link said, as short plain text', () => {
    expect(
      readSignupSource({
        source: ' google ',
        medium: 'cpc',
        campaign: 'pay\nroll',
        term: 'x'.repeat(300),
        via: 42,
        page: '/pricing',
        extra: 'ignored',
      }),
    ).toEqual({
      source: 'Google ad',
      utmSource: 'google',
      medium: 'cpc',
      campaign: 'pay roll',
      content: null,
      term: 'x'.repeat(100),
      referrer: null,
      page: '/pricing',
    });
  });

  it('does not use a payload as a name', () => {
    expect(name({ source: '<script>alert(1)</script>' })).toBe('Direct');
  });

  it.each([undefined, null, '', 'google', 7])(
    'says nothing when the page said nothing: %j',
    (arrival) => {
      expect(readSignupSource(arrival)).toBeNull();
    },
  );
});
