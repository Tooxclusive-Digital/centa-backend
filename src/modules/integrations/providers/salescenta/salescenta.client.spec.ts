import axios, { AxiosError, type AxiosResponse } from 'axios';

import { ProviderError } from '../provider-error';
import { isFinal, SalesCentaClient } from './salescenta.client';

/** How SalesCenta's answers become errors CentaHR acts on. */
describe('SalesCentaClient errors', () => {
  const app = { apiUrl: 'http://salescenta.test' };
  const client = new SalesCentaClient();

  const failWith = (status: number, data?: unknown) =>
    jest.spyOn(axios, 'request').mockRejectedValueOnce(
      new AxiosError('Request failed', 'ERR_BAD_RESPONSE', undefined, null, {
        status,
        data,
      } as AxiosResponse),
    );

  const errorFrom = async (status: number, data?: unknown) => {
    failWith(status, data);
    try {
      await client.stores(app, 'sck_test');
    } catch (error) {
      return error as ProviderError;
    }
    throw new Error('Expected the call to fail');
  };

  afterEach(() => jest.restoreAllMocks());

  it('uses the code SalesCenta sends, with its message', async () => {
    const error = await errorFrom(409, {
      error: {
        code: 'already_elsewhere',
        message: 'ada@lsa.com already uses SalesCenta at another company.',
      },
    });
    expect(error).toBeInstanceOf(ProviderError);
    expect(error.code).toBe('already_elsewhere');
    expect(error.message).toBe(
      'SalesCenta stores: ada@lsa.com already uses SalesCenta at another company.',
    );
    expect(isFinal(error)).toBe(true);
  });

  it.each([
    [401, 'connection_revoked'],
    [404, 'not_found'],
    [422, 'invalid_value'],
  ])('reads a bare %i as %s', async (status, code) => {
    const error = await errorFrom(status);
    expect(error.code).toBe(code);
  });

  it('asks for a reconnect on any 401', async () => {
    expect((await errorFrom(401)).reconnect).toBe(true);
  });

  it('gives up on a bad role or store rather than retrying', async () => {
    expect(isFinal(await errorFrom(422))).toBe(true);
  });

  it('retries anything else', async () => {
    for (const status of [400, 429, 500, 503]) {
      const error = await errorFrom(status);
      expect(error.code).toBeNull();
      expect(isFinal(error)).toBe(false);
      expect(error.reconnect).toBe(false);
    }
  });
});
