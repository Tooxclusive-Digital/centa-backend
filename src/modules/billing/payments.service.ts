import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomInt } from 'crypto';
import {
  and,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  isNull,
  lt,
  ne,
  or,
  sql,
} from 'drizzle-orm';
import { CacheService } from 'src/common/cache/cache.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { companies } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';
import { BillingEmailService } from 'src/modules/notification/services/billing-email.service';
import { decrypt, encrypt } from 'src/utils/crypto.util';
import type {
  ChangePlanDto,
  CheckoutDto,
  RecordPaymentDto,
} from './dto/billing.dto';
import {
  PaystackBillingClient,
  PaystackRefusal,
  readCharge,
  type PaystackCharge,
} from './paystack-billing.client';
import {
  basisOf,
  billingDay,
  cardTryIsDue,
  creditFor,
  hasUnpaidChange,
  longDay,
  nextCardTry,
  subscriptionAfter,
  vatOn,
  withVat,
  type Bill,
} from './purchase-rules';
import {
  billingAccounts,
  billingCredits,
  billingPayments,
  type BillingAccount,
  type BillingPayment,
} from './schema/billing-payments.schema';
import {
  companySubscriptions,
  type BillingCycle,
  type CompanySubscription,
} from './schema/company-subscriptions.schema';
import {
  DAY_MS,
  GRACE_DAYS,
  NOTICE_DAYS,
  TRIAL_PLAN_KEY,
  amountDue,
  nextPeriod,
} from './subscription-rules';
import { SubscriptionsService, cardLabel } from './subscriptions.service';

/** Monthly or yearly. Longer ago we also agreed three and six months. */
const cyclesFor = (sub: CompanySubscription): BillingCycle[] => [
  ...new Set<BillingCycle>(['monthly', sub.billingCycle, 'annual']),
];

type Tx = Parameters<Parameters<db['transaction']>[0]>[0];

/** What checking a new card costs. It comes off the next bill. */
export const CARD_CHECK_NGN = 100;
/** A transfer bill is honoured as shown for this long, then worked out again. */
const TRANSFER_BILL_DAYS = 3;
/** After this long, a bill nobody paid stops showing as waiting. */
const TRANSFER_WAIT_DAYS = 30;
const MONEY_CAME = ['paid', 'credited'] as const;

/** No letters or numbers that look alike: people type these into bank apps. */
const LETTERS = 'ACDEFGHJKMNPQRTUVWXY34679';
const newReference = () =>
  'CHR-' +
  Array.from({ length: 10 }, () => LETTERS[randomInt(LETTERS.length)]).join('');

/**
 * Paying for a plan: by card on Paystack's page, by the saved card on the
 * due date, or by transfer. Every way ends in settle(), which moves the
 * subscription on, once, inside a lock on the company's row.
 */
@Injectable()
export class BillingPaymentsService {
  private readonly logger = new Logger(BillingPaymentsService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly cache: CacheService,
    private readonly config: ConfigService,
    private readonly subscriptions: SubscriptionsService,
    private readonly paystack: PaystackBillingClient,
    private readonly emails: BillingEmailService,
    private readonly audit: AuditService,
  ) {}

  // ---- Who may pay ----

  /** Admins. Where a company has none, its HR managers, or nobody could pay. */
  async canManage(user: User) {
    return (
      user.permissions.includes('billing.manage') ||
      (user.role === 'hr_manager' &&
        !(await this.subscriptions.hasAdmin(user.companyId)))
    );
  }

  async assertCanManage(user: User) {
    if (!(await this.canManage(user))) {
      throw new ForbiddenException('Only an admin can change billing.');
    }
  }

  /** For anything that spends the company's money or changes its plan. */
  private async assertCanPay(user: User) {
    if (user.impersonatedBy) {
      throw new ForbiddenException(
        'Only the company can pay or change its plan.',
      );
    }
    await this.assertCanManage(user);
  }

  private billingUrl() {
    return `${this.config.get<string>('CLIENT_DASHBOARD_URL')}/settings/billing`;
  }

  // ---- What there is to go on ----

  async account(companyId: string): Promise<BillingAccount | null> {
    const [row] = await this.db
      .select()
      .from(billingAccounts)
      .where(eq(billingAccounts.companyId, companyId))
      .execute();
    return row ?? null;
  }

  /** Whole naira of credit: money received, less what bills have used. */
  async credit(companyId: string, tx: Tx | db = this.db): Promise<number> {
    const [got] = await tx
      .select({
        kobo: sql<string>`coalesce(sum(${billingCredits.amountKobo}), 0)`,
      })
      .from(billingCredits)
      .where(eq(billingCredits.companyId, companyId));
    const [used] = await tx
      .select({
        ngn: sql<string>`coalesce(sum(${billingPayments.creditNGN}), 0)`,
      })
      .from(billingPayments)
      .where(
        and(
          eq(billingPayments.companyId, companyId),
          eq(billingPayments.status, 'paid'),
        ),
      );
    return Math.floor(Number(got.kobo) / 100) - Number(used.ngn);
  }

  private async lock(tx: Tx, companyId: string): Promise<CompanySubscription> {
    const [sub] = await tx
      .select()
      .from(companySubscriptions)
      .where(eq(companySubscriptions.companyId, companyId))
      .for('update');
    if (!sub) throw new NotFoundException('Subscription not found.');
    return sub;
  }

  /** What every plan would cost this company, and what picking it would do. */
  async options(companyId: string) {
    const [sub, plans, people, credit] = await Promise.all([
      this.subscriptions.ensureRow(companyId),
      this.subscriptions.plans(),
      this.subscriptions.activeEmployees(companyId),
      this.credit(companyId),
    ]);
    const cycles = cyclesFor(sub);
    return {
      people,
      billingCycle: sub.billingCycle,
      options: plans
        .filter((plan) => plan.isPublic)
        .flatMap((plan) =>
          cycles.map((billingCycle) => {
            const choice = this.subscriptions.choose(
              sub,
              plans,
              { plan, billingCycle },
              people,
            );
            const priceNGN = amountDue(
              { amountNGN: null, billingCycle },
              plan,
              people,
            );
            const base = {
              planKey: plan.key,
              billingCycle,
              priceNGN,
              // What a whole period comes to, with VAT.
              nextNGN:
                priceNGN === null
                  ? null
                  : priceNGN + vatOn(priceNGN, this.subscriptions.vatPercent()),
            };
            if (choice.action !== 'pay') return { ...base, ...choice };
            const { bill } = choice;
            const creditNGN = creditFor(bill.amountNGN, credit);
            return {
              ...base,
              action: choice.action,
              lines: bill.lines,
              creditNGN,
              toPayNGN: bill.amountNGN - creditNGN,
              paidTo: bill.periodEnd,
              startsOn: bill.planFrom,
            };
          }),
        ),
    };
  }

