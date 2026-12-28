import axios from 'axios';
import {
  PaystackBillingClient,
  PaystackRefusal,
} from './paystack-billing.client';

/** What Paystack's test mode sent back on 27 December 2026, cut down. */
const AUTHORIZATION = {
  authorization_code: 'AUTH_example',
  last4: '4081',
  exp_month: '01',
  exp_year: '2099',
  channel: 'card',
  card_type: 'visa ',
  brand: 'visa',
  reusable: true,
  receiver_bank_account_number: null,
};
const PAID = {
  status: 'success',
  reference: 'CHR-1',
  amount: 5400000,
  gateway_response: 'Approved',
  message: null,
  paid_at: '2026-12-27T23:53:22.000Z',
  channel: 'card',
  currency: 'NGN',
  authorization: AUTHORIZATION,
  customer: { id: 429475004, email: 'payer@example.com' },
};
const DECLINED = { ...PAID, status: 'failed', gateway_response: 'Declined' };

const refused = (message: string, code: string) =>
  Object.assign(new Error('Request failed with status code 400'), {
    isAxiosError: true,
    response: { status: 400, data: { status: false, message, code } },
  });

describe('Paystack’s answers', () => {
  const client = new PaystackBillingClient({
    get: () => 'sk_test_unit',
  } as never);
  const request = jest.spyOn(axios, 'request');
  const answer = (data: unknown) =>
    request.mockResolvedValueOnce({ data: { status: true, data } });
  const charge = () =>
    client.chargeCard({
      reference: 'CHR-1',
      token: 'AUTH_example',
      email: 'payer@example.com',
      amountNGN: 54000,
      companyId: 'company',
    });

  beforeEach(() => request.mockReset());
  afterAll(() => request.mockRestore());

  it('reads a card payment, and the card to keep', async () => {
    answer(PAID);
    expect(await client.findPayment('CHR-1')).toEqual({
      reference: 'CHR-1',
      status: 'success',
      amountKobo: 5400000,
      currency: 'NGN',
      channel: 'card',
      paidAt: new Date('2026-12-27T23:53:22.000Z'),
      reason: 'Approved',
      customerId: '429475004',
      toAccount: null,
      card: {
        token: 'AUTH_example',
        email: 'payer@example.com',
        brand: 'visa',
        last4: '4081',
        expMonth: '01',
        expYear: '2099',
      },
    });
  });

  it('knows a payment Paystack has never heard of', async () => {
    request.mockRejectedValueOnce(
      refused('Transaction reference not found.', 'transaction_not_found'),
    );
    expect(await client.findPayment('CHR-1')).toBeNull();
  });

  it('looks up why a card was declined', async () => {
    request.mockRejectedValueOnce(
      refused('Charge attempted', 'unprocessed_transaction'),
    );
    answer(DECLINED);
    expect(await charge()).toMatchObject({
      status: 'failed',
      reason: 'Declined',
    });
  });

  it('says so when a card never got as far as the bank', async () => {
    request.mockRejectedValueOnce(
      refused('Authorization code is invalid', 'invalid_authorization_code'),
    );
    request.mockRejectedValueOnce(
      refused('Transaction reference not found.', 'transaction_not_found'),
    );
    await expect(charge()).rejects.toBeInstanceOf(PaystackRefusal);
  });

  it('doesn’t call it a refusal when there was no answer', async () => {
    request.mockRejectedValueOnce(new Error('timeout of 30000ms exceeded'));
    await expect(charge()).rejects.not.toBeInstanceOf(PaystackRefusal);
    expect(request).toHaveBeenCalledTimes(1);
  });
});
