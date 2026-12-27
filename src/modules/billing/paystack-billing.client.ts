import { createHmac, timingSafeEqual } from 'crypto';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { isAxiosError } from 'axios';

const API = 'https://api.paystack.co';
const TIMEOUT_MS = 30_000;

/** A payment as Paystack describes it, in our words. */
export type PaystackCharge = {
  reference: string;
  /** success, failed, abandoned, pending and so on. */
  status: string;
  amountKobo: number;
  currency: string;
  channel: string | null;
  paidAt: Date;
  /** What the bank said: "Approved", "Insufficient Funds". */
  reason: string | null;
  customerId: string | null;
  /** The account number a transfer was sent to. */
  toAccount: string | null;
  card: {
    token: string;
    email: string;
    brand: string | null;
    last4: string | null;
    expMonth: string | null;
    expYear: string | null;
  } | null;
};

/**
 * Paystack answered, and the answer was no. Any other error means we don't
 * know what happened, so the charge has to be looked up before trying again.
 */
export class PaystackRefusal extends Error {
  constructor(
    message: string,
    readonly code: string | null = null,
  ) {
    super(message);
  }
}

const text = (value: unknown) =>
  value === null || value === undefined || value === '' ? null : String(value);

/** Reads a charge from the API or a webhook: both have the same shape. */
export function readCharge(data: any): PaystackCharge {
  const auth = data?.authorization;
  const paidAt = data?.paid_at ?? data?.paidAt ?? data?.transaction_date;
  return {
    reference: String(data?.reference ?? ''),
    status: String(data?.status ?? 'unknown'),
    amountKobo: Number(data?.amount ?? 0),
    currency: String(data?.currency ?? ''),
    channel: text(data?.channel),
    paidAt: paidAt ? new Date(paidAt) : new Date(),
    reason: text(data?.gateway_response ?? data?.message),
    customerId: text(data?.customer?.id),
    toAccount: text(
      auth?.receiver_bank_account_number ??
        data?.metadata?.receiver_account_number,
    ),
    card:
      auth?.authorization_code && auth.reusable && auth.channel === 'card'
        ? {
            token: auth.authorization_code,
            email: String(data?.customer?.email ?? ''),
            brand: text(auth.brand ?? auth.card_type)?.trim() ?? null,
            last4: text(auth.last4),
            expMonth: text(auth.exp_month),
            expYear: text(auth.exp_year),
          }
        : null,
  };
}

/**
 * Paystack, for CentaHR's own bills. Off until PAYSTACK_BILLING_SECRET_KEY
 * is set; then companies pay by the bank details in the environment, as
 * before. (PAYSTACK_SECRET_KEY is separate: it looks up staff bank accounts.)
 */
@Injectable()
export class PaystackBillingClient {
  private readonly logger = new Logger(PaystackBillingClient.name);

  constructor(private readonly config: ConfigService) {}

  private key() {
    return this.config.get<string>('PAYSTACK_BILLING_SECRET_KEY')?.trim();
  }

  isOn() {
    return Boolean(this.key());
  }

  private async call(
    method: 'get' | 'post',
    path: string,
    body?: Record<string, unknown>,
  ): Promise<any> {
    const key = this.key();
    if (!key) throw new PaystackRefusal('Paystack isn’t set up.');
    try {
      const { data } = await axios.request({
        method,
        url: `${API}${path}`,
        data: body,
        timeout: TIMEOUT_MS,
        headers: { Authorization: `Bearer ${key}` },
      });
      if (!data?.status) throw new PaystackRefusal(data?.message ?? 'Refused');
      return data.data;
    } catch (error) {
      if (error instanceof PaystackRefusal) throw error;
      // Never log the request itself: it holds the key and the card's token.
      const status = isAxiosError(error) ? error.response?.status : undefined;
      const message =
        (isAxiosError(error) && text(error.response?.data?.message)) ||
        (error as Error).message;
      this.logger.warn(`Paystack ${path.split('?')[0]}: ${status} ${message}`);
      // Not 401 or 429: those are about our key or our pace, not the payment.
      if (status === 400 || status === 404 || status === 422) {
        throw new PaystackRefusal(
          message,
          isAxiosError(error) ? text(error.response?.data?.code) : null,
        );
      }
      throw new Error(message);
    }
  }

