import type { ConfigService } from '@nestjs/config';

import { IntegrationsConfig } from '../integrations.config';

const configWith = (env: Record<string, string>) =>
  new IntegrationsConfig({
    get: (key: string) => env[key],
  } as unknown as ConfigService);

const google = {
  GOOGLE_CLIENT_ID: 'id',
  GOOGLE_CLIENT_SECRET: 'secret',
  GOOGLE_CALENDAR_REDIRECT_URI:
    'https://api.centahr.com/api/integrations/google-calendar/callback',
};

describe('IntegrationsConfig: coming soon', () => {
  it('holds Google and Outlook back by default, even when configured', () => {
    const config = configWith(google);
    expect([...config.comingSoon]).toEqual([
      'google_calendar',
      'microsoft_calendar',
      'google_workspace',
      'salescenta',
    ]);
    expect(config.google).toBeNull();
    expect(config.calendarApp('google_calendar')).toBeNull();
    // Feed links still find the public address.
    expect(config.publicApiUrl).toBe('https://api.centahr.com');
  });

  it('lets Google go live with INTEGRATIONS_COMING_SOON=none', () => {
    const config = configWith({ ...google, INTEGRATIONS_COMING_SOON: 'none' });
    expect(config.comingSoon.size).toBe(0);
    expect(config.google).toMatchObject({ clientId: 'id' });
  });

  it('holds SalesCenta back until it is listed as live, then trims its addresses', () => {
    const salescenta = {
      SALESCENTA_CLIENT_ID: 'centahr',
      SALESCENTA_CLIENT_SECRET: 'secret',
      SALESCENTA_REDIRECT_URI:
        'https://api.centahr.com/api/integrations/salescenta/callback',
      SALESCENTA_API_URL: 'https://api.salescenta.com/',
      SALESCENTA_APP_URL: 'https://admin.salescenta.com',
    };
    expect(configWith(salescenta).salescenta).toBeNull();
    const live = configWith({
      ...salescenta,
      INTEGRATIONS_COMING_SOON: 'google_calendar,microsoft_calendar',
    });
    expect(live.salescenta).toMatchObject({
      clientId: 'centahr',
      apiUrl: 'https://api.salescenta.com',
      appUrl: 'https://admin.salescenta.com',
    });
    // Both addresses are needed.
    expect(
      configWith({
        ...salescenta,
        SALESCENTA_APP_URL: '',
        INTEGRATIONS_COMING_SOON: 'none',
      }).salescenta,
    ).toBeNull();
  });

  it('works with only Slack set up: feed links use its public host', () => {
    const config = configWith({
      INTEGRATIONS_ENCRYPTION_KEY: 'key',
      INTEGRATIONS_STATE_SECRET: 'secret',
      SLACK_CLIENT_ID: 'id',
      SLACK_CLIENT_SECRET: 'secret',
      SLACK_REDIRECT_URI:
        'https://api.centahr.com/api/integrations/slack/callback',
    });
    expect(config.slack).toMatchObject({ clientId: 'id' });
    expect(config.google).toBeNull();
    expect(config.microsoft).toBeNull();
    expect(config.publicApiUrl).toBe('https://api.centahr.com');
  });

  it('can hold back anything listed', () => {
    const config = configWith({
      SLACK_CLIENT_ID: 'id',
      SLACK_CLIENT_SECRET: 'secret',
      SLACK_REDIRECT_URI:
        'https://api.centahr.com/api/integrations/slack/callback',
      INTEGRATIONS_COMING_SOON: 'slack, calendar_feeds',
    });
    expect([...config.comingSoon]).toEqual(['slack', 'calendar_feeds']);
    expect(config.slack).toBeNull();
  });
});
