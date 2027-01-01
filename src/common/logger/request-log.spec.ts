import { requestLevel, withoutTokens } from './request-log';

describe('requestLevel', () => {
  it.each([
    [200, 'info'],
    [304, 'info'],
    [400, 'warn'],
    [401, 'warn'],
    [499, 'warn'],
    [500, 'error'],
    [503, 'error'],
  ])('grades a %i as %s', (statusCode, level) => {
    expect(requestLevel({}, { statusCode })).toBe(level);
  });

  it('is an error when the request broke, whatever it answered', () => {
    expect(requestLevel({}, { statusCode: 200 }, new Error('cut off'))).toBe(
      'error',
    );
  });
});

describe('withoutTokens', () => {
  it.each([
    ['/api/auth/invite/eyJhbGci.abc.def', '/api/auth/invite/[hidden]'],
    [
      '/api/auth/invite-password-reset/eyJhbGci.abc?next=1',
      '/api/auth/invite-password-reset/[hidden]?next=1',
    ],
    [
      '/api/support-access?token=abc.def&decision=yes',
      '/api/support-access?token=[hidden]&decision=yes',
    ],
  ])('hides the token in %s', (url, safe) => {
    expect(withoutTokens(url)).toBe(safe);
  });

  it.each(['/api/auth/login', '/api/employees?page=2', '/api/auth/invite'])(
    'leaves %s alone',
    (url) => {
      expect(withoutTokens(url)).toBe(url);
    },
  );
});