  private assertOffered(cycle: BillingCycle, sub: CompanySubscription) {
    if (!cyclesFor(sub).includes(cycle)) {
      throw new BadRequestException('Choose to pay monthly or yearly.');
    }
  }

  // ---- Paying ----

  /**
   * Starts a payment for a plan, or for the next period (renew). A card
   * goes to Paystack's page; a transfer gets the account to pay into.
   */
  async checkout(user: User, dto: CheckoutDto) {
    await this.assertCanPay(user);
    const { companyId } = user;
    const now = new Date();
    const [sub, plans, people] = await Promise.all([
      this.subscriptions.ensureRow(companyId),
      this.subscriptions.plans(),
      this.subscriptions.activeEmployees(companyId),
    ]);
    if (dto.method === 'card' && !this.paystack.isOn()) {
      throw new BadRequestException('Card payments aren’t available yet.');
    }

    let bill: Bill | null = null;
    if (dto.renew) {
      bill = this.subscriptions.nextBill(sub, plans, people, now);
      if (!bill) throw new BadRequestException('There’s nothing to pay yet.');
    } else {
      const plan = plans.find((p) => p.isPublic && p.key === dto.planKey);
      if (!plan || !dto.billingCycle) {
        throw new BadRequestException('Choose a plan.');
      }
      this.assertOffered(dto.billingCycle, sub);
      const choice = this.subscriptions.choose(
        sub,
        plans,
        { plan, billingCycle: dto.billingCycle },
        people,
        now,
      );
      if (choice.action === 'ask') throw new BadRequestException(choice.why);
      if (choice.action !== 'pay') {
        throw new BadRequestException(
          choice.action === 'current'
            ? `You’re already on ${plan.name}.`
            : `${plan.name} starts when the time you’ve paid for ends, on ${longDay(choice.from)}.`,
        );
      }
      bill = choice.bill;
    }
    if (dto.phone) {
      await this.subscriptions.updateBillingDetails(companyId, {
        billingPhone: dto.phone,
      });
    }

    const email =
      dto.receiptEmail ??
      (await this.subscriptions.recipientsFor(companyId))?.to[0] ??
      user.email;
    const byCard = dto.method === 'card';
    if (!byCard) await this.giveAccountNumber(companyId, email);
    const payment = await this.db.transaction(async (tx) => {
      await this.lock(tx, companyId);
      await this.assertNothingInFlight(tx, companyId);
      // One bill at a time, except that a transfer is still waited for until
      // the card has paid: they may leave Paystack's page and send it after
      // all. A closed one still counts if its money arrives.
      await tx
        .update(billingPayments)
        .set({ status: 'closed', updatedAt: now })
        .where(
          and(
            eq(billingPayments.companyId, companyId),
            eq(billingPayments.status, 'pending'),
            byCard ? eq(billingPayments.method, 'card') : undefined,
          ),
        );
      const credit = await this.credit(companyId, tx);
      return this.addBill(tx, companyId, bill, {
        method: dto.method,
        // A transfer adds to the credit, and the whole bill is paid from it.
        creditNGN: byCard ? creditFor(bill.amountNGN, credit) : 0,
        saveCard: byCard && dto.autoPay === true,
        receiptEmail: email.toLowerCase(),
        createdBy: user.id,
        basis: basisOf(sub, now),
      });
    });

    const toPay = payment.amountNGN - payment.creditNGN;
    if (toPay === 0) {
      const paid = await this.db.transaction(async (tx) =>
        this.settle(tx, payment, await this.lock(tx, companyId), {
          paidWith: payment.creditNGN
            ? 'Credit on your account'
            : 'Nothing to pay',
          paidAt: now,
          creditNGN: payment.creditNGN,
        }),
      );
      await this.afterPaying(paid);
      return { reference: payment.reference, status: 'paid', payUrl: null };
    }
    if (!byCard) {
      const paid = await this.useCredit(companyId);
      return {
        reference: payment.reference,
        status: paid ? 'paid' : 'pending',
        payUrl: null,
      };
    }
    return {
      reference: payment.reference,
      status: 'pending',
      payUrl: await this.openCardPage(payment, email, toPay),
    };
  }

  /** Saves a different card. Paystack only saves one that has paid something. */
  async changeCard(user: User) {
    await this.assertCanPay(user);
    if (!this.paystack.isOn()) {
      throw new BadRequestException('Card payments aren’t available yet.');
    }
    const { companyId } = user;
    const email =
      (await this.subscriptions.recipientsFor(companyId))?.to[0] ?? user.email;
    const [payment] = await this.db
      .insert(billingPayments)
      .values({
        companyId,
        reference: newReference(),
        kind: 'card',
        method: 'card',
        lines: [
          {
            label: 'Checking your card',
            note: 'Comes off your next bill',
            amount: CARD_CHECK_NGN,
          },
        ],
        amountNGN: CARD_CHECK_NGN,
        saveCard: true,
        receiptEmail: email.toLowerCase(),
        createdBy: user.id,
      })
      .returning();
    return {
      reference: payment.reference,
      payUrl: await this.openCardPage(payment, email, CARD_CHECK_NGN),
    };
  }

