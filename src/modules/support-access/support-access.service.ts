import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes } from 'crypto';
import {
  and,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  isNull,
  sql,
} from 'drizzle-orm';

import { CacheService } from 'src/common/cache/cache.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import {
  companies,
  companyRoles,
  platformAdmins,
  platformAuditLogs,
  users,
} from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';
import { AuthService } from 'src/modules/auth/services/auth.service';
import {
  SUPPORT_SESSION_SECONDS,
  TokenGeneratorService,
} from 'src/modules/auth/services/token-generator.service';
import { SupportAccessEmailService } from 'src/modules/notification/services/support-access-email.service';

import { supportAccessGrants } from './schema/support-access-grant.schema';

/** How long the company has to answer. Long, so support needn't ask twice. */
const CONSENT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
/**
 * How long support can work once approved: 3 days a request. Enough for
 * most fixes; longer jobs ask again. The company can end it sooner.
 */
const SESSION_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;
/** A handoff code's life: long enough for a redirect, useless in a log. */
const HANDOFF_TTL_SECONDS = 60;
/**
 * Who can let support in: the HR manager, who support works with day to
 * day, or the super admin where a company has no HR manager.
 */
const CONSENTING_ROLES = ['hr_manager', 'super_admin'];

const handoffKey = (code: string) => `support-access:handoff:${code}`;

export type GrantStatus =
  | 'pending'
  | 'active'
  | 'ended'
  | 'expired'
  | 'denied'
  | 'revoked';

type GrantTimes = {
  revokedAt: Date | null;
  deniedAt: Date | null;
  consentedAt: Date | null;
  sessionExpiresAt: Date | null;
  consentExpiresAt: Date;
};

const formatWhen = (date: Date) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

/**
 * CentaHR support working in a company's account, with its consent.
 *
 * 1. Support finds the company's HR manager (or super admin) and asks,
 *    with a reason.
 * 2. They approve (or decline) from an email.
 * 3. Support starts a session: a 60-second, single-use code goes to the
 *    dashboard, which swaps it server-side for a 30-minute token that acts
 *    as that person and names the operator. The token never passes
 *    through a URL.
 * 4. Every request in the session checks the grant is still live, every
 *    change is audited, and the company's admins can end it from a banner.
 */
@Injectable()
export class SupportAccessService {
  private readonly logger = new Logger(SupportAccessService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly config: ConfigService,
    private readonly email: SupportAccessEmailService,
    private readonly tokens: TokenGeneratorService,
    private readonly auth: AuthService,
    private readonly cache: CacheService,
    private readonly audit: AuditService,
  ) {}

  private hash(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  statusOf(grant: GrantTimes): GrantStatus {
    if (grant.revokedAt) return 'revoked';
    if (grant.deniedAt) return 'denied';
    if (grant.consentedAt) {
      return grant.sessionExpiresAt && grant.sessionExpiresAt > new Date()
        ? 'active'
        : 'ended';
    }
    return grant.consentExpiresAt < new Date() ? 'expired' : 'pending';
  }

  /**
   * People who can approve, by company name or their email: HR managers
   * first, then super admins. One row per person: support picks who gets
   * the email, not a company to guess from.
   */
  async searchAccountHolders(query: string) {
    const q = query.trim();
    if (q.length < 2) return [];
    const like = `%${q}%`;
    return this.db
      .select({
        accountUserId: users.id,
        companyId: companies.id,
        companyName: companies.name,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        role: companyRoles.name,
      })
      .from(users)
      .innerJoin(companies, eq(companies.id, users.companyId))
      .innerJoin(companyRoles, eq(companyRoles.id, users.companyRoleId))
      .where(
        and(
          inArray(companyRoles.name, CONSENTING_ROLES),
          sql`(${companies.name} ILIKE ${like} OR ${users.email} ILIKE ${like})`,
        ),
      )
      .orderBy(
        companies.name,
        sql`CASE WHEN ${companyRoles.name} = 'hr_manager' THEN 0 ELSE 1 END`,
        users.email,
      )
      .limit(25)
      .execute();
  }

  /** Emails the chosen person a request. Grants nothing until they approve. */
  async requestAccess(params: {
    accountUserId: string;
    admin: {
      id: string;
      email: string;
      firstName: string | null;
      lastName: string | null;
    };
    reason: string;
  }) {
    // Checked now, not trusted from the search: this decides who can let
    // an outsider into the company's HR data.
    const [holder] = await this.db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        companyId: users.companyId,
        companyName: companies.name,
        role: companyRoles.name,
      })
      .from(users)
      .innerJoin(companies, eq(companies.id, users.companyId))
      .innerJoin(companyRoles, eq(companyRoles.id, users.companyRoleId))
      .where(eq(users.id, params.accountUserId))
      .limit(1)
      .execute();
    if (!holder) throw new NotFoundException('That account no longer exists.');
    if (!CONSENTING_ROLES.includes(holder.role)) {
      throw new ForbiddenException(
        "Only a company's HR manager or super admin can approve support access.",
      );
    }