  /** The address of Paystack's own page for this payment. */
  async openPayment(input: {
    reference: string;
    email: string;
    amountNGN: number;
    callbackUrl: string;
    cancelUrl: string;
    companyId: string;
  }): Promise<string> {
    const data = await this.call('post', '/transaction/initialize', {
      reference: input.reference,
      email: input.email,
      amount: input.amountNGN * 100,
      currency: 'NGN',
      channels: ['card'],
      callback_url: input.callbackUrl,
      metadata: {
        type: 'centahr_billing',
        company_id: input.companyId,
        cancel_action: input.cancelUrl,
      },
    });
    return String(data.authorization_url);
  }

  /** The payment as it stands, or null when Paystack has never heard of it. */
  async findPayment(reference: string): Promise<PaystackCharge | null> {
    try {
      return readCharge(
        await this.call(
          'get',
          `/transaction/verify/${encodeURIComponent(reference)}`,
        ),
      );
    } catch (error) {
      const unknown =
        error instanceof PaystackRefusal &&
        (error.code === 'transaction_not_found' ||
          /not found/i.test(error.message));
      if (unknown) return null;
      throw error;
    }
  }

  /**
   * Charges a saved card. A card the bank turns down comes back as a failed
   * charge; PaystackRefusal means it never got as far as the bank.
   */
  async chargeCard(input: {
    reference: string;
    token: string;
    email: string;
    amountNGN: number;
    companyId: string;
  }): Promise<PaystackCharge> {
    try {
      return readCharge(
        await this.call('post', '/transaction/charge_authorization', {
          reference: input.reference,
          authorization_code: input.token,
          email: input.email,
          amount: input.amountNGN * 100,
          currency: 'NGN',
          metadata: { type: 'centahr_billing', company_id: input.companyId },
        }),
      );
    } catch (error) {
      if (!(error instanceof PaystackRefusal)) throw error;
      // The answer only says "Charge attempted". The payment has the reason.
      const charge = await this.findPayment(input.reference);
      if (charge) return charge;
      throw error;
    }
  }

  /** Gives a company its own account number to pay into. */
  async createAccountNumber(input: {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
  }) {
    const customer = await this.call('post', '/customer', {
      email: input.email,
      first_name: input.firstName,
      last_name: input.lastName,
      phone: input.phone,
    });
    const account = await this.call('post', '/dedicated_account', {
      customer: customer.customer_code,
      preferred_bank: this.key()?.startsWith('sk_test_')
        ? 'test-bank'
        : (this.config.get<string>('PAYSTACK_BILLING_BANK') ?? 'wema-bank'),
    });
    return {
      customerId: String(customer.id),
      accountNumber: String(account.account_number),
      accountName: String(account.account_name),
      bankName: String(account.bank?.name ?? ''),
    };
  }

  /** A customer's recent successful payments, in case a message was missed. */
  async paymentsFrom(customerId: string, since: Date) {
    const query = new URLSearchParams({
      customer: customerId,
      status: 'success',
      from: since.toISOString(),
      perPage: '100',
    });
    const data = await this.call('get', `/transaction?${query.toString()}`);
    return ((data ?? []) as unknown[]).map(readCharge);
  }

  /** Whether a message really came from Paystack: it signs each with our key. */
  isSigned(body: Buffer, signature: string | undefined) {
    const key = this.key();
    if (!key || !signature) return false;
    const ours = createHmac('sha512', key).update(body).digest();
    const theirs = Buffer.from(signature, 'hex');
    return ours.length === theirs.length && timingSafeEqual(ours, theirs);
  }
}