  private async openCardPage(
    payment: BillingPayment,
    email: string,
    amountNGN: number,
  ) {
    try {
      return await this.paystack.openPayment({
        reference: payment.reference,
        email,
        amountNGN,
        companyId: payment.companyId,
        // Paystack adds ?reference= to it.
        callbackUrl: `${this.billingUrl()}/paid`,
        cancelUrl: this.billingUrl(),
      });
    } catch (error) {
      await this.setStatus(payment.id, { status: 'closed' });
      const { message } = error as Error;
      this.logger.error(`Couldn’t open Paystack: ${message}`);
      throw new BadRequestException(
        error instanceof PaystackRefusal && /email/i.test(message)
          ? `Paystack doesn’t accept ${email}. Use a different email address.`
          : 'Paystack isn’t answering. Try again in a minute.',
      );
    }
  }

  private async addBill(
    tx: Tx,
    companyId: string,
    bill: Bill,
    rest: Partial<typeof billingPayments.$inferInsert> & {
      method: 'card' | 'transfer';
    },
  ): Promise<BillingPayment> {
    const [row] = await tx
      .insert(billingPayments)
      .values({
        companyId,
        reference: newReference(),
        ...this.billColumns(bill),
        ...rest,
      })
      .returning();
    return row;
  }

  private billColumns(bill: Bill) {
    return {
      kind: bill.kind,
      planId: bill.plan.id,
      planName: bill.plan.name,
      billingCycle: bill.billingCycle,
      people: bill.people,
      lines: bill.lines,
      amountNGN: bill.amountNGN,
      periodStart: bill.periodStart,
      periodEnd: bill.periodEnd,
      startsWhenPaid: bill.startsWhenPaid,
      periodValueNGN: bill.periodValueNGN,
      planFrom: bill.planFrom,
      dueAt: bill.dueAt,
    };
  }

  /**
   * A charge to the saved card that we haven't heard back about. Those rows
   * name the card from the start; a payment on Paystack's page only gets
   * paidWith once it's paid.
   */
  private readonly inFlight = and(
    eq(billingPayments.status, 'pending'),
    eq(billingPayments.method, 'card'),
    isNotNull(billingPayments.paidWith),
  );

  private async hasOneInFlight(tx: Tx, companyId: string) {
    const [waiting] = await tx
      .select({ id: billingPayments.id })
      .from(billingPayments)
      .where(and(eq(billingPayments.companyId, companyId), this.inFlight))
      .limit(1);
    return Boolean(waiting);
  }

  private async assertNothingInFlight(tx: Tx, companyId: string) {
    if (await this.hasOneInFlight(tx, companyId)) {
      throw new BadRequestException(
        'We’re still waiting to hear if your last card payment went through. Try again in a few minutes.',
      );
    }
  }

