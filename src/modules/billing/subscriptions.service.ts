import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { and, asc, count, eq, inArray, isNull, or } from 'drizzle-orm';
import { format } from 'date-fns';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { companies, companyRoles, employees, users } from 'src/drizzle/schema';
import { CacheService } from 'src/common/cache/cache.service';
import { CURRENT_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';
import { SubscriptionRenewalEmailService } from 'src/modules/notification/services/subscription-renewal-email.service';
import {
  companySubscriptions,
  type BillingCycle,
  type CompanySubscription,
} from './schema/company-subscriptions.schema';
import {
  subscriptionPlans,
  type SubscriptionPlan,
} from './schema/subscription-plans.schema';
import {
  CHARGED_MONTHS,
  CYCLE_LABELS,
  CYCLE_MONTHS,
  TRIAL_DAYS,
  TRIAL_PLAN_KEY,
  amountDue,
  daysUntilDue,
  dueDate,
  isSubscriptionUsable,
  monthlyPrice,
  nextPeriod,
  noticeStage,
  shouldSendRenewalNotice,
} from './subscription-rules';
import {
  CORE_FEATURES,
  DEFAULT_PLANS,
  MODULE_LABELS,
  isPlanModule,
  moduleMissingFromPlan,
  permissionsAllowedByPlan,
} from './plan-modules';
import { UpdateBillingDetailsDto } from './dto/update-billing-details.dto';
import {
  RecordPaymentDto,
  UpdatePlanDto,
  UpdateSubscriptionDto,
} from './dto/platform-subscription.dto';

export type SubscriptionWithPlan = CompanySubscription & {
  plan: SubscriptionPlan;
};

const PLANS_CACHE_KEY = 'billing:plans';

const naira = (amount: number) => `₦${amount.toLocaleString('en-NG')}`;

const employeesLabel = (n: number) =>
  `${n} active employee${n === 1 ? '' : 's'}`;

/**
 * How the amount was worked out, for the renewal email: "40 active
 * employees at ₦1,500 each a month, for 3 months". Null for an agreed
 * amount, or a plan priced by agreement.
 */
export function describeAmount(
  sub: Pick<CompanySubscription, 'amountNGN' | 'billingCycle'>,
  plan: Pick<
    SubscriptionPlan,
    'name' | 'pricePerEmployeeNGN' | 'minimumMonthlyNGN'
  >,
  activeEmployees: number,
): string | null {
  if (sub.amountNGN != null || plan.pricePerEmployeeNGN == null) return null;
  const month = monthlyPrice(plan, activeEmployees) ?? 0;
  const perEmployee = plan.pricePerEmployeeNGN * activeEmployees;
  const base =
    month > perEmployee
      ? `The ${plan.name} plan's minimum of ${naira(month)} a month (${employeesLabel(activeEmployees)})`
      : `${employeesLabel(activeEmployees)} at ${naira(plan.pricePerEmployeeNGN)} each a month`;
  const months = CYCLE_MONTHS[sub.billingCycle];
  const charged = CHARGED_MONTHS[sub.billingCycle];
  if (months === 1) return base;
  const free = months - charged;
  return free > 0
    ? `${base}, for ${months} months with ${free} free`
    : `${base}, for ${months} months`;
}

@Injectable()
export class SubscriptionsService {
  private readonly logger = new Logger(SubscriptionsService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly cache: CacheService,
    private readonly config: ConfigService,
    private readonly renewalEmail: SubscriptionRenewalEmailService,
  ) {}

  /**
   * Enforcement is off until SUBSCRIPTION_GATE=on. Then a lapsed company is
   * read-only, and modules outside its plan are closed.
   */
  gateEnabled() {
    return this.config.get<string>('SUBSCRIPTION_GATE') === 'on';
  }

  // ---- Plans ----

  /** Every plan, cheapest first. */
  async plans(): Promise<SubscriptionPlan[]> {
    return this.cache.getOrSetCache(PLANS_CACHE_KEY, () =>
      this.db
        .select()
        .from(subscriptionPlans)
        .orderBy(asc(subscriptionPlans.rank))
        .execute(),
    );
  }

  /** The plan every company starts on: the cheapest public one. */
  private async startingPlan() {
    let plan = (await this.plans()).find((p) => p.isPublic);
    if (!plan) {
      // A database built from the schema alone has no plans. Add the
      // defaults, so signing up never fails over billing.
      await this.db
        .insert(subscriptionPlans)
        .values(DEFAULT_PLANS.map((p) => ({ ...p, modules: [...p.modules] })))
        .onConflictDoNothing()
        .execute();
      await this.cache.del(PLANS_CACHE_KEY);
      plan = (await this.plans()).find((p) => p.isPublic);
    }
    if (!plan) throw new Error('There are no public subscription plans.');
    return plan;
  }

  /** The plan a trial has: Pro, or the starting plan where there's no Pro. */
  private async trialPlan() {
    const starting = await this.startingPlan();
    return (
      (await this.plans()).find((p) => p.key === TRIAL_PLAN_KEY) ?? starting
    );
  }

  /** During a trial the company has Pro, whatever plan its row names. */
  private async withTrialPlan<T extends SubscriptionWithPlan | null>(
    sub: T,
  ): Promise<T> {
    if (!sub || sub.status !== 'trialing') return sub;
    const plan = (await this.plans()).find((p) => p.key === TRIAL_PLAN_KEY);
    return plan ? { ...sub, plan } : sub;
  }

  private async planByKey(key: string) {
    const plan = (await this.plans()).find((p) => p.key === key);
    if (!plan) throw new BadRequestException(`There's no plan called ${key}.`);
    return plan;
  }

  private describePlan(plan: SubscriptionPlan) {
    return {
      key: plan.key,
      name: plan.name,
      rank: plan.rank,
      pricePerEmployeeNGN: plan.pricePerEmployeeNGN,
      minimumMonthlyNGN: plan.minimumMonthlyNGN,
      modules: plan.modules
        .filter(isPlanModule)
        .map((key) => ({ key, label: MODULE_LABELS[key] })),
    };
  }

  // ---- A company's subscription ----

  private async loadRow(
    companyId: string,
  ): Promise<SubscriptionWithPlan | null> {
    const [row] = await this.db
      .select({ sub: companySubscriptions, plan: subscriptionPlans })
      .from(companySubscriptions)
      .innerJoin(
        subscriptionPlans,
        eq(subscriptionPlans.id, companySubscriptions.planId),
      )
      .where(eq(companySubscriptions.companyId, companyId))
      .limit(1)
      .execute();
    return row ? { ...row.sub, plan: row.plan } : null;
  }

  async forCompany(companyId: string): Promise<SubscriptionWithPlan | null> {
    return this.withTrialPlan(
      await this.cache.getOrSetVersioned(
        companyId,
        ['billing', 'subscription'],
        () => this.loadRow(companyId),
      ),
    );
  }

  /** True when the subscription has lapsed and the gate is on. */
  async isReadOnly(companyId: string): Promise<boolean> {
    if (!this.gateEnabled()) return false;
    return !isSubscriptionUsable(await this.forCompany(companyId));
  }

  /**
   * The modules the company's plan includes, or null when nothing is
   * closed: the gate is off, or the company has no subscription.
   */
  private async planModules(companyId: string) {
    if (!this.gateEnabled()) return null;
    const sub = await this.forCompany(companyId);
    return sub ? sub.plan.modules : null;
  }

  /** A role's permissions, less those of modules outside the plan. */
  async filterPermissions(companyId: string, keys: string[]) {
    const modules = await this.planModules(companyId);
    return modules ? permissionsAllowedByPlan(keys, modules) : keys;
  }

  /**
   * The name of the module that the plan leaves out and that these
   * permissions need, such as "Payroll", or null.
   */
  async moduleMissingFromPlan(companyId: string, keys: string[]) {
    const modules = await this.planModules(companyId);
    const missing = modules ? moduleMissingFromPlan(keys, modules) : null;
    return missing ? MODULE_LABELS[missing] : null;
  }

  /** Who the company pays for: everyone still employed. */
  async activeEmployees(companyId: string): Promise<number> {
    const [row] = await this.db
      .select({ n: count() })
      .from(employees)
      .where(
        and(
          eq(employees.companyId, companyId),
          inArray(employees.employmentStatus, [...CURRENT_EMPLOYMENT_STATUSES]),
        ),
      )
      .execute();
    return Number(row?.n ?? 0);
  }

  /** Gives a new company its trial, on Pro. */
  async startTrial(companyId: string, trialEndsAt?: Date) {
    const plan = await this.trialPlan();
    await this.db
      .insert(companySubscriptions)
      .values({
        companyId,
        planId: plan.id,
        status: 'trialing',
        trialEndsAt:
          trialEndsAt ?? new Date(Date.now() + TRIAL_DAYS * 86_400_000),
      })
      .onConflictDoNothing()
      .execute();
    await this.cache.bumpCompanyVersion(companyId);
  }

  /** Everything the Billing and plan page shows. */
  async summary(companyId: string) {
    const [company] = await this.db
      .select({
        name: companies.name,
        billingEmail: companies.billingEmail,
        billingContactName: companies.billingContactName,
        billingPhone: companies.billingPhone,
        billingAddress: companies.billingAddress,
      })
      .from(companies)
      .where(eq(companies.id, companyId))
      .limit(1)
      .execute();
    if (!company) throw new NotFoundException('Company not found.');

    const [sub, plans, activeEmployees] = await Promise.all([
      this.forCompany(companyId),
      this.plans(),
      this.activeEmployees(companyId),
    ]);
    const due = sub ? dueDate(sub) : null;
    const usable = isSubscriptionUsable(sub);
    return {
      plan: sub ? this.describePlan(sub.plan) : null,
      planName: sub?.plan.name ?? null,
      status: sub?.status ?? null,
      billingCycle: sub?.billingCycle ?? null,
      billingCycleLabel: sub ? CYCLE_LABELS[sub.billingCycle] : null,
      activeEmployees,
      amountNGN: sub ? amountDue(sub, sub.plan, activeEmployees) : null,
      amountIsAgreed: sub?.amountNGN != null,
      trialEndsAt: sub?.trialEndsAt ?? null,
      currentPeriodStart: sub?.currentPeriodStart ?? null,
      currentPeriodEnd: sub?.currentPeriodEnd ?? null,
      dueAt: due,
      daysUntilDue: due
        ? Math.ceil((due.getTime() - Date.now()) / 86_400_000)
        : null,
      usable,
      readOnly: this.gateEnabled() && !usable,
      coreFeatures: CORE_FEATURES,
      // Where to write to change plan.
      contactEmail: this.replyTo(),
      plans: plans
        .filter((p) => p.isPublic || p.id === sub?.planId)
        .map((p) => this.describePlan(p)),
      billing: {
        email: company.billingEmail,
        contactName: company.billingContactName,
        phone: company.billingPhone,
        address: company.billingAddress,
      },
    };
  }

  async updateBillingDetails(companyId: string, dto: UpdateBillingDetailsDto) {
    const patch: Partial<typeof companies.$inferInsert> = {};
    if (dto.billingEmail !== undefined) {
      patch.billingEmail = dto.billingEmail?.toLowerCase() ?? null;
    }
    if (dto.billingContactName !== undefined) {
      patch.billingContactName = dto.billingContactName;
    }
    if (dto.billingPhone !== undefined) patch.billingPhone = dto.billingPhone;
    if (dto.billingAddress !== undefined) {
      patch.billingAddress = dto.billingAddress;
    }
    if (Object.keys(patch).length) {
      await this.db
        .update(companies)
        .set({ ...patch, updatedAt: new Date() })
        .where(eq(companies.id, companyId))
        .execute();
      await this.cache.bumpCompanyVersion(companyId);
    }
    return this.summary(companyId);
  }

  // ---- Platform admin ----

  /** Every company with its subscription, plan and current amount. */
  async listForPlatform() {
    const [rows, headcounts] = await Promise.all([
      this.db
        .select({
          companyId: companies.id,
          companyName: companies.name,
          billingEmail: companies.billingEmail,
          primaryContactEmail: companies.primaryContactEmail,
          subscription: companySubscriptions,
          plan: subscriptionPlans,
        })
        .from(companies)
        .leftJoin(
          companySubscriptions,
          eq(companySubscriptions.companyId, companies.id),
        )
        .leftJoin(
          subscriptionPlans,
          eq(subscriptionPlans.id, companySubscriptions.planId),
        )
        .orderBy(companies.name)
        .execute(),
      this.db
        .select({ companyId: employees.companyId, n: count() })
        .from(employees)
        .where(
          inArray(employees.employmentStatus, [...CURRENT_EMPLOYMENT_STATUSES]),
        )
        .groupBy(employees.companyId)
        .execute(),
    ]);
    const headcountOf = new Map(
      headcounts.map((h) => [h.companyId, Number(h.n)]),
    );
    return rows.map(({ subscription, plan, ...company }) => {
      const activeEmployees = headcountOf.get(company.companyId) ?? 0;
      return {
        ...company,
        subscription,
        plan: plan ? { key: plan.key, name: plan.name } : null,
        activeEmployees,
        amountNGN:
          subscription && plan
            ? amountDue(subscription, plan, activeEmployees)
            : null,
        dueAt: subscription ? dueDate(subscription) : null,
        usable: isSubscriptionUsable(subscription),
      };
    });
  }

  /** The company's subscription, created on the starting plan if missing. */
  private async ensureRow(companyId: string): Promise<SubscriptionWithPlan> {
    const [company] = await this.db
      .select({ id: companies.id })
      .from(companies)
      .where(eq(companies.id, companyId))
      .limit(1)
      .execute();
    if (!company) throw new NotFoundException('Company not found.');
    const plan = await this.startingPlan();
    await this.db
      .insert(companySubscriptions)
      .values({ companyId, planId: plan.id })
      .onConflictDoNothing()
      .execute();
    const row = await this.loadRow(companyId);
    if (!row) throw new NotFoundException('Subscription not found.');
    return row;
  }

  async updateForPlatform(companyId: string, dto: UpdateSubscriptionDto) {
    await this.ensureRow(companyId);
    const patch: Partial<typeof companySubscriptions.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (dto.planKey) patch.planId = (await this.planByKey(dto.planKey)).id;
    if (dto.billingCycle) patch.billingCycle = dto.billingCycle;
    if (dto.amountNGN !== undefined) patch.amountNGN = dto.amountNGN;
    if (dto.status) patch.status = dto.status;
    if (dto.trialEndsAt) {
      patch.trialEndsAt = new Date(dto.trialEndsAt);
      // A new trial end gets its own notices.
      patch.renewalNoticeFor = null;
      patch.renewalNoticeStage = null;
    }
    await this.db
      .update(companySubscriptions)
      .set(patch)
      .where(eq(companySubscriptions.companyId, companyId))
      .execute();
    await this.cache.bumpCompanyVersion(companyId);
    return this.loadRow(companyId);
  }

  /** A transfer has arrived: the company is active for the next period. */
  async recordPayment(companyId: string, dto: RecordPaymentDto) {
    const current = await this.ensureRow(companyId);
    const cycle: BillingCycle = dto.billingCycle ?? current.billingCycle;
    const { start, end } = nextPeriod(current, cycle);
    await this.db
      .update(companySubscriptions)
      .set({
        status: 'active',
        planId: dto.planKey
          ? (await this.planByKey(dto.planKey)).id
          : current.planId,
        billingCycle: cycle,
        amountNGN:
          dto.amountNGN !== undefined ? dto.amountNGN : current.amountNGN,
        currentPeriodStart: start,
        currentPeriodEnd: end,
        renewalNoticeFor: null,
        renewalNoticeStage: null,
        updatedAt: new Date(),
      })
      .where(eq(companySubscriptions.companyId, companyId))
      .execute();
    await this.cache.bumpCompanyVersion(companyId);
    return this.loadRow(companyId);
  }

  /** Every plan, hidden ones included, for the platform admin. */
  async listPlansForPlatform() {
    return this.plans();
  }

  /** Changes a plan's name, price or modules for everyone on it. */
  async updatePlan(key: string, dto: UpdatePlanDto) {
    const plan = await this.planByKey(key);
    const patch: Partial<typeof subscriptionPlans.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (dto.name !== undefined) patch.name = dto.name;
    if (dto.rank !== undefined) patch.rank = dto.rank;
    if (dto.pricePerEmployeeNGN !== undefined) {
      patch.pricePerEmployeeNGN = dto.pricePerEmployeeNGN;
    }
    if (dto.minimumMonthlyNGN !== undefined) {
      patch.minimumMonthlyNGN = dto.minimumMonthlyNGN;
    }
    if (dto.modules !== undefined) patch.modules = [...new Set(dto.modules)];
    if (dto.isPublic !== undefined) patch.isPublic = dto.isPublic;

    const [updated] = await this.db
      .update(subscriptionPlans)
      .set(patch)
      .where(eq(subscriptionPlans.id, plan.id))
      .returning()
      .execute();
    await this.cache.del(PLANS_CACHE_KEY);

    // Each company caches its plan with its subscription.
    const onPlan = await this.db
      .select({ companyId: companySubscriptions.companyId })
      .from(companySubscriptions)
      .where(eq(companySubscriptions.planId, plan.id))
      .execute();
    for (const { companyId } of onPlan) {
      await this.cache.bumpCompanyVersion(companyId);
    }
    return updated;
  }

  // ---- The renewal notice ----

  private replyTo() {
    return this.config.get<string>('BILLING_REPLY_TO') ?? 'billing@centahr.com';
  }

  private bankDetails() {
    const bankName = this.config.get<string>('BILLING_BANK_NAME');
    const accountName = this.config.get<string>('BILLING_ACCOUNT_NAME');
    const accountNumber = this.config.get<string>('BILLING_ACCOUNT_NUMBER');
    if (!bankName || !accountName || !accountNumber) return null;
    return { bankName, accountName, accountNumber };
  }

  /**
   * Notices go to the billing email. Sign-up doesn't ask for one, so without
   * it they go to the company's main contact, and failing that to whoever has
   * run the account longest: the person who signed up, unless they've left.
   */
  private async recipientsFor(companyId: string) {
    const [company] = await this.db
      .select({
        name: companies.name,
        billingEmail: companies.billingEmail,
        billingContactName: companies.billingContactName,
        primaryContactEmail: companies.primaryContactEmail,
        primaryContactName: companies.primaryContactName,
      })
      .from(companies)
      .where(eq(companies.id, companyId))
      .limit(1)
      .execute();
    if (!company) return null;
    if (company.billingEmail) {
      return {
        company,
        to: [company.billingEmail],
        contactName: company.billingContactName,
        isBillingEmail: true,
      };
    }
    if (company.primaryContactEmail) {
      return {
        company,
        to: [company.primaryContactEmail],
        contactName: company.primaryContactName,
        isBillingEmail: false,
      };
    }

    const [admin] = await this.db
      .select({ email: users.email, firstName: users.firstName })
      .from(users)
      .innerJoin(companyRoles, eq(companyRoles.id, users.companyRoleId))
      .leftJoin(employees, eq(employees.userId, users.id))
      .where(
        and(
          eq(users.companyId, companyId),
          eq(users.isVerified, true),
          inArray(companyRoles.name, ['super_admin', 'admin', 'hr_manager']),
          or(
            isNull(employees.id),
            inArray(employees.employmentStatus, [
              ...CURRENT_EMPLOYMENT_STATUSES,
            ]),
          ),
        ),
      )
      .orderBy(asc(users.createdAt))
      .limit(1)
      .execute();
    if (!admin) return null;
    return {
      company,
      to: [admin.email],
      contactName: admin.firstName,
      isBillingEmail: false,
    };
  }

  /**
   * Sends the renewal notice for the company's next due date. Returns false
   * when there's nothing to send or the bank details aren't set up.
   */
  async sendRenewalNotice(companyId: string, opts?: { force?: boolean }) {
    // A trial's notice offers Pro, the plan they've been using.
    const sub = await this.withTrialPlan(await this.ensureRow(companyId));
    const due = dueDate(sub);
    if (!due) {
      throw new BadRequestException(
        'This company has no trial end or paid period to bill for.',
      );
    }
    if (!opts?.force && !shouldSendRenewalNotice(sub)) return false;

    const bank = this.bankDetails();
    if (!bank) {
      this.logger.warn(
        'Renewal notice not sent: set BILLING_BANK_NAME, BILLING_ACCOUNT_NAME and BILLING_ACCOUNT_NUMBER.',
      );
      if (opts?.force) {
        throw new BadRequestException(
          'Set the bank details (BILLING_BANK_NAME, BILLING_ACCOUNT_NAME, BILLING_ACCOUNT_NUMBER) first.',
        );
      }
      return false;
    }

    const recipients = await this.recipientsFor(companyId);
    if (!recipients?.to.length) {
      if (opts?.force) {
        throw new BadRequestException(
          'This company has no billing email, main contact or admin to write to.',
        );
      }
      return false;
    }

    const activeEmployees = await this.activeEmployees(companyId);
    const amount = amountDue(sub, sub.plan, activeEmployees);
    const dashboard = this.config.get<string>('CLIENT_DASHBOARD_URL');
    const props = {
      contactName: recipients.contactName,
      companyName: recipients.company.name,
      isBillingEmail: recipients.isBillingEmail,
      planName: sub.plan.name,
      cycleLabel: CYCLE_LABELS[sub.billingCycle],
      amount: amount != null ? naira(amount) : null,
      amountBasis: describeAmount(sub, sub.plan, activeEmployees),
      dueOn: format(due, 'd MMMM yyyy'),
      daysLeft: daysUntilDue(sub) ?? 0,
      trial: sub.status === 'trialing',
      bank,
      billingUrl: dashboard ? `${dashboard}/settings/billing` : undefined,
      replyTo: this.replyTo(),
    };
    for (const to of recipients.to) {
      await this.renewalEmail.send(to, props);
    }

    await this.db
      .update(companySubscriptions)
      .set({
        renewalNoticeFor: due,
        renewalNoticeStage: noticeStage(sub),
        updatedAt: new Date(),
      })
      .where(eq(companySubscriptions.companyId, companyId))
      .execute();
    await this.cache.bumpCompanyVersion(companyId);
    return true;
  }
}