    // The raw token goes in the email only; the table keeps its hash.
    const token = randomBytes(32).toString('hex');
    const now = new Date();
    const [grant] = await this.db
      .insert(supportAccessGrants)
      .values({
        companyId: holder.companyId,
        accountUserId: holder.id,
        requestedByAdminId: params.admin.id,
        reason: params.reason.trim(),
        tokenHash: this.hash(token),
        consentExpiresAt: new Date(now.getTime() + CONSENT_WINDOW_MS),
      })
      .returning()
      .execute();

    await this.platformAudit(params.admin, {
      action: 'request',
      entityId: grant.id,
      details: `Asked ${holder.companyName} for support access`,
      changes: { companyId: holder.companyId, reason: grant.reason },
    });

    // Served by the backend through the dashboard's /backend rewrite: the
    // person asked needn't be signed in to answer, least of all to decline.
    const reviewUrl = `${this.config.get<string>('CLIENT_URL')}/backend/api/support-access?token=${token}`;
    await this.email.sendConsentRequest(holder.email, {
      firstName: holder.firstName || 'there',
      companyName: holder.companyName,
      operatorName: this.nameOf(params.admin),
      reason: grant.reason,
      reviewUrl,
    });

    // The token isn't returned: support must never approve for the company.
    return { id: grant.id, status: 'pending' as const };
  }

  private async findByToken(token: string) {
    const [grant] = token
      ? await this.db
          .select()
          .from(supportAccessGrants)
          .where(eq(supportAccessGrants.tokenHash, this.hash(token)))
          .limit(1)
          .execute()
      : [];
    if (!grant) throw new NotFoundException('This link is not valid.');
    return grant;
  }

  /** What the review page shows. Thin: anyone with the link can read it. */
  async describeForConsent(token: string) {
    const grant = await this.findByToken(token);
    const [row] = await this.db
      .select({
        companyName: companies.name,
        firstName: platformAdmins.firstName,
        lastName: platformAdmins.lastName,
      })
      .from(companies)
      .innerJoin(
        platformAdmins,
        eq(platformAdmins.id, grant.requestedByAdminId),
      )
      .where(eq(companies.id, grant.companyId))
      .limit(1)
      .execute();
    return {
      reason: grant.reason,
      companyName: row?.companyName ?? 'your company',
      operatorName: this.nameOf(row ?? {}),
      status: this.statusOf(grant),
    };
  }

  async approve(token: string) {
    const grant = await this.findByToken(token);
    const status = this.statusOf(grant);
    if (status !== 'pending') {
      throw new BadRequestException(
        status === 'expired'
          ? 'This request has expired. Ask CentaHR support to send a new one.'
          : 'This request has already been answered.',
      );
    }
    const now = new Date();
    const [updated] = await this.db
      .update(supportAccessGrants)
      .set({
        consentedAt: now,
        sessionExpiresAt: new Date(now.getTime() + SESSION_WINDOW_MS),
        updatedAt: now,
      })
      .where(eq(supportAccessGrants.id, grant.id))
      .returning()
      .execute();

    await this.audit.logAction({
      action: 'approve',
      entity: 'support_access',
      entityId: grant.id,
      userId: grant.accountUserId,
      details: 'Approved CentaHR support access',
      changes: { reason: grant.reason, until: updated.sessionExpiresAt },
    });
    await this.tellRequester(updated, true);
    return { status: 'approved' as const, until: updated.sessionExpiresAt };
  }

  async deny(token: string) {
    const grant = await this.findByToken(token);
    if (this.statusOf(grant) !== 'pending') {
      throw new BadRequestException('This request has already been answered.');
    }
    await this.db
      .update(supportAccessGrants)
      .set({ deniedAt: new Date(), updatedAt: new Date() })
      .where(eq(supportAccessGrants.id, grant.id))
      .execute();
    await this.audit.logAction({
      action: 'deny',
      entity: 'support_access',
      entityId: grant.id,
      userId: grant.accountUserId,
      details: 'Declined CentaHR support access',
    });
    await this.tellRequester(grant, false);
    return { status: 'denied' as const };
  }

  /** The company ends an approved grant. Takes effect on support's next request. */
  async revoke(
    grantId: string,
    companyId: string,
    actor: { id: string; ip?: string },
  ) {
    const [grant] = await this.db
      .select()
      .from(supportAccessGrants)
      .where(
        and(
          eq(supportAccessGrants.id, grantId),
          eq(supportAccessGrants.companyId, companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!grant) throw new NotFoundException('Support access not found.');
    if (grant.revokedAt || grant.deniedAt)
      return { status: this.statusOf(grant) };

    await this.db
      .update(supportAccessGrants)
      .set({ revokedAt: new Date(), updatedAt: new Date() })
      .where(eq(supportAccessGrants.id, grant.id))
      .execute();
    await this.audit.logAction({
      action: 'revoke',
      entity: 'support_access',
      entityId: grant.id,
      userId: actor.id,
      ipAddress: actor.ip,
      details: 'Ended CentaHR support access',
    });
    return { status: 'revoked' as const };
  }

  /** The live grant, if any: what the banner in the dashboard reads. */
  async findActiveGrant(companyId: string) {
    const [grant] = await this.db
      .select({
        id: supportAccessGrants.id,
        reason: supportAccessGrants.reason,
        consentedAt: supportAccessGrants.consentedAt,
        sessionExpiresAt: supportAccessGrants.sessionExpiresAt,
        firstName: platformAdmins.firstName,
        lastName: platformAdmins.lastName,
      })
      .from(supportAccessGrants)
      .innerJoin(
        platformAdmins,
        eq(platformAdmins.id, supportAccessGrants.requestedByAdminId),
      )
      .where(
        and(
          eq(supportAccessGrants.companyId, companyId),
          isNull(supportAccessGrants.revokedAt),
          isNull(supportAccessGrants.deniedAt),
          isNotNull(supportAccessGrants.consentedAt),
          gt(supportAccessGrants.sessionExpiresAt, new Date()),
        ),
      )
      .orderBy(desc(supportAccessGrants.consentedAt))
      .limit(1)
      .execute();
    if (!grant) return null;
    return {
      id: grant.id,
      reason: grant.reason,
      consentedAt: grant.consentedAt,
      sessionExpiresAt: grant.sessionExpiresAt,
      operatorName: this.nameOf(grant),
    };
  }

  /**
   * Starts a session and returns a one-time code for the dashboard, not
   * the token: a live credential for a company's HR data must not sit in a
   * URL, browser history or a screen recording.
   */
  async createHandoffCode(
    grantId: string,
    admin: { id: string; email: string },
  ) {
    const grant = await this.usableGrant(grantId, admin.id);
    const [holder] = await this.db
      .select({ id: users.id, email: users.email })
      .from(users)
      .where(eq(users.id, grant.accountUserId))
      .limit(1)
      .execute();
    if (!holder) throw new NotFoundException('That account no longer exists.');

    const accessToken = await this.tokens.generateSupportToken({
      user: holder,
      actingAdminId: admin.id,
      grantId: grant.id,
    });
    await this.db
      .update(supportAccessGrants)
      .set({ lastResumedAt: new Date(), updatedAt: new Date() })
      .where(eq(supportAccessGrants.id, grant.id))
      .execute();

    const code = randomBytes(24).toString('base64url');
    await this.cache.set(
      handoffKey(code),
      { accessToken, grantId: grant.id },
      { ttlSeconds: HANDOFF_TTL_SECONDS },
    );

    await this.platformAudit(admin, {
      action: 'start_session',
      entityId: grant.id,
      details: 'Started a support session',
      changes: { companyId: grant.companyId },
    });
    await this.audit.logAction({
      action: 'support_session',
      entity: 'support_access',
      entityId: grant.id,
      userId: grant.accountUserId,
      details: `CentaHR support (${admin.email}) started a session`,
    });

    return { code, expiresInSeconds: HANDOFF_TTL_SECONDS };
  }

  /**
   * Swaps a handoff code, once, for a session shaped like a normal sign-in,
   * so support sees exactly what the account holder sees. Called by the
   * dashboard's server, never a browser.
   */
  async redeemHandoffCode(code: string) {
    const key = handoffKey(code);
    const payload = await this.cache.get<{
      accessToken: string;
      grantId: string;
    }>(key);
    if (!payload) {
      throw new ForbiddenException(
        'This link has already been used or has expired.',
      );
    }
    // Deleted before use: of two requests racing on one code, one wins.
    await this.cache.del(key);

    // Checked again: the company may have ended it in the last minute.
    const [grant] = await this.db
      .select({
        id: supportAccessGrants.id,
        accountUserId: supportAccessGrants.accountUserId,
        revokedAt: supportAccessGrants.revokedAt,
        deniedAt: supportAccessGrants.deniedAt,
        consentedAt: supportAccessGrants.consentedAt,
        sessionExpiresAt: supportAccessGrants.sessionExpiresAt,
        consentExpiresAt: supportAccessGrants.consentExpiresAt,
        companyName: companies.name,
        firstName: platformAdmins.firstName,
        lastName: platformAdmins.lastName,
      })
      .from(supportAccessGrants)
      .innerJoin(companies, eq(companies.id, supportAccessGrants.companyId))
      .innerJoin(
        platformAdmins,
        eq(platformAdmins.id, supportAccessGrants.requestedByAdminId),
      )
      .where(eq(supportAccessGrants.id, payload.grantId))
      .limit(1)
      .execute();
    if (!grant || this.statusOf(grant) !== 'active') {
      throw new ForbiddenException('This support session has ended.');
    }

    const session = await this.auth.sessionFor(grant.accountUserId, {
      accessToken: payload.accessToken,
      // Never renewable: support starts a new session from the support app.
      refreshToken: null,
      expiresIn: SUPPORT_SESSION_SECONDS,
    });
    return {
      ...session,
      support: {
        grantId: grant.id,
        companyName: grant.companyName,
        operatorName: this.nameOf(grant),
        endsAt: new Date(Date.now() + SUPPORT_SESSION_SECONDS * 1000),
        accessUntil: grant.sessionExpiresAt,
      },
    };
  }

  /** Everything this operator has asked for, newest first. */
  async listForOperator(adminId: string) {
    const rows = await this.db
      .select({
        id: supportAccessGrants.id,
        reason: supportAccessGrants.reason,
        createdAt: supportAccessGrants.createdAt,
        consentedAt: supportAccessGrants.consentedAt,
        sessionExpiresAt: supportAccessGrants.sessionExpiresAt,
        consentExpiresAt: supportAccessGrants.consentExpiresAt,
        deniedAt: supportAccessGrants.deniedAt,
        revokedAt: supportAccessGrants.revokedAt,
        companyName: companies.name,
        accountEmail: users.email,
      })
      .from(supportAccessGrants)
      .innerJoin(companies, eq(companies.id, supportAccessGrants.companyId))
      .innerJoin(users, eq(users.id, supportAccessGrants.accountUserId))
      .where(eq(supportAccessGrants.requestedByAdminId, adminId))
      .orderBy(desc(supportAccessGrants.createdAt))
      .limit(50)
      .execute();
    return rows.map((row) => ({
      id: row.id,
      reason: row.reason,
      companyName: row.companyName,
      accountEmail: row.accountEmail,
      requestedAt: row.createdAt,
      sessionExpiresAt: row.sessionExpiresAt,
      status: this.statusOf(row),
    }));
  }

  /** A company's history: what support asked for, when, and how it ended. */
  async listForCompany(companyId: string) {
    const rows = await this.db
      .select({
        id: supportAccessGrants.id,
        reason: supportAccessGrants.reason,
        createdAt: supportAccessGrants.createdAt,
        consentedAt: supportAccessGrants.consentedAt,
        sessionExpiresAt: supportAccessGrants.sessionExpiresAt,
        consentExpiresAt: supportAccessGrants.consentExpiresAt,
        deniedAt: supportAccessGrants.deniedAt,
        revokedAt: supportAccessGrants.revokedAt,
        firstName: platformAdmins.firstName,
        lastName: platformAdmins.lastName,
      })
      .from(supportAccessGrants)
      .innerJoin(
        platformAdmins,
        eq(platformAdmins.id, supportAccessGrants.requestedByAdminId),
      )
      .where(eq(supportAccessGrants.companyId, companyId))
      .orderBy(desc(supportAccessGrants.createdAt))
      .limit(50)
      .execute();
    return rows.map((row) => ({
      id: row.id,
      reason: row.reason,
      operatorName: this.nameOf(row),
      requestedAt: row.createdAt,
      consentedAt: row.consentedAt,
      sessionExpiresAt: row.sessionExpiresAt,
      status: this.statusOf(row),
    }));
  }

  /**
   * Records a change made during a support session, on both sides: in the
   * company's audit log, against the account it was made as, and in the
   * platform's, against the operator who made it.
   */
  async recordSessionChange(params: {
    userId: string;
    adminId: string;
    grantId?: string;
    method: string;
    path: string;
    ip?: string;
  }) {
    const [admin] = await this.db
      .select({ id: platformAdmins.id, email: platformAdmins.email })
      .from(platformAdmins)
      .where(eq(platformAdmins.id, params.adminId))
      .limit(1)
      .execute();
    const what = `${params.method} ${params.path}`;
    await this.audit.logAction({
      action: 'support_change',
      entity: 'support_access',
      entityId: params.grantId,
      userId: params.userId,
      ipAddress: params.ip,
      details: `CentaHR support (${admin?.email ?? 'unknown'}): ${what}`,
    });
    if (admin) {
      await this.platformAudit(admin, {
        action: 'support_change',
        entityId: params.grantId,
        details: what,
        ipAddress: params.ip,
      });
    }
  }

  /** A grant this operator may start a session on, or why not. */
  private async usableGrant(grantId: string, adminId: string) {
    const [grant] = await this.db
      .select()
      .from(supportAccessGrants)
      .where(eq(supportAccessGrants.id, grantId))
      .limit(1)
      .execute();
    if (!grant) throw new NotFoundException('Support access not found.');
    const status = this.statusOf(grant);
    if (status !== 'active') {
      throw new ForbiddenException(
        status === 'pending'
          ? "The company hasn't approved this request yet."
          : status === 'revoked'
            ? 'The company ended this access.'
            : status === 'denied'
              ? 'The company declined this request.'
              : 'This access has ended. Ask again.',
      );
    }
    // A colleague's approval isn't yours: the audit trail must name whoever acts.
    if (grant.requestedByAdminId !== adminId) {
      throw new ForbiddenException(
        'This access was granted to someone else in support.',
      );
    }
    return grant;
  }

  /** Tells the operator what the company decided. Never throws. */
  private async tellRequester(
    grant: typeof supportAccessGrants.$inferSelect,
    approved: boolean,
  ) {
    try {
      const [row] = await this.db
        .select({
          email: platformAdmins.email,
          firstName: platformAdmins.firstName,
          companyName: companies.name,
        })
        .from(platformAdmins)
        .innerJoin(companies, eq(companies.id, grant.companyId))
        .where(eq(platformAdmins.id, grant.requestedByAdminId))
        .limit(1)
        .execute();
      if (!row) return;
      await this.email.sendDecision(row.email, {
        operatorName: row.firstName || 'there',
        companyName: row.companyName,
        reason: grant.reason,
        approved,
        until: grant.sessionExpiresAt
          ? formatWhen(grant.sessionExpiresAt)
          : undefined,
      });
    } catch (error) {
      this.logger.error('Could not tell support about the decision', error);
    }
  }

  private async platformAudit(
    admin: { id: string; email: string },
    entry: {
      action: string;
      entityId?: string;
      details: string;
      changes?: Record<string, unknown>;
      ipAddress?: string;
    },
  ) {
    await this.db
      .insert(platformAuditLogs)
      .values({
        adminId: admin.id,
        adminEmail: admin.email,
        action: entry.action,
        entity: 'support_access',
        entityId: entry.entityId,
        details: entry.details,
        changes: entry.changes,
        ipAddress: entry.ipAddress,
      })
      .execute();
  }

  private nameOf(person: {
    firstName?: string | null;
    lastName?: string | null;
  }) {
    return (
      [person.firstName, person.lastName].filter(Boolean).join(' ') ||
      'CentaHR support'
    );
  }
}