  private setStatus(
    id: string,
    patch: Partial<typeof billingPayments.$inferInsert>,
  ) {
    return this.db
      .update(billingPayments)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(billingPayments.id, id))
      .execute();
  }

  // ---- The money has come ----

  /** Pays a bill: the one place a subscription moves on. Call inside a lock. */
  private async settle(
    tx: Tx,
    payment: BillingPayment,
    sub: CompanySubscription,
    how: { paidWith: string; paidAt: Date; creditNGN: number },
  ): Promise<BillingPayment> {
    const trialPlan = (await this.subscriptions.plans()).find(
      (p) => p.key === TRIAL_PLAN_KEY,
    );
    const after = subscriptionAfter(
      sub,
      payment,
      trialPlan?.id ?? sub.planId,
      how.paidAt,
    );
    await tx
      .update(companySubscriptions)
      .set({ ...after, updatedAt: new Date() })
      .where(eq(companySubscriptions.companyId, payment.companyId));
    // Any other bill was for the plan as it was.
    await tx
      .update(billingPayments)
      .set({ status: 'closed', updatedAt: new Date() })
      .where(
        and(
          eq(billingPayments.companyId, payment.companyId),
          eq(billingPayments.status, 'pending'),
          ne(billingPayments.id, payment.id),
        ),
      );

    const [company] = await tx
      .select({
        name: companies.name,
        address: companies.billingAddress,
        taxId: companies.billingTaxId,
      })
      .from(companies)
      .where(eq(companies.id, payment.companyId));
    const { rows } = await tx.execute<{ n: string }>(
      sql`select nextval('billing_receipt_numbers') as n`,
    );
    const [paid] = await tx
      .update(billingPayments)
      .set({
        status: 'paid',
        ...how,
        receiptNumber: `CHR-${billingDay(how.paidAt).slice(0, 4)}-${rows[0].n}`,
        billTo: company,
        periodStart: after.currentPeriodStart,
        periodEnd: after.currentPeriodEnd,
        failureReason: null,
        updatedAt: new Date(),
      })
      .where(eq(billingPayments.id, payment.id))
      .returning();
    return paid;
  }

  /** Once it's saved: everyone sees the new plan, and the receipt goes out. */
  private async afterPaying(payment: BillingPayment) {
    await this.cache.bumpCompanyVersion(payment.companyId);
    await this.audit
      .logAction({
        action: 'pay',
        entity: 'billing',
        entityId: payment.id,
        userId: payment.createdBy,
        details: `Paid ₦${payment.amountNGN.toLocaleString('en-NG')} for ${payment.planName ?? 'a plan'} with ${payment.paidWith}`,
      })
      .catch((error) => this.logger.error(`Audit log: ${error}`));
    try {
      const recipients = await this.subscriptions.recipientsFor(
        payment.companyId,
      );
      const to = payment.receiptEmail ?? recipients?.to[0];
      if (!to || !payment.amountNGN) return;
      await this.emails.sendReceipt(to, {
        companyName: recipients?.company.name ?? '',
        planName: payment.planName ?? '',
        receiptNumber: payment.receiptNumber ?? payment.reference,
        lines: payment.lines,
        amountNGN: payment.amountNGN,
        paidWith: payment.paidWith ?? '',
        paidOn: longDay(payment.paidAt ?? new Date()),
        paidTo: payment.periodEnd ? longDay(payment.periodEnd) : null,
        billingUrl: this.billingUrl(),
        replyTo: this.subscriptions.replyTo(),
      });
    } catch (error) {
      this.logger.error(`Receipt not sent: ${(error as Error).message}`);
    }
  }

  /** A card payment went through. Safe to call more than once for the same one. */
  private async settleCard(paymentId: string, charge: PaystackCharge) {
    const [{ companyId }] = await this.db
      .select({ companyId: billingPayments.companyId })
      .from(billingPayments)
      .where(eq(billingPayments.id, paymentId));

    const result = await this.db.transaction(async (tx) => {
      const sub = await this.lock(tx, companyId);
      const [payment] = await tx
        .select()
        .from(billingPayments)
        .where(eq(billingPayments.id, paymentId));
      if (MONEY_CAME.some((status) => status === payment.status)) return null;

      const paidWith = charge.card
        ? cardLabel({
            cardBrand: charge.card.brand,
            cardLast4: charge.card.last4,
          })
        : (payment.paidWith ?? 'Card');
      if (payment.saveCard && charge.card) {
        await this.saveCard(tx, companyId, charge.card, payment.kind);
      }
      const owed = (payment.amountNGN - payment.creditNGN) * 100;
      const fits =
        payment.kind !== 'card' &&
        charge.amountKobo >= owed &&
        payment.basis === basisOf(sub) &&
        payment.creditNGN <= (await this.credit(companyId, tx));
      if (fits) {
        return this.settle(tx, payment, sub, {
          paidWith,
          paidAt: charge.paidAt,
          creditNGN: payment.creditNGN,
        });
      }

      // Checking a card, or the plan has moved on since: keep the money.
      if (payment.kind !== 'card') {
        this.logger.warn(
          `${payment.reference} no longer fits ${companyId}’s plan: kept as credit`,
        );
      }
      await tx
        .insert(billingCredits)
        .values({
          companyId,
          reference: payment.reference,
          source: 'card',
          amountKobo: charge.amountKobo,
          receivedAt: charge.paidAt,
        })
        .onConflictDoNothing();
      await tx
        .update(billingPayments)
        .set({
          status: 'credited',
          paidWith,
          paidAt: charge.paidAt,
          failureReason:
            payment.saveCard && !charge.card
              ? 'The bank doesn’t let this card be saved.'
              : null,
          updatedAt: new Date(),
        })
        .where(eq(billingPayments.id, payment.id));
      return 'credited' as const;
    });

    if (!result) return;
    if (result === 'credited') {
      await this.cache.bumpCompanyVersion(companyId);
      await this.useCredit(companyId);
      return;
    }
    await this.afterPaying(result);
  }

  private async saveCard(
    tx: Tx,
    companyId: string,
    card: NonNullable<PaystackCharge['card']>,
    kind: BillingPayment['kind'],
  ) {
    const values = {
      cardToken: encrypt(card.token),
      cardEmail: card.email,
      cardBrand: card.brand,
      cardLast4: card.last4,
      cardExpMonth: card.expMonth,
      cardExpYear: card.expYear,
      updatedAt: new Date(),
    };
    const [had] = await tx
      .select({ token: billingAccounts.cardToken })
      .from(billingAccounts)
      .where(eq(billingAccounts.companyId, companyId));
    // Swapping one card for another leaves the switch as they set it.
    const autoPay = kind !== 'card' || !had?.token ? { autoPay: true } : {};
    await tx
      .insert(billingAccounts)
      .values({ companyId, ...values, ...autoPay })
      .onConflictDoUpdate({
        target: billingAccounts.companyId,
        set: { ...values, ...autoPay },
      });
  }

  /** Paystack's page sent them back: ask Paystack whether it was paid. */
  async confirm(user: User, reference: string) {
    await this.assertCanManage(user);
    const payment = await this.byReference(user.companyId, reference);
    if (
      payment.method === 'card' &&
      !MONEY_CAME.some((status) => status === payment.status) &&
      this.paystack.isOn()
    ) {
      const charge = await this.paystack.findPayment(reference);
      if (charge?.status === 'success' && charge.currency === 'NGN') {
        await this.settleCard(payment.id, charge);
      }
    }
    return this.statusOf(user.companyId, reference);
  }

  private async byReference(companyId: string, reference: string) {
    const [payment] = await this.db
      .select()
      .from(billingPayments)
      .where(
        and(
          eq(billingPayments.companyId, companyId),
          eq(billingPayments.reference, reference),
        ),
      );
    if (!payment) throw new NotFoundException('Payment not found.');
    return payment;
  }

  // ---- Messages from Paystack ----

  isSigned(body: Buffer, signature: string | undefined) {
    return this.paystack.isSigned(body, signature);
  }

  /** A signed message. An error here makes Paystack send it again. */
  async onMessage(event: { event?: string; data?: unknown }) {
    if (event.event !== 'charge.success') return;
    const charge = readCharge(event.data);
    if (charge.status !== 'success' || charge.currency !== 'NGN') return;
    const [payment] = await this.db
      .select({ id: billingPayments.id })
      .from(billingPayments)
      .where(eq(billingPayments.reference, charge.reference));
    if (payment) return this.settleCard(payment.id, charge);
    if (charge.channel !== 'dedicated_nuban') return;

    const owners = await this.db
      .select({ companyId: billingAccounts.companyId })
      .from(billingAccounts)
      .where(
        charge.toAccount
          ? eq(billingAccounts.accountNumber, charge.toAccount)
          : eq(billingAccounts.paystackCustomerId, charge.customerId ?? ''),
      );
    if (owners.length !== 1) {
      this.logger.error(
        `Transfer ${charge.reference} is for an account number we don’t know`,
      );
      return;
    }
    await this.receiveTransfer(owners[0].companyId, charge);
  }

  // ---- Transfers ----

  /** Asks Paystack for the company's own account number, once. */
  private async giveAccountNumber(companyId: string, email: string) {
    if (!this.paystack.isOn()) return;
    if ((await this.account(companyId))?.accountNumber) return;
    const [company] = await this.db
      .select({
        name: companies.name,
        phone: sql<
          string | null
        >`coalesce(${companies.billingPhone}, ${companies.primaryContactPhone})`,
      })
      .from(companies)
      .where(eq(companies.id, companyId));
    if (!company?.phone) {
      throw new BadRequestException(
        'Add a phone number: the bank needs one to open your account number.',
      );
    }
    const [firstName, ...others] = company.name.trim().split(/\s+/);
    try {
      const open = (address: string) =>
        this.paystack.createAccountNumber({
          email: address,
          firstName,
          lastName: others.join(' ') || 'Company',
          phone: company.phone!,
        });
      let given = await open(email);
      // Paystack gives one number to each email address. Where someone pays
      // for two companies, each still needs its own.
      const [taken] = await this.db
        .select({ companyId: billingAccounts.companyId })
        .from(billingAccounts)
        .where(
          and(
            eq(billingAccounts.accountNumber, given.accountNumber),
            ne(billingAccounts.companyId, companyId),
          ),
        );
      if (taken) {
        given = await open(email.replace('@', `+${companyId.slice(0, 8)}@`));
      }
      const values = {
        paystackCustomerId: given.customerId,
        accountNumber: given.accountNumber,
        accountName: given.accountName,
        bankName: given.bankName,
        updatedAt: new Date(),
      };
      await this.db
        .insert(billingAccounts)
        .values({ companyId, ...values })
        .onConflictDoUpdate({ target: billingAccounts.companyId, set: values })
        .execute();
    } catch (error) {
      // They can still pay into our own account; it's just confirmed by hand.
      this.logger.error(
        `No account number for ${companyId}: ${(error as Error).message}`,
      );
    }
  }

  private async receiveTransfer(companyId: string, charge: PaystackCharge) {
    await this.db
      .insert(billingCredits)
      .values({
        companyId,
        reference: charge.reference,
        source: 'transfer',
        amountKobo: charge.amountKobo,
        receivedAt: charge.paidAt,
      })
      .onConflictDoNothing()
      .execute();
    await this.useCredit(companyId);
  }

  /**
   * Pays the transfer bill that's open, if the credit covers it. With none
   * open, pays the next period once it's due within a week. Otherwise the
   * credit waits.
   */
  async useCredit(
    companyId: string,
    now = new Date(),
    { priceStands = false } = {},
  ): Promise<boolean> {
    const [plans, people] = await Promise.all([
      this.subscriptions.plans(),
      this.subscriptions.activeEmployees(companyId),
    ]);
    const paid = await this.db.transaction(async (tx) => {
      const sub = await this.lock(tx, companyId);
      const credit = await this.credit(companyId, tx);
      if (credit <= 0) return null;

      let [open] = await tx
        .select()
        .from(billingPayments)
        .where(
          and(
            eq(billingPayments.companyId, companyId),
            eq(billingPayments.status, 'pending'),
            eq(billingPayments.method, 'transfer'),
          ),
        )
        .orderBy(desc(billingPayments.createdAt))
        .limit(1);
      const current = open
        ? open.basis === basisOf(sub, now) &&
          (priceStands ||
            now.getTime() - open.createdAt.getTime() <
              TRANSFER_BILL_DAYS * DAY_MS)
        : false;
      if (open && !current) {
        const plan = plans.find((p) => p.id === open.planId);
        const choice =
          plan && open.billingCycle && open.kind !== 'renewal'
            ? this.subscriptions.choose(
                sub,
                plans,
                { plan, billingCycle: open.billingCycle },
                people,
                now,
              )
            : null;
        const bill =
          open.kind === 'renewal'
            ? this.subscriptions.nextBill(sub, plans, people, now)
            : choice?.action === 'pay'
              ? choice.bill
              : null;
        [open] = await tx
          .update(billingPayments)
          .set(
            bill
              ? {
                  ...this.billColumns(bill),
                  basis: basisOf(sub, now),
                  updatedAt: now,
                }
              : { status: 'closed', updatedAt: now },
          )
          .where(eq(billingPayments.id, open.id))
          .returning();
      }

      const [last] = await tx
        .select({ source: billingCredits.source })
        .from(billingCredits)
        .where(eq(billingCredits.companyId, companyId))
        .orderBy(desc(billingCredits.receivedAt))
        .limit(1);
      const paidWith =
        last?.source === 'transfer'
          ? 'Bank transfer'
          : 'Credit on your account';
      if (open?.status === 'pending') {
        if (open.amountNGN > credit) return null;
        return this.settle(tx, open, sub, {
          paidWith,
          paidAt: now,
          creditNGN: open.amountNGN,
        });
      }

      // The card may be paying this very bill.
      if (await this.hasOneInFlight(tx, companyId)) return null;
      const bill = this.subscriptions.nextBill(sub, plans, people, now);
      const soon = now.getTime() + NOTICE_DAYS[0] * DAY_MS;
      if (!bill?.dueAt || bill.dueAt.getTime() > soon) return null;
      if (bill.amountNGN > credit) return null;
      const added = await this.addBill(tx, companyId, bill, {
        method: 'transfer',
        basis: basisOf(sub, now),
      });
      return this.settle(tx, added, sub, {
        paidWith,
        paidAt: now,
        creditNGN: bill.amountNGN,
      });
    });
    if (paid) await this.afterPaying(paid);
    return Boolean(paid);
  }

  /** The bill they said they'd transfer for, until it's paid or replaced. */
  async openTransfer(companyId: string) {
    const [open] = await this.db
      .select({
        reference: billingPayments.reference,
        kind: billingPayments.kind,
        planName: billingPayments.planName,
        billingCycle: billingPayments.billingCycle,
        amountNGN: billingPayments.amountNGN,
        createdAt: billingPayments.createdAt,
      })
      .from(billingPayments)
      .where(
        and(
          eq(billingPayments.companyId, companyId),
          eq(billingPayments.status, 'pending'),
          eq(billingPayments.method, 'transfer'),
        ),
      )
      .orderBy(desc(billingPayments.createdAt))
      .limit(1);
    return open ?? null;
  }

  /** The page that waits for a transfer: where to pay, and what's left to. */
  async transfer(companyId: string, reference: string) {
    const [payment, account, credit] = await Promise.all([
      this.byReference(companyId, reference),
      this.account(companyId),
      this.credit(companyId),
    ]);
    const received = Math.min(Math.max(0, credit), payment.amountNGN);
    const ours = this.subscriptions.bankDetails();
    return {
      ...this.view(payment),
      receivedNGN: received,
      toPayNGN: payment.amountNGN - received,
      bank: account?.accountNumber
        ? {
            bankName: account.bankName,
            accountName: account.accountName,
            accountNumber: account.accountNumber,
            // Confirms itself.
            isTheirOwn: true,
            narration: null,
          }
        : ours && { ...ours, isTheirOwn: false, narration: payment.reference },
    };
  }

  // ---- The saved card ----

  async setAutoPay(user: User, on: boolean) {
    await this.assertCanPay(user);
    const account = await this.account(user.companyId);
    if (on && !account?.cardToken) {
      throw new BadRequestException('Save a card first.');
    }
    await this.db
      .update(billingAccounts)
      .set({ autoPay: on, updatedAt: new Date() })
      .where(eq(billingAccounts.companyId, user.companyId))
      .execute();
    await this.audit.logAction({
      action: 'update',
      entity: 'billing',
      userId: user.id,
      details: `Automatic card payments turned ${on ? 'on' : 'off'}`,
    });
    return { on };
  }

  /** "Pay now": charges the saved card for a period that's already due. */
  async payNow(user: User) {
    await this.assertCanPay(user);
    const reference = await this.chargeSavedCard(user.companyId, user.id);
    if (!reference)
      throw new BadRequestException('There’s nothing to pay yet.');
    return this.statusOf(user.companyId, reference);
  }

  /**
   * Charges the saved card for the period that's due. With no userId it's
   * the morning run, which also keeps to the days a declined card is tried.
   */
  private async chargeSavedCard(
    companyId: string,
    userId: string | null,
    now = new Date(),
  ): Promise<string | null> {
    const [plans, people] = await Promise.all([
      this.subscriptions.plans(),
      this.subscriptions.activeEmployees(companyId),
    ]);
    // The bill is saved before the card is charged, so a charge whose
    // answer never comes is looked up later, not made twice.
    const ready = await this.db.transaction(async (tx) => {
      const sub = await this.lock(tx, companyId);
      const [account] = await tx
        .select()
        .from(billingAccounts)
        .where(eq(billingAccounts.companyId, companyId));
      if (!account?.cardToken || !account.cardEmail) return null;
      if (userId) await this.assertNothingInFlight(tx, companyId);
      else if (await this.hasOneInFlight(tx, companyId)) return null;
      const bill = this.subscriptions.nextBill(sub, plans, people, now);
      if (!bill?.dueAt || billingDay(bill.dueAt) > billingDay(now)) return null;
      if (!userId) {
        const tries = await this.cardTries(companyId, bill.dueAt, tx);
        if (!cardTryIsDue(bill.dueAt, tries.length, tries[0]?.at, now)) {
          return null;
        }
      }
      const creditNGN = creditFor(
        bill.amountNGN,
        await this.credit(companyId, tx),
      );
      if (bill.amountNGN === creditNGN) return null; // useCredit's job
      const payment = await this.addBill(tx, companyId, bill, {
        method: 'card',
        automatic: !userId,
        creditNGN,
        paidWith: cardLabel(account),
        createdBy: userId,
        basis: basisOf(sub, now),
      });
      return { payment, token: account.cardToken, email: account.cardEmail };
    });
    if (!ready) return null;

    const { payment } = ready;
    try {
      const charge = await this.paystack.chargeCard({
        reference: payment.reference,
        token: decrypt(ready.token),
        email: ready.email,
        amountNGN: payment.amountNGN - payment.creditNGN,
        companyId,
      });
      await this.cardAnswered(payment, charge);
    } catch (error) {
      if (error instanceof PaystackRefusal) {
        // Written for developers, so it's logged and not shown.
        this.logger.error(
          `Couldn’t charge the card for ${payment.reference}: ${error.message}`,
        );
        await this.declined(payment, null);
      } else {
        // No answer. The hourly run looks it up.
        this.logger.warn(
          `No answer yet for ${payment.reference}: ${(error as Error).message}`,
        );
      }
    }
    return payment.reference;
  }

  private async cardAnswered(payment: BillingPayment, charge: PaystackCharge) {
    if (charge.status === 'success') {
      await this.settleCard(payment.id, charge);
    } else if (['failed', 'abandoned', 'reversed'].includes(charge.status)) {
      await this.declined(payment, charge.reason);
    }
  }

  /** The automatic tries at the card for one due date, newest first. */
  async cardTries(companyId: string, dueAt: Date, tx: Tx | db = this.db) {
    return tx
      .select({
        at: billingPayments.createdAt,
        reason: billingPayments.failureReason,
        paidWith: billingPayments.paidWith,
      })
      .from(billingPayments)
      .where(
        and(
          eq(billingPayments.companyId, companyId),
          eq(billingPayments.dueAt, dueAt),
          eq(billingPayments.automatic, true),
          eq(billingPayments.status, 'failed'),
        ),
      )
      .orderBy(desc(billingPayments.createdAt));
  }

  private async declined(payment: BillingPayment, reason: string | null) {
    const [failed] = await this.db
      .update(billingPayments)
      .set({
        status: 'failed',
        failureReason: reason?.slice(0, 255) ?? null,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(billingPayments.id, payment.id),
          eq(billingPayments.status, 'pending'),
        ),
      )
      .returning();
    if (!failed?.automatic || !failed.dueAt) return;
    try {
      const recipients = await this.subscriptions.recipientsFor(
        failed.companyId,
      );
      if (!recipients) return;
      const tries = await this.cardTries(failed.companyId, failed.dueAt);
      const next = nextCardTry(failed.dueAt, tries.length);
      await this.emails.sendCardDeclined(recipients.to[0], {
        contactName: recipients.contactName,
        companyName: recipients.company.name,
        amountNGN: failed.amountNGN - failed.creditNGN,
        planName: failed.planName ?? '',
        card: failed.paidWith ?? 'your card',
        nextTryOn: next ? longDay(next) : null,
        lastDay: longDay(
          new Date(failed.dueAt.getTime() + GRACE_DAYS * DAY_MS),
        ),
        billingUrl: this.billingUrl(),
        replyTo: this.subscriptions.replyTo(),
      });
    } catch (error) {
      this.logger.error(`Declined email not sent: ${(error as Error).message}`);
    }
  }

  // ---- Changing plan later ----

  /** Moves down, or to a shorter cycle, when the paid period ends. */
  async changeLater(user: User, dto: ChangePlanDto) {
    await this.assertCanPay(user);
    const { companyId } = user;
    const [plans, people] = await Promise.all([
      this.subscriptions.plans(),
      this.subscriptions.activeEmployees(companyId),
    ]);
    const plan = plans.find((p) => p.isPublic && p.key === dto.planKey);
    if (!plan) throw new BadRequestException('Choose a plan.');
    const from = await this.db.transaction(async (tx) => {
      const sub = await this.lock(tx, companyId);
      this.assertOffered(dto.billingCycle, sub);
      const choice = this.subscriptions.choose(
        sub,
        plans,
        { plan, billingCycle: dto.billingCycle },
        people,
      );
      if (choice.action === 'ask') throw new BadRequestException(choice.why);
      if (choice.action !== 'later') {
        throw new BadRequestException(
          choice.action === 'current'
            ? `You’re already on ${plan.name}.`
            : `Moving to ${plan.name} has to be paid for first.`,
        );
      }
      await tx
        .update(companySubscriptions)
        .set({
          nextPlanId: plan.id,
          nextBillingCycle: dto.billingCycle,
          nextChangeAt: choice.from,
          nextChangeReason: dto.reason ?? null,
          updatedAt: new Date(),
        })
        .where(eq(companySubscriptions.companyId, companyId));
      return choice.from;
    });
    await this.cache.bumpCompanyVersion(companyId);
    await this.audit.logAction({
      action: 'update',
      entity: 'billing',
      userId: user.id,
      details: `Moving to ${plan.name} on ${longDay(from)}`,
      changes: dto,
    });
    return { planName: plan.name, from };
  }

  async cancelChange(user: User) {
    await this.assertCanPay(user);
    const { companyId } = user;
    await this.db.transaction(async (tx) => {
      const sub = await this.lock(tx, companyId);
      if (!sub.nextChangeAt || sub.nextChangeAt <= new Date()) {
        throw new BadRequestException('There’s no change to cancel.');
      }
      if (!hasUnpaidChange(sub)) {
        throw new BadRequestException(
          'You’ve already paid for this change, so write to us to undo it.',
        );
      }
      await tx
        .update(companySubscriptions)
        .set({
          nextPlanId: null,
          nextBillingCycle: null,
          nextChangeAt: null,
          nextChangeReason: null,
          updatedAt: new Date(),
        })
        .where(eq(companySubscriptions.companyId, companyId));
    });
    await this.cache.bumpCompanyVersion(companyId);
    await this.audit.logAction({
      action: 'update',
      entity: 'billing',
      userId: user.id,
      details: 'Cancelled a change of plan',
    });
  }

  // ---- Lists and receipts ----

  private view(payment: BillingPayment) {
    return {
      id: payment.id,
      reference: payment.reference,
      receiptNumber: payment.receiptNumber,
      kind: payment.kind,
      status: payment.status,
      method: payment.method,
      planName: payment.planName,
      billingCycle: payment.billingCycle,
      people: payment.people,
      lines: payment.lines,
      amountNGN: payment.amountNGN,
      creditNGN: payment.creditNGN,
      periodStart: payment.periodStart,
      periodEnd: payment.periodEnd,
      startsOn: payment.planFrom,
      paidWith: payment.paidWith,
      failureReason: payment.failureReason,
      receiptEmail: payment.receiptEmail,
      paidAt: payment.paidAt,
      createdAt: payment.createdAt,
    };
  }

  async statusOf(companyId: string, reference: string) {
    return this.view(await this.byReference(companyId, reference));
  }

  /** What was paid, what the bank turned down, and a transfer still awaited. */
  async history(companyId: string) {
    const rows = await this.db
      .select()
      .from(billingPayments)
      .where(
        and(
          eq(billingPayments.companyId, companyId),
          ne(billingPayments.status, 'closed'),
          or(
            ne(billingPayments.status, 'pending'),
            eq(billingPayments.method, 'transfer'),
            isNotNull(billingPayments.paidWith),
          ),
        ),
      )
      .orderBy(desc(billingPayments.createdAt))
      .limit(500)
      .execute();
    return rows.map((row) => this.view(row));
  }

  async receipt(companyId: string, id: string) {
    const [payment] = await this.db
      .select()
      .from(billingPayments)
      .where(
        and(
          eq(billingPayments.companyId, companyId),
          eq(billingPayments.id, id),
          eq(billingPayments.status, 'paid'),
        ),
      );
    if (!payment) throw new NotFoundException('Receipt not found.');
    return {
      ...this.view(payment),
      billTo: payment.billTo,
      from: {
        name: this.config.get<string>('BILLING_SELLER_NAME') ?? 'CentaHR',
        address: this.config.get<string>('BILLING_SELLER_ADDRESS') ?? null,
        taxId: this.config.get<string>('BILLING_SELLER_TAX_ID') ?? null,
        email: this.subscriptions.replyTo(),
      },
    };
  }

  // ---- Platform admin ----

  /**
   * A transfer into our own account has arrived: starts the next period.
   * Works without a bill, for deals agreed by email.
   */
  async recordPayment(companyId: string, dto: RecordPaymentDto) {
    await this.subscriptions.ensureRow(companyId);
    const [plans, people] = await Promise.all([
      this.subscriptions.plans(),
      this.subscriptions.activeEmployees(companyId),
    ]);
    const now = new Date();
    const paid = await this.db.transaction(async (tx) => {
      const sub = await this.lock(tx, companyId);
      const plan = plans.find((p) =>
        dto.planKey
          ? p.key === dto.planKey
          : p.id === (sub.nextPlanId ?? sub.planId),
      );
      if (!plan) {
        throw new BadRequestException(`There's no plan called ${dto.planKey}.`);
      }
      const billingCycle =
        dto.billingCycle ?? sub.nextBillingCycle ?? sub.billingCycle;
      const agreed =
        dto.amountNGN !== undefined ? dto.amountNGN : sub.amountNGN;
      const amountNGN =
        amountDue({ amountNGN: agreed, billingCycle }, plan, people) ?? 0;
      const { start, end } = nextPeriod(sub, billingCycle, now);
      const trialing = sub.status === 'trialing';
      await tx
        .update(companySubscriptions)
        .set({ amountNGN: agreed })
        .where(eq(companySubscriptions.companyId, companyId));
      await tx
        .update(billingPayments)
        .set({ status: 'closed', updatedAt: now })
        .where(
          and(
            eq(billingPayments.companyId, companyId),
            eq(billingPayments.status, 'pending'),
            eq(billingPayments.method, 'transfer'),
          ),
        );
      const added = await this.addBill(
        tx,
        companyId,
        withVat(
          {
            kind: trialing || !sub.currentPeriodEnd ? 'start' : 'renewal',
            plan,
            billingCycle,
            people,
            lines: [
              {
                label: `${plan.name}, ${longDay(start)} to ${longDay(end)}`,
                note: null,
                amount: amountNGN,
              },
            ],
            amountNGN,
            periodStart: start,
            periodEnd: end,
            startsWhenPaid: false,
            periodValueNGN: amountNGN,
            planFrom: trialing
              ? start
              : dto.planKey
                ? null
                : (sub.nextChangeAt ?? null),
            dueAt: null,
          },
          this.subscriptions.vatPercent(),
          agreed !== null,
        ),
        { method: 'transfer' },
      );
      return this.settle(
        tx,
        added,
        { ...sub, amountNGN: agreed },
        { paidWith: 'Bank transfer', paidAt: now, creditNGN: 0 },
      );
    });
    await this.afterPaying(paid);
    return this.subscriptions.ensureRow(companyId);
  }

  /** The transfer for a bill came into our own account: counts it as paid. */
  async recordTransfer(reference: string) {
    const [payment] = await this.db
      .select()
      .from(billingPayments)
      .where(eq(billingPayments.reference, reference));
    if (!payment)
      throw new NotFoundException('There’s no bill with that reference.');
    if (payment.status === 'paid') return this.view(payment);
    const left =
      payment.amountNGN - Math.max(0, await this.credit(payment.companyId));
    if (left > 0) {
      await this.db
        .insert(billingCredits)
        .values({
          companyId: payment.companyId,
          reference: `bank-${reference}`,
          source: 'transfer',
          amountKobo: left * 100,
        })
        .onConflictDoNothing()
        .execute();
    }
    await this.useCredit(payment.companyId, new Date(), { priceStands: true });
    return this.statusOf(payment.companyId, reference);
  }

  // ---- Scheduled ----

  /** On its due date, a period is paid from credit, or else the saved card. */
  async chargeWhatIsDue(now = new Date()) {
    // Generous edges: the exact day is checked for each one.
    const due = await this.db
      .select({
        companyId: companySubscriptions.companyId,
        autoPay: billingAccounts.autoPay,
      })
      .from(companySubscriptions)
      .leftJoin(
        billingAccounts,
        eq(billingAccounts.companyId, companySubscriptions.companyId),
      )
      .where(
        and(
          inArray(companySubscriptions.status, ['active', 'past_due']),
          lt(
            companySubscriptions.currentPeriodEnd,
            new Date(now.getTime() + DAY_MS),
          ),
          gt(
            companySubscriptions.currentPeriodEnd,
            new Date(now.getTime() - GRACE_DAYS * DAY_MS),
          ),
        ),
      )
      .execute();
    let tried = 0;
    for (const { companyId, autoPay } of due) {
      try {
        if (await this.useCredit(companyId, now)) continue;
        if (!autoPay || !this.paystack.isOn()) continue;
        if (await this.chargeSavedCard(companyId, null, now)) tried++;
      } catch (error) {
        this.logger.error(
          `Renewal failed for ${companyId}: ${(error as Error).message}`,
        );
      }
    }
    return tried;
  }

  /** Looks up payments we never heard back about, and missed transfers. */
  async catchUp(now = new Date()) {
    const daysAgo = (n: number) => new Date(now.getTime() - n * DAY_MS);
    // Never paid. If the money does turn up later, it still counts.
    await this.db
      .update(billingPayments)
      .set({ status: 'closed', updatedAt: now })
      .where(
        and(
          eq(billingPayments.status, 'pending'),
          isNull(billingPayments.paidWith),
          lt(billingPayments.createdAt, daysAgo(TRANSFER_WAIT_DAYS)),
        ),
      )
      .execute();
    if (!this.paystack.isOn()) return;

    const cards = await this.db
      .select()
      .from(billingPayments)
      .where(
        and(
          or(
            this.inFlight,
            and(
              eq(billingPayments.method, 'card'),
              inArray(billingPayments.status, ['pending', 'closed']),
              gt(billingPayments.createdAt, daysAgo(3)),
            ),
          ),
          lt(billingPayments.createdAt, new Date(now.getTime() - 5 * 60_000)),
        ),
      )
      .execute();
    for (const payment of cards) {
      try {
        const charge = await this.paystack.findPayment(payment.reference);
        if (charge?.status === 'success') {
          await this.settleCard(payment.id, charge);
        } else if (payment.status === 'pending' && payment.paidWith) {
          // Paystack never got it, so the card wasn't charged.
          if (!charge) await this.setStatus(payment.id, { status: 'closed' });
          else await this.cardAnswered(payment, charge);
        }
      } catch (error) {
        this.logger.warn(
          `Couldn’t look up ${payment.reference}: ${(error as Error).message}`,
        );
      }
    }

    const waiting = await this.db
      .selectDistinct({
        companyId: billingAccounts.companyId,
        customerId: billingAccounts.paystackCustomerId,
        accountNumber: billingAccounts.accountNumber,
      })
      .from(billingAccounts)
      .innerJoin(
        billingPayments,
        eq(billingPayments.companyId, billingAccounts.companyId),
      )
      .where(
        and(
          isNotNull(billingAccounts.paystackCustomerId),
          eq(billingPayments.status, 'pending'),
          eq(billingPayments.method, 'transfer'),
        ),
      )
      .execute();
    for (const { companyId, customerId, accountNumber } of waiting) {
      try {
        const found = await this.paystack.paymentsFrom(customerId!, daysAgo(3));
        for (const charge of found) {
          if (charge.toAccount !== accountNumber) continue;
          await this.receiveTransfer(companyId, charge);
        }
      } catch (error) {
        this.logger.warn(
          `Couldn’t look up transfers for ${companyId}: ${(error as Error).message}`,
        );
      }
    }
  }
}
