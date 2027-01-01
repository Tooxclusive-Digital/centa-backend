import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { alias } from 'drizzle-orm/pg-core';
import { and, desc, eq, gt, inArray, isNotNull, isNull } from 'drizzle-orm';

import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import {
  companyLocations,
  companyRoles,
  departments,
  employees,
  jobRoles,
  termination_sessions,
  users,
} from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';
import { LEAVER_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';
import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';

import {
  ConnectionsService,
  summarise,
  type Connection,
} from '../connections/connections.service';
import { DEFAULT_TIME_ZONE } from '../integration-keys';
import { IntegrationsConfig } from '../integrations.config';
import {
  createOAuthState,
  InvalidOAuthStateError,
  readOAuthState,
} from '../oauth/oauth-state';
import { ProviderError } from '../providers/provider-error';
import {
  FINAL_CODES,
  isFinal,
  SalesCentaClient,
  type SalesCentaUser,
} from '../providers/salescenta/salescenta.client';
import {
  integrationOutbox,
  salescentaChoices,
  salescentaLinks,
  salescentaPrompts,
  salescentaRolePatterns,
} from '../schema/salescenta.schema';
import { IntegrationOutbox, OUTBOX_ATTEMPTS } from './outbox.service';
import {
  matchPeople,
  suggestFor,
  type HrPerson,
  type KnownOutcome,
  type Suggestion,
} from './suggestions';
import { TrackJob } from 'src/common/jobs/track-job';

const PROVIDER = 'salescenta';
const LEAVERS = LEAVER_EMPLOYMENT_STATUSES as readonly string[];

export type CallbackResult = {
  ok: boolean;
  provider: string;
  message: string;
  returnTo: string | null;
};

type Link = typeof salescentaLinks.$inferSelect;

const fullName = (p: { firstName: string | null; lastName: string | null }) =>
  `${p.firstName ?? ''} ${p.lastName ?? ''}`.trim();

const longDate = (date: string | Date) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: DEFAULT_TIME_ZONE,
  }).format(new Date(date));

/**
 * CentaHR's side of Phase 2 (workspace/docs/unification): CentaHR decides
 * who works here, SalesCenta what they can do there. Connect once, match
 * people, give access at hire, end it (and hand over their deals) when they
 * leave, and keep it right every night.
 */
@Injectable()
export class SalesCentaService {
  private readonly logger = new Logger(SalesCentaService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly config: IntegrationsConfig,
    private readonly connections: ConnectionsService,
    private readonly client: SalesCentaClient,
    private readonly outbox: IntegrationOutbox,
    private readonly scope: TeamScopeService,
    private readonly audit: AuditService,
    private readonly push: PushNotificationService,
    private readonly pusher: PusherService,
  ) {}

  // ------------------------------------------------------------ plumbing

  private app() {
    const app = this.config.salescenta;
    if (!app) {
      throw new BadRequestException(
        this.config.comingSoon.has('salescenta')
          ? 'SalesCenta is coming soon.'
          : "SalesCenta isn't set up on this server yet.",
      );
    }
    return app;
  }

  private async activeConnection(companyId: string) {
    const connection = await this.connections.company(companyId, PROVIDER);
    return connection?.status === 'active' ? connection : null;
  }

  private async requireConnection(companyId: string) {
    const connection = await this.activeConnection(companyId);
    if (!connection) {
      throw new BadRequestException('Connect SalesCenta first.');
    }
    return { connection, key: await this.connections.accessToken(connection) };
  }

  /** A revoked key marks the connection; anything else is passed on. */
  private async guard<T>(connection: Connection, run: () => Promise<T>) {
    try {
      return await run();
    } catch (error) {
      if (error instanceof ProviderError && error.reconnect) {
        await this.connections.markNeedsReconnect(connection, error.message);
      }
      throw error;
    }
  }

  /** SalesCenta's staff, stores and roles, for the screens HR uses. */
  private async catalogue(companyId: string) {
    const { connection, key, value } = await this.read(companyId, (app, key) =>
      Promise.all([
        this.client.staff(app, key),
        this.client.stores(app, key),
        this.client.roles(app, key),
      ]),
    );
    const [staff, stores, roles] = value;
    return { connection, key, staff, stores, roles };
  }

  /**
   * For screens outside Integrations (hire form, bulk upload, profile):
   * whether to ask about SalesCenta at all, and the stores and roles to
   * name. Not connected asks nothing and calls nobody.
   */
  async options(user: User) {
    const connection = this.config.salescenta
      ? await this.activeConnection(user.companyId)
      : null;
    if (!connection) return { connected: false, stores: [], roles: [] };
    const { value } = await this.read(user.companyId, (app, key) =>
      Promise.all([this.client.stores(app, key), this.client.roles(app, key)]),
    );
    const [stores, roles] = value;
    return { connected: true, stores, roles };
  }

  /** Reads from SalesCenta, turning its failures into what HR can act on. */
  private async read<T>(
    companyId: string,
    fetch: (
      app: NonNullable<IntegrationsConfig['salescenta']>,
      key: string,
    ) => Promise<T>,
  ) {
    const { connection, key } = await this.requireConnection(companyId);
    const app = this.app();
    try {
      const value = await this.guard(connection, () => fetch(app, key));
      return { connection, key, value };
    } catch (error) {
      if (!(error instanceof ProviderError)) throw error;
      this.logger.warn(`SalesCenta read failed: ${error.message}`);
      if (error.reconnect) {
        throw new BadRequestException(
          'SalesCenta needs reconnecting. Reconnect it in Settings > Integrations.',
        );
      }
      throw new ServiceUnavailableException(
        "SalesCenta couldn't be reached. Please try again in a minute.",
      );
    }
  }

  /** CentaHR people with what suggestions need: job, office, manager. */
  private async people(companyId: string, employeeIds?: string[]) {
    const manager = alias(employees, 'manager');
    const rows = await this.db
      .select({
        employeeId: employees.id,
        email: employees.email,
        firstName: employees.firstName,
        lastName: employees.lastName,
        status: employees.employmentStatus,
        jobRoleId: employees.jobRoleId,
        jobRoleTitle: jobRoles.title,
        departmentName: departments.name,
        locationId: employees.locationId,
        locationName: companyLocations.name,
        managerId: employees.managerId,
        managerFirst: manager.firstName,
        managerLast: manager.lastName,
      })
      .from(employees)
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .leftJoin(companyLocations, eq(companyLocations.id, employees.locationId))
      // `employees` refers to itself (managerId), so its alias is untyped.
      .leftJoin(manager as any, eq(manager.id, employees.managerId))
      .where(
        and(
          eq(employees.companyId, companyId),
          ...(employeeIds ? [inArray(employees.id, employeeIds)] : []),
        ),
      )
      .execute();
    return rows.map(
      (r): HrPerson => ({
        employeeId: r.employeeId,
        email: r.email,
        firstName: r.firstName,
        lastName: r.lastName,
        current: !LEAVERS.includes(String(r.status ?? '')),
        jobRoleId: r.jobRoleId,
        jobRoleTitle: r.jobRoleTitle,
        departmentName: r.departmentName,
        locationId: r.locationId,
        locationName: r.locationName,
        managerId: r.managerId,
        managerName: r.managerFirst
          ? fullName({ firstName: r.managerFirst, lastName: r.managerLast })
          : null,
      }),
    );
  }

  private activeLinks(companyId: string) {
    return this.db
      .select()
      .from(salescentaLinks)
      .where(
        and(
          eq(salescentaLinks.companyId, companyId),
          isNull(salescentaLinks.endedAt),
        ),
      )
      .execute();
  }

  /** What's known: colleagues on SalesCenta (links) and "no access" choices. */
  private async known(companyId: string, people: HrPerson[]) {
    const byId = new Map(people.map((p) => [p.employeeId, p]));
    const [links, choices, patterns] = await Promise.all([
      this.activeLinks(companyId),
      this.db
        .select()
        .from(salescentaChoices)
        .where(eq(salescentaChoices.companyId, companyId))
        .execute(),
      this.db
        .select({
          jobRoleId: salescentaRolePatterns.jobRoleId,
          roleName: salescentaRolePatterns.roleName,
        })
        .from(salescentaRolePatterns)
        .where(eq(salescentaRolePatterns.companyId, companyId))
        .execute(),
    ]);
    const linked = new Set(links.map((l) => l.employeeId));
    const outcome = (
      employeeId: string,
      roleName: string | null,
      storeIds: string[],
      allStores = false,
    ): KnownOutcome | null => {
      const p = byId.get(employeeId);
      return p
        ? {
            employeeId,
            jobRoleId: p.jobRoleId,
            locationId: p.locationId,
            managerId: p.managerId,
            roleName,
            storeIds,
            allStores,
          }
        : null;
    };
    const known = [
      ...links.map((l) =>
        outcome(l.employeeId, l.roleName, l.storeIds, l.allStores),
      ),
      ...choices
        .filter((c) => c.roleName === null && !linked.has(c.employeeId))
        .map((c) => outcome(c.employeeId, null, [])),
    ].filter((k): k is KnownOutcome => k !== null);
    return { known, patterns, links };
  }

  // ------------------------------------------------------------- connect

  connectUrl(user: User, returnTo?: string) {
    const app = this.app();
    const safeReturn = (() => {
      try {
        const url = new URL(returnTo ?? '');
        return this.config.appOrigins.includes(url.origin)
          ? url.toString()
          : null;
      } catch {
        return null;
      }
    })();
    const state = createOAuthState(this.config.requireStateSecret(), {
      provider: PROVIDER,
      companyId: user.companyId,
      userId: user.id,
      returnTo: safeReturn,
    });
    return { url: this.client.authUrl(app, state) };
  }

  async callback(
    query: { code?: string; state?: string; error?: string },
    ip?: string,
  ): Promise<CallbackResult> {
    let returnTo: string | null = null;
    try {
      const state = readOAuthState(
        this.config.requireStateSecret(),
        query.state,
        PROVIDER,
      );
      returnTo = state.returnTo;
      if (query.error || !query.code) {
        return {
          ok: false,
          provider: PROVIDER,
          returnTo,
          message:
            query.error === 'access_denied'
              ? "SalesCenta wasn't connected: the request was declined."
              : "SalesCenta didn't finish connecting. Please try again.",
        };
      }
      const result = await this.client.exchangeCode(this.app(), query.code);
      await this.connections.save({
        companyId: state.companyId,
        userId: null,
        provider: PROVIDER,
        tokens: {
          accessToken: result.connectionKey,
          refreshToken: null,
          expiresAt: null,
          scopes: null,
        },
        accountId: result.company.id,
        accountLabel: result.company.name,
        connectedBy: state.userId,
        ip,
      });
      return {
        ok: true,
        provider: PROVIDER,
        returnTo,
        message: `Connected to ${result.company.name} on SalesCenta. You can close this tab.`,
      };
    } catch (error) {
      this.logger.warn(
        `SalesCenta callback failed: ${(error as Error)?.message}`,
      );
      return {
        ok: false,
        provider: PROVIDER,
        returnTo,
        message:
          error instanceof InvalidOAuthStateError
            ? 'This link has expired. Go back to CentaHR and try again.'
            : "SalesCenta couldn't be connected. Please try again.",
      };
    }
  }

  async disconnect(user: User, ip?: string) {
    const connection = await this.connections.company(user.companyId, PROVIDER);
    if (!connection) throw new NotFoundException('SalesCenta is not connected');
    const app = this.config.salescenta;
    try {
      const key = await this.connections.accessToken(connection);
      if (app) await this.client.disconnect(app, key);
    } catch {
      // A key that no longer works: delete it here anyway.
    }
    await this.connections.remove(connection, { userId: user.id, ip });
    return { disconnected: true };
  }

  // -------------------------------------------------------------- status

  async status(user: User) {
    const connection = await this.connections.company(user.companyId, PROVIDER);
    const [links, failed, pending, prompts] = await Promise.all([
      this.activeLinks(user.companyId),
      this.db
        .select({
          id: integrationOutbox.id,
          kind: integrationOutbox.kind,
          employeeId: integrationOutbox.employeeId,
          error: integrationOutbox.lastError,
          at: integrationOutbox.createdAt,
          firstName: employees.firstName,
          lastName: employees.lastName,
        })
        .from(integrationOutbox)
        .leftJoin(employees, eq(employees.id, integrationOutbox.employeeId))
        .where(
          and(
            eq(integrationOutbox.companyId, user.companyId),
            eq(integrationOutbox.provider, PROVIDER),
            eq(integrationOutbox.status, 'failed'),
            gt(
              integrationOutbox.createdAt,
              new Date(Date.now() - 30 * 86_400_000),
            ),
          ),
        )
        .orderBy(desc(integrationOutbox.createdAt))
        .limit(10)
        .execute(),
      this.db
        .select({ id: integrationOutbox.id })
        .from(integrationOutbox)
        .where(
          and(
            eq(integrationOutbox.companyId, user.companyId),
            eq(integrationOutbox.provider, PROVIDER),
            eq(integrationOutbox.status, 'pending'),
          ),
        )
        .execute(),
      this.openPrompts(user.companyId),
    ]);
    return {
      connection: connection ? summarise(connection) : null,
      linkedPeople: links.length,
      pendingChanges: pending.length,
      failedChanges: failed.map((f) => ({
        id: f.id,
        kind: f.kind,
        employeeId: f.employeeId,
        name: f.firstName ? fullName(f) : null,
        error: f.error,
        at: f.at,
      })),
      openPrompts: prompts.length,
    };
  }

  // ------------------------------------------------------------ matching

  /** "14 people work in both", the odd ones, and "who else will use SalesCenta?" */
  async matches(user: User) {
    const { staff, stores, roles } = await this.catalogue(user.companyId);
    const people = await this.people(user.companyId);
    const { known, patterns, links } = await this.known(user.companyId, people);
    const result = matchPeople(people, staff, {
      employeeIds: new Set(links.map((l) => l.employeeId)),
      userIds: new Set(links.map((l) => l.salescentaUserId)),
    });

    const byEmployee = new Map(people.map((p) => [p.employeeId, p]));
    const byUser = new Map(staff.map((u) => [u.userId, u]));
    const describe = (pair: { employeeId: string; userId: string }) => {
      const p = byEmployee.get(pair.employeeId)!;
      const u = byUser.get(pair.userId)!;
      return {
        ...pair,
        name: fullName(p),
        email: p.email,
        jobRoleTitle: p.jobRoleTitle,
        salescentaName: fullName(u),
        salescentaRole: u.role?.displayName ?? u.role?.name ?? null,
        salescentaActive: u.isActive,
      };
    };

    // The people about to be confirmed teach the suggestions too.
    const learning: KnownOutcome[] = [
      ...known,
      ...result.confident.map((pair) => {
        const p = byEmployee.get(pair.employeeId)!;
        const u = byUser.get(pair.userId)!;
        return {
          employeeId: p.employeeId,
          jobRoleId: p.jobRoleId,
          locationId: p.locationId,
          managerId: p.managerId,
          roleName: u.role?.name ?? null,
          storeIds: u.storeIds,
        };
      }),
    ];
    const whoElse = result.hrOnly.map((employeeId) => {
      const p = byEmployee.get(employeeId)!;
      return {
        employeeId,
        name: fullName(p),
        jobRoleTitle: p.jobRoleTitle,
        officeName: p.locationName,
        suggestion: suggestFor(p, { known: learning, patterns, stores, roles }),
      };
    });

    return {
      alreadyLinked: links.length,
      confident: result.confident.map(describe),
      odd: result.odd.map((pair) => ({
        ...describe(pair),
        reason: pair.reason,
      })),
      whoElse,
      stores,
      roles,
    };
  }

  /**
   * Links the confirmed pairs, and switches off people CentaHR says have
   * left but SalesCenta still lets in (each one confirmed by the owner).
   */
  async confirmMatches(
    user: User,
    p: {
      links: { employeeId: string; userId: string }[];
      switchOff?: { employeeId: string; userId: string }[];
    },
  ) {
    const { staff } = await this.catalogue(user.companyId);
    const people = await this.people(user.companyId);
    const byEmployee = new Map(people.map((x) => [x.employeeId, x]));
    const byUser = new Map(staff.map((u) => [u.userId, u]));
    const valid = (pair: { employeeId: string; userId: string }) => {
      const person = byEmployee.get(pair.employeeId);
      const scUser = byUser.get(pair.userId);
      return Boolean(person && scUser && !scUser.isOwner);
    };
    const toLink = [...p.links, ...(p.switchOff ?? [])].filter(valid);
    const toSwitchOff = (p.switchOff ?? []).filter(valid);

    const ids = await this.db.transaction(async (transaction) => {
      const tx = transaction as unknown as db;
      for (const pair of toLink) {
        const u = byUser.get(pair.userId)!;
        await tx
          .insert(salescentaLinks)
          .values({
            companyId: user.companyId,
            employeeId: pair.employeeId,
            salescentaUserId: pair.userId,
            roleName: u.role?.name ?? null,
            storeIds: u.storeIds,
            source: 'matched',
            roleSetByHandAt: u.roleSetByHandAt
              ? new Date(u.roleSetByHandAt)
              : null,
            linkedBy: user.id,
          })
          .onConflictDoNothing()
          .execute();
      }
      const out: string[] = [];
      if (toLink.length) {
        out.push(
          await this.outbox.add(tx, {
            companyId: user.companyId,
            provider: PROVIDER,
            kind: 'links',
            payload: {
              links: toLink.map((pair) => ({
                userId: pair.userId,
                externalId: pair.employeeId,
              })),
            },
          }),
        );
      }
      for (const pair of toSwitchOff) {
        out.push(
          await this.outbox.add(tx, {
            companyId: user.companyId,
            provider: PROVIDER,
            kind: 'staff.offboard',
            employeeId: pair.employeeId,
            payload: {
              userId: pair.userId,
              effectiveAt: new Date().toISOString(),
            },
          }),
        );
      }
      return out;
    });
    await this.outbox.dispatch(...ids);
    await this.audit.logAction({
      action: 'link',
      entity: 'salescenta_links',
      userId: user.id,
      details: `Linked ${toLink.length} people with SalesCenta`,
      changes: { linked: toLink.length, switchedOff: toSwitchOff.length },
    });
    return { linked: toLink.length, switchedOff: toSwitchOff.length };
  }

  // --------------------------------------------------- suggestions, access

  /**
   * For the hire form and the step after a bulk upload: for each person,
   * whether they're already on SalesCenta, and what to suggest.
   */
  async suggestions(user: User, employeeIds: string[]) {
    const { staff, stores, roles } = await this.catalogue(user.companyId);
    const everyone = await this.people(user.companyId);
    const { known, patterns, links } = await this.known(
      user.companyId,
      everyone,
    );
    const wanted = new Set(employeeIds);
    const linked = new Set(links.map((l) => l.employeeId));
    const byEmail = new Map(
      staff.filter((u) => !u.isOwner).map((u) => [u.email.toLowerCase(), u]),
    );
    return {
      people: everyone
        .filter((p) => wanted.has(p.employeeId))
        .map((p) => {
          const existing = byEmail.get(p.email.toLowerCase());
          return {
            employeeId: p.employeeId,
            name: fullName(p),
            jobRoleTitle: p.jobRoleTitle,
            officeName: p.locationName,
            current: p.current,
            status: linked.has(p.employeeId)
              ? ('linked' as const)
              : existing
                ? ('existing' as const)
                : ('new' as const),
            existingUserId: existing?.userId ?? null,
            suggestion: p.current
              ? suggestFor(p, { known, patterns, stores, roles })
              : null,
          };
        }),
      stores,
      roles,
    };
  }

  /**
   * Gives the ticked people access (and records the unticked as "no",
   * which is how CentaHR learns that, say, drivers don't use SalesCenta).
   */
  async grantAccess(
    user: User,
    p: {
      grants: {
        employeeId: string;
        roleName: string;
        storeIds: string[];
        allStores?: boolean;
      }[];
      declined?: string[];
    },
  ) {
    const { stores, roles, staff } = await this.catalogue(user.companyId);
    const people = new Map(
      (await this.people(user.companyId)).map((x) => [x.employeeId, x]),
    );
    const links = new Set(
      (await this.activeLinks(user.companyId)).map((l) => l.employeeId),
    );
    const storeIds = new Set(stores.map((s) => s.id));
    const byEmail = new Map(staff.map((u) => [u.email.toLowerCase(), u]));

    for (const grant of p.grants) {
      const person = people.get(grant.employeeId);
      if (!person || !person.current) {
        throw new BadRequestException(
          'Only current staff can be given access.',
        );
      }
      if (
        !roles.some((r) => r.name === grant.roleName) ||
        grant.roleName === 'owner'
      ) {
        throw new BadRequestException(
          `"${grant.roleName}" isn't a SalesCenta role here.`,
        );
      }
      if (!grant.allStores && grant.storeIds.some((id) => !storeIds.has(id))) {
        throw new BadRequestException(
          'Choose stores from this SalesCenta account.',
        );
      }
      if (byEmail.get(person.email.toLowerCase())?.isOwner) {
        throw new BadRequestException(
          "The SalesCenta account owner isn't changed from CentaHR.",
        );
      }
    }

    const ids = await this.db.transaction(async (transaction) => {
      const tx = transaction as unknown as db;
      const out: string[] = [];
      for (const grant of p.grants) {
        const person = people.get(grant.employeeId)!;
        await this.choose(tx, user, person, grant.roleName);
        if (links.has(grant.employeeId)) continue;
        out.push(
          await this.outbox.add(tx, {
            companyId: user.companyId,
            provider: PROVIDER,
            kind: 'staff.create',
            employeeId: person.employeeId,
            payload: {
              externalId: person.employeeId,
              email: person.email,
              firstName: person.firstName,
              lastName: person.lastName,
              role: grant.roleName,
              // Every store SalesCenta has now; the nightly check adds new ones.
              storeIds: grant.allStores
                ? stores.map((s) => s.id)
                : grant.storeIds,
              allStores: grant.allStores === true,
            },
          }),
        );
      }
      for (const employeeId of p.declined ?? []) {
        const person = people.get(employeeId);
        if (person) await this.choose(tx, user, person, null);
      }
      return out;
    });
    await this.outbox.dispatch(...ids);
    return { queued: ids.length, declined: (p.declined ?? []).length };
  }

  private async choose(
    tx: db,
    user: User,
    person: HrPerson,
    roleName: string | null,
  ) {
    await tx
      .insert(salescentaChoices)
      .values({
        employeeId: person.employeeId,
        companyId: user.companyId,
        jobRoleId: person.jobRoleId,
        roleName,
        chosenBy: user.id,
      })
      .onConflictDoUpdate({
        target: salescentaChoices.employeeId,
        set: {
          jobRoleId: person.jobRoleId,
          roleName,
          chosenBy: user.id,
          chosenAt: new Date(),
        },
      })
      .execute();
  }

  /** One person, for their profile: on SalesCenta or not, and anything waiting. */
  async person(user: User, employeeId: string) {
    const [link] = await this.db
      .select()
      .from(salescentaLinks)
      .where(
        and(
          eq(salescentaLinks.companyId, user.companyId),
          eq(salescentaLinks.employeeId, employeeId),
        ),
      )
      .limit(1)
      .execute();
    const [latest] = await this.db
      .select({
        kind: integrationOutbox.kind,
        status: integrationOutbox.status,
        error: integrationOutbox.lastError,
        result: integrationOutbox.result,
      })
      .from(integrationOutbox)
      .where(
        and(
          eq(integrationOutbox.companyId, user.companyId),
          eq(integrationOutbox.employeeId, employeeId),
          eq(integrationOutbox.provider, PROVIDER),
        ),
      )
      .orderBy(desc(integrationOutbox.createdAt))
      .limit(1)
      .execute();
    const prompts = await this.openPrompts(user.companyId, employeeId);
    return {
      connected: Boolean(await this.activeConnection(user.companyId)),
      link: link
        ? {
            active: !link.endedAt,
            roleName: link.roleName,
            storeIds: link.storeIds,
            allStores: link.allStores,
            linkedAt: link.linkedAt,
            endedAt: link.endedAt,
          }
        : null,
      latestChange: latest ?? null,
      prompts,
    };
  }

  // ------------------------------------------------------------- leaving

  /** Whether anyone here is linked to SalesCenta: a cheap check before a batch. */
  async inUse(companyId: string) {
    const [link] = await this.db
      .select({ id: salescentaLinks.id })
      .from(salescentaLinks)
      .where(
        and(
          eq(salescentaLinks.companyId, companyId),
          isNull(salescentaLinks.endedAt),
        ),
      )
      .limit(1)
      .execute();
    return Boolean(link);
  }

  /** Sends queued changes once the caller's transaction has committed. */
  dispatch(...outboxIds: string[]) {
    return this.outbox.dispatch(...outboxIds);
  }

  /**
   * They've left: queue switching off their SalesCenta access, inside the
   * same transaction as the change in CentaHR. Returns the outbox ID to
   * dispatch once committed, or null if there's nothing to do.
   */
  async queueLeave(tx: db, companyId: string, employeeId: string) {
    const [link] = await tx
      .select()
      .from(salescentaLinks)
      .where(
        and(
          eq(salescentaLinks.employeeId, employeeId),
          isNull(salescentaLinks.endedAt),
        ),
      )
      .limit(1)
      .execute();
    if (!link || link.companyId !== companyId) return null;
    return this.outbox.add(tx, {
      companyId,
      provider: PROVIDER,
      kind: 'staff.offboard',
      employeeId,
      payload: {
        userId: link.salescentaUserId,
        effectiveAt: new Date().toISOString(),
      },
    });
  }

  /**
   * Before an employee record is deleted: the handover is worked out now,
   * since the person (and their reporting line) won't be there later.
   */
  async queueLeaveBeforeDelete(companyId: string, employeeId: string) {
    const id = await this.queueLeave(this.db, companyId, employeeId);
    if (!id) return;
    const handover = await this.handoverFor(companyId, employeeId);
    const [person] = await this.people(companyId, [employeeId]);
    const row = await this.outbox.byId(id);
    if (row) {
      await this.db
        .update(integrationOutbox)
        .set({
          payload: {
            ...row.payload,
            handoverToUserId: handover.salescentaUserId,
            managerEmployeeId: handover.managerEmployeeId,
            name: person ? fullName(person) : null,
          },
        })
        .where(eq(integrationOutbox.id, id))
        .execute();
    }
    await this.outbox.dispatch(id);
  }

  /**
   * Who takes over their deals: the line manager (or the company's default
   * manager), if they're on SalesCenta; otherwise SalesCenta gives them to
   * the account owner.
   */
  private async handoverFor(companyId: string, employeeId: string) {
    const managerUserId = await this.scope.lineManagerUserId(
      companyId,
      employeeId,
    );
    if (!managerUserId)
      return { salescentaUserId: null, managerEmployeeId: null };
    const [manager] = await this.db
      .select({
        employeeId: employees.id,
        salescentaUserId: salescentaLinks.salescentaUserId,
        endedAt: salescentaLinks.endedAt,
      })
      .from(employees)
      .leftJoin(salescentaLinks, eq(salescentaLinks.employeeId, employees.id))
      .where(
        and(
          eq(employees.userId, managerUserId),
          eq(employees.companyId, companyId),
        ),
      )
      .limit(1)
      .execute();
    return {
      salescentaUserId:
        manager && !manager.endedAt ? (manager.salescentaUserId ?? null) : null,
      managerEmployeeId: manager?.employeeId ?? null,
    };
  }

  /**
   * When offboarding starts: the manager hears how much is coming their way,
   * so they can reassign earlier if they like.
   */
  async headsUp(companyId: string, employeeId: string, lastDay: string | Date) {
    try {
      const connection = await this.activeConnection(companyId);
      const app = this.config.salescenta;
      if (!connection || !app) return;
      const [link] = await this.db
        .select()
        .from(salescentaLinks)
        .where(
          and(
            eq(salescentaLinks.employeeId, employeeId),
            isNull(salescentaLinks.endedAt),
          ),
        )
        .limit(1)
        .execute();
      if (!link) return;
      const key = await this.connections.accessToken(connection);
      const work = await this.guard(connection, () =>
        this.client.openWork(app, key, link.salescentaUserId),
      );
      if (!work.openDeals && !work.openFollowUps) return;
      const handover = await this.handoverFor(companyId, employeeId);
      const [person] = await this.people(companyId, [employeeId]);
      if (!handover.managerEmployeeId || !person) return;
      await this.tell(companyId, [handover.managerEmployeeId], {
        title: 'Deals coming your way',
        body: `${fullName(person)}'s ${this.work(work)} in SalesCenta move to you after ${longDate(lastDay)}.`,
      });
    } catch (error) {
      this.logger.warn(
        `SalesCenta heads-up failed: ${(error as Error).message}`,
      );
    }
  }

  private work(w: { openDeals: number; openFollowUps: number }) {
    const parts = [
      w.openDeals
        ? `${w.openDeals} open deal${w.openDeals === 1 ? '' : 's'}`
        : null,
      w.openFollowUps
        ? `${w.openFollowUps} follow-up${w.openFollowUps === 1 ? '' : 's'}`
        : null,
    ].filter(Boolean);
    return parts.join(' and ');
  }

  /** The bell and a push (and Slack, where the company has it). */
  private async tell(
    companyId: string,
    employeeIds: string[],
    m: { title: string; body: string },
  ) {
    for (const employeeId of new Set(employeeIds)) {
      try {
        await this.pusher.createEmployeeNotification(
          companyId,
          employeeId,
          m.body,
          'integration',
        );
        await this.push.createAndSendToEmployee(employeeId, {
          title: m.title,
          body: m.body,
          type: 'integration',
        });
      } catch (error) {
        this.logger.warn(
          `SalesCenta notice failed: ${(error as Error).message}`,
        );
      }
    }
  }

  /** The account owners (super admins) with an employee record, for notices. */
  private async ownerEmployeeIds(companyId: string) {
    const rows = await this.db
      .select({ employeeId: employees.id })
      .from(employees)
      .innerJoin(users, eq(users.id, employees.userId))
      .innerJoin(companyRoles, eq(companyRoles.id, users.companyRoleId))
      .where(
        and(
          eq(employees.companyId, companyId),
          eq(companyRoles.name, 'super_admin'),
        ),
      )
      .execute();
    return rows.map((r) => r.employeeId);
  }

  // ------------------------------------------------- promotions and moves

  private openPrompts(companyId: string, employeeId?: string) {
    return this.db
      .select({
        id: salescentaPrompts.id,
        employeeId: salescentaPrompts.employeeId,
        kind: salescentaPrompts.kind,
        suggestedRole: salescentaPrompts.suggestedRole,
        suggestedStoreIds: salescentaPrompts.suggestedStoreIds,
        reason: salescentaPrompts.reason,
        createdAt: salescentaPrompts.createdAt,
        firstName: employees.firstName,
        lastName: employees.lastName,
      })
      .from(salescentaPrompts)
      .innerJoin(employees, eq(employees.id, salescentaPrompts.employeeId))
      .where(
        and(
          eq(salescentaPrompts.companyId, companyId),
          eq(salescentaPrompts.status, 'open'),
          ...(employeeId ? [eq(salescentaPrompts.employeeId, employeeId)] : []),
        ),
      )
      .orderBy(desc(salescentaPrompts.createdAt))
      .execute();
  }

  async prompts(user: User) {
    return this.openPrompts(user.companyId);
  }

  /**
   * After HR changes someone, once the change is saved. Leaving through a
   * profile edit switches off their access; leaving in a bulk upload is
   * asked (a typo in a CSV mustn't lock anyone out). A new job or office
   * may ask a one-tap question.
   */
  async employeeChanged(
    companyId: string,
    before: {
      id: string;
      employmentStatus: string | null;
      jobRoleId: string | null;
      locationId: string | null;
    },
    after: {
      employmentStatus?: string | null;
      jobRoleId?: string | null;
      locationId?: string | null;
    },
    source: 'edit' | 'bulk' = 'edit',
  ) {
    try {
      // Fields left out of the change keep their value.
      const now = {
        employmentStatus:
          after.employmentStatus === undefined
            ? before.employmentStatus
            : after.employmentStatus,
        jobRoleId:
          after.jobRoleId === undefined ? before.jobRoleId : after.jobRoleId,
        locationId:
          after.locationId === undefined ? before.locationId : after.locationId,
      };
      const wasLeaver = LEAVERS.includes(String(before.employmentStatus ?? ''));
      const isLeaver = LEAVERS.includes(String(now.employmentStatus ?? ''));
      if (!wasLeaver && isLeaver) {
        if (source === 'bulk') {
          await this.askAboutLeaving(companyId, before.id, 'bulk');
          return;
        }
        const id = await this.queueLeave(this.db, companyId, before.id);
        if (id) await this.outbox.dispatch(id);
        return;
      }
      if (isLeaver) return;
      if (before.jobRoleId !== now.jobRoleId) {
        await this.maybePrompt(companyId, before.id, 'role');
      }
      if (before.locationId !== now.locationId) {
        await this.maybePrompt(companyId, before.id, 'store');
      }
    } catch (error) {
      this.logger.warn(
        `SalesCenta follow-up of an employee change failed: ${(error as Error).message}`,
      );
    }
  }

  /** "Ada is marked as left but can still use SalesCenta: switch off?" */
  private async askAboutLeaving(
    companyId: string,
    employeeId: string,
    why: 'bulk' | 'nightly',
  ) {
    const [link] = await this.db
      .select({ id: salescentaLinks.id })
      .from(salescentaLinks)
      .where(
        and(
          eq(salescentaLinks.companyId, companyId),
          eq(salescentaLinks.employeeId, employeeId),
          isNull(salescentaLinks.endedAt),
        ),
      )
      .limit(1)
      .execute();
    if (!link) return false;
    const [open] = await this.db
      .select({ id: salescentaPrompts.id })
      .from(salescentaPrompts)
      .where(
        and(
          eq(salescentaPrompts.employeeId, employeeId),
          eq(salescentaPrompts.kind, 'leave'),
          eq(salescentaPrompts.status, 'open'),
        ),
      )
      .limit(1)
      .execute();
    if (open) return false;
    const [person] = await this.people(companyId, [employeeId]);
    const name = person ? fullName(person) : 'Someone';
    await this.db
      .insert(salescentaPrompts)
      .values({
        companyId,
        employeeId,
        kind: 'leave',
        reason:
          why === 'bulk'
            ? `${name} was imported as left but can still use SalesCenta. Switch off their access?`
            : `${name} has left in CentaHR but can still use SalesCenta. Switch off their access?`,
      })
      .execute();
    return true;
  }

  private async maybePrompt(
    companyId: string,
    employeeId: string,
    kind: 'role' | 'store',
  ) {
    const connection = await this.activeConnection(companyId);
    if (!connection || !this.config.salescenta) return;
    const [link] = await this.db
      .select()
      .from(salescentaLinks)
      .where(
        and(
          eq(salescentaLinks.employeeId, employeeId),
          isNull(salescentaLinks.endedAt),
        ),
      )
      .limit(1)
      .execute();
    if (!link) return;
    // Someone with every store keeps them wherever their office is.
    if (kind === 'store' && link.allStores) return;
    const everyone = await this.people(companyId);
    const person = everyone.find((p) => p.employeeId === employeeId);
    if (!person) return;
    const { known, patterns } = await this.known(companyId, everyone);
    const key = await this.connections.accessToken(connection);
    const app = this.config.salescenta;
    const [stores, roles] = await this.guard(connection, () =>
      Promise.all([this.client.stores(app, key), this.client.roles(app, key)]),
    );
    const s: Suggestion = suggestFor(person, {
      known: known.filter((k) => k.employeeId !== employeeId),
      patterns,
      stores,
      roles,
    });
    if (s.strength !== 'strong' || !s.roleName) return;
    // Widening someone to every store is HR's call, never a prompt.
    if (kind === 'store' && s.allStores) return;

    const differs =
      kind === 'role'
        ? s.roleName !== link.roleName
        : s.storeIds.length > 0 &&
          [...s.storeIds].sort().join() !== [...link.storeIds].sort().join();
    if (!differs) return;

    const roleLabel =
      roles.find((r) => r.name === s.roleName)?.displayName ?? s.roleName;
    const storeLabel = stores
      .filter((x) => s.storeIds.includes(x.id))
      .map((x) => x.name)
      .join(', ');
    const byHand = link.roleSetByHandAt && link.roleSetByHandAt > link.linkedAt;
    const reason =
      (kind === 'role'
        ? `${fullName(person)} is now ${person.jobRoleTitle ?? 'in a new job'}. Make them ${roleLabel} in SalesCenta too?`
        : `${fullName(person)} moved to ${person.locationName ?? 'a new office'}. Move their SalesCenta access to ${storeLabel}?`) +
      (byHand ? ' (Their access was last set by hand in SalesCenta.)' : '');

    await this.db.transaction(async (transaction) => {
      const tx = transaction as unknown as db;
      await tx
        .update(salescentaPrompts)
        .set({ status: 'dismissed', resolvedAt: new Date() })
        .where(
          and(
            eq(salescentaPrompts.employeeId, employeeId),
            eq(salescentaPrompts.kind, kind),
            eq(salescentaPrompts.status, 'open'),
          ),
        )
        .execute();
      await tx
        .insert(salescentaPrompts)
        .values({
          companyId,
          employeeId,
          kind,
          suggestedRole: kind === 'role' ? s.roleName : null,
          suggestedStoreIds: kind === 'store' ? s.storeIds : [],
          reason,
        })
        .execute();
    });
  }

  async resolvePrompt(user: User, promptId: string, accept: boolean) {
    const [prompt] = await this.db
      .select()
      .from(salescentaPrompts)
      .where(
        and(
          eq(salescentaPrompts.id, promptId),
          eq(salescentaPrompts.companyId, user.companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!prompt || prompt.status !== 'open')
      throw new NotFoundException('Nothing to answer here.');
    const [link] = await this.db
      .select()
      .from(salescentaLinks)
      .where(
        and(
          eq(salescentaLinks.employeeId, prompt.employeeId),
          isNull(salescentaLinks.endedAt),
        ),
      )
      .limit(1)
      .execute();

    const ids = await this.db.transaction(async (transaction) => {
      const tx = transaction as unknown as db;
      await tx
        .update(salescentaPrompts)
        .set({
          status: accept ? 'accepted' : 'dismissed',
          resolvedAt: new Date(),
          resolvedBy: user.id,
        })
        .where(eq(salescentaPrompts.id, promptId))
        .execute();
      if (!accept || !link) return [];
      if (prompt.kind === 'leave') {
        const id = await this.queueLeave(tx, user.companyId, prompt.employeeId);
        return id ? [id] : [];
      }
      const changes =
        prompt.kind === 'role'
          ? { role: prompt.suggestedRole }
          : { storeIds: prompt.suggestedStoreIds };
      if (prompt.kind === 'role' && prompt.suggestedRole) {
        const [person] = await this.people(user.companyId, [prompt.employeeId]);
        if (person) await this.choose(tx, user, person, prompt.suggestedRole);
      }
      return [
        await this.outbox.add(tx, {
          companyId: user.companyId,
          provider: PROVIDER,
          kind: 'staff.update',
          employeeId: prompt.employeeId,
          payload: { userId: link.salescentaUserId, changes },
        }),
      ];
    });
    await this.outbox.dispatch(...ids);
    return { accepted: accept, queued: ids.length };
  }

  // ------------------------------------------------------------- learned

  /** "What CentaHR has learned": by job role, what most people in it have. */
  async learned(user: User) {
    const everyone = await this.people(user.companyId);
    const { known, patterns } = await this.known(user.companyId, everyone);
    const titles = new Map(everyone.map((p) => [p.jobRoleId, p.jobRoleTitle]));
    const groups = new Map<string, Map<string, number>>();
    for (const k of known) {
      if (!k.jobRoleId) continue;
      const counts = groups.get(k.jobRoleId) ?? new Map<string, number>();
      const key = k.roleName ?? '';
      counts.set(key, (counts.get(key) ?? 0) + 1);
      groups.set(k.jobRoleId, counts);
    }
    const rows = [...groups.entries()].map(([jobRoleId, counts]) => {
      const [top, n] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
      const set = patterns.find((p) => p.jobRoleId === jobRoleId);
      return {
        jobRoleId,
        jobRoleTitle: titles.get(jobRoleId) ?? null,
        roleName: set ? set.roleName : top || null,
        people: n,
        setByYou: Boolean(set),
      };
    });
    for (const set of patterns) {
      if (!groups.has(set.jobRoleId)) {
        rows.push({
          jobRoleId: set.jobRoleId,
          jobRoleTitle: titles.get(set.jobRoleId) ?? null,
          roleName: set.roleName,
          people: 0,
          setByYou: true,
        });
      }
    }
    return rows.sort((a, b) =>
      (a.jobRoleTitle ?? '').localeCompare(b.jobRoleTitle ?? ''),
    );
  }

  /** The owner corrects a line; `clear` lets it learn by itself again. */
  async setPattern(
    user: User,
    jobRoleId: string,
    p: { roleName: string | null; clear?: boolean },
  ) {
    const [job] = await this.db
      .select({ id: jobRoles.id })
      .from(jobRoles)
      .where(
        and(eq(jobRoles.id, jobRoleId), eq(jobRoles.companyId, user.companyId)),
      )
      .limit(1)
      .execute();
    if (!job) throw new NotFoundException('Job role not found');
    if (p.clear) {
      await this.db
        .delete(salescentaRolePatterns)
        .where(
          and(
            eq(salescentaRolePatterns.companyId, user.companyId),
            eq(salescentaRolePatterns.jobRoleId, jobRoleId),
          ),
        )
        .execute();
      return this.learned(user);
    }
    await this.db
      .insert(salescentaRolePatterns)
      .values({
        companyId: user.companyId,
        jobRoleId,
        roleName: p.roleName,
        setBy: user.id,
      })
      .onConflictDoUpdate({
        target: [
          salescentaRolePatterns.companyId,
          salescentaRolePatterns.jobRoleId,
        ],
        set: { roleName: p.roleName, setBy: user.id, setAt: new Date() },
      })
      .execute();
    return this.learned(user);
  }

  // ------------------------------------------------------------ delivery

  /**
   * Sends one outbox change. Returns normally when it's done or can't be
   * done (marked failed); throws to have the queue retry.
   */
  async deliver(outboxId: string) {
    const row = await this.outbox.byId(outboxId);
    if (!row || row.status !== 'pending' || row.provider !== PROVIDER) return;
    const connection = await this.activeConnection(row.companyId);
    const app = this.config.salescenta;
    if (!connection || !app) {
      // Waits: the sweeper sends it once SalesCenta is connected again.
      await this.outbox.wait(row.id, 'SalesCenta is not connected');
      return;
    }

    try {
      const key = await this.connections.accessToken(connection);
      const payload = row.payload as Record<string, any>;
      let result: Record<string, unknown> = {};
      switch (row.kind) {
        case 'staff.create': {
          const created = await this.client.createStaff(app, key, row.id, {
            externalId: payload.externalId,
            email: payload.email,
            firstName: payload.firstName,
            lastName: payload.lastName,
            role: payload.role,
            storeIds: payload.storeIds ?? [],
          });
          // Invited or switched back on: they have what was sent. An
          // existing active user keeps theirs; the nightly check reads it.
          const given = created.status !== 'linked_existing';
          await this.db
            .insert(salescentaLinks)
            .values({
              companyId: row.companyId,
              employeeId: payload.externalId,
              salescentaUserId: created.userId,
              roleName: given ? payload.role : null,
              storeIds: given ? (payload.storeIds ?? []) : [],
              allStores: given && payload.allStores === true,
              source: 'granted',
            })
            .onConflictDoUpdate({
              // Someone who left and is given access again.
              target: salescentaLinks.employeeId,
              set: {
                salescentaUserId: created.userId,
                endedAt: null,
                linkedAt: new Date(),
                source: 'granted',
                roleName: given ? payload.role : null,
                storeIds: given ? (payload.storeIds ?? []) : [],
                allStores: given && payload.allStores === true,
                roleSetByHandAt: null,
              },
            })
            .execute();
          result = created;
          break;
        }
        case 'staff.update': {
          await this.client.updateStaff(
            app,
            key,
            row.id,
            payload.userId,
            payload.changes,
          );
          await this.db
            .update(salescentaLinks)
            .set({
              ...(payload.changes.role
                ? { roleName: payload.changes.role }
                : {}),
              ...(payload.changes.storeIds
                ? { storeIds: payload.changes.storeIds }
                : {}),
            })
            .where(
              and(
                eq(salescentaLinks.companyId, row.companyId),
                eq(salescentaLinks.salescentaUserId, payload.userId),
              ),
            )
            .execute();
          break;
        }
        case 'links': {
          await this.client.links(app, key, row.id, payload.links);
          break;
        }
        case 'staff.offboard': {
          const handover =
            'handoverToUserId' in payload
              ? {
                  salescentaUserId: payload.handoverToUserId as string | null,
                  managerEmployeeId: payload.managerEmployeeId as string | null,
                }
              : row.employeeId
                ? await this.handoverFor(row.companyId, row.employeeId)
                : { salescentaUserId: null, managerEmployeeId: null };
          const done = await this.client.offboard(
            app,
            key,
            row.id,
            payload.userId,
            {
              handoverToUserId: handover.salescentaUserId,
              reason: 'left',
              effectiveAt: payload.effectiveAt ?? new Date().toISOString(),
            },
          );
          await this.db
            .update(salescentaLinks)
            .set({ endedAt: new Date() })
            .where(
              and(
                eq(salescentaLinks.companyId, row.companyId),
                eq(salescentaLinks.salescentaUserId, payload.userId),
              ),
            )
            .execute();
          const [person] = row.employeeId
            ? await this.people(row.companyId, [row.employeeId])
            : [];
          const name = person
            ? fullName(person)
            : ((payload.name as string | null) ?? 'Someone');
          const work = this.work(done);
          const many = done.openDeals + done.openFollowUps > 1;
          // No handover means SalesCenta had no one to give the work to.
          const moved = done.handedTo
            ? `${name} left. Their ${work} now ${many ? 'belong' : 'belongs'} to ${done.handedTo.name}.`
            : `${name} left. Their ${work} ${many ? 'are' : 'is'} still assigned to them in SalesCenta: there was no one to hand ${many ? 'them' : 'it'} to.`;
          await this.tell(
            row.companyId,
            [
              ...(handover.managerEmployeeId
                ? [handover.managerEmployeeId]
                : []),
              ...(await this.ownerEmployeeIds(row.companyId)),
            ],
            {
              title: `${name}'s SalesCenta access ended`,
              body: work
                ? moved
                : `${name} left, so their SalesCenta access has ended.`,
            },
          );
          result = done;
          break;
        }
        default:
          await this.outbox.settle(row.id, {
            status: 'failed',
            error: `Unknown change ${row.kind}`,
          });
          return;
      }
      await this.outbox.settle(row.id, { status: 'sent', result });
      await this.connections.markSynced(connection.id);
    } catch (error) {
      const message = (error as Error)?.message ?? String(error);
      if (error instanceof ProviderError && error.reconnect) {
        // Waits for the owner to reconnect; the sweeper sends it then.
        await this.connections.markNeedsReconnect(connection, message);
        await this.outbox.wait(row.id, message);
        return;
      }
      if (isFinal(error)) {
        const code = (error as ProviderError).code;
        const forOneUser =
          row.kind === 'staff.update' || row.kind === 'staff.offboard';
        if (code === 'not_found' && forOneUser) {
          // The SalesCenta user is gone: nothing left to change. (A batch
          // of links names no one user, so it is only marked failed.)
          await this.db
            .update(salescentaLinks)
            .set({ endedAt: new Date() })
            .where(
              and(
                eq(salescentaLinks.companyId, row.companyId),
                eq(
                  salescentaLinks.salescentaUserId,
                  String((row.payload as any).userId),
                ),
              ),
            )
            .execute();
        }
        await this.outbox.settle(row.id, {
          status: 'failed',
          error: message,
          result: { code },
        });
        return;
      }
      if (row.attempts + 1 >= OUTBOX_ATTEMPTS) {
        await this.outbox.settle(row.id, { status: 'failed', error: message });
        return;
      }
      await this.outbox.settle(row.id, { status: 'pending', error: message });
      throw error;
    }
  }

  // ------------------------------------------------------ reconciliation

  /**
   * Each night: anyone who has left but can still get into SalesCenta is
   * switched off, users removed in SalesCenta are unlinked, and the
   * remembered roles and stores catch up with changes made there.
   */
  @Cron('40 2 * * *', { timeZone: DEFAULT_TIME_ZONE })
  @TrackJob('salescenta-access')
  async reconcileAll() {
    for (const connection of await this.connections.allActive(PROVIDER)) {
      try {
        await this.reconcile(connection.companyId);
      } catch (error) {
        this.logger.warn(
          `SalesCenta reconciliation for ${connection.companyId} failed: ${(error as Error).message}`,
        );
      }
    }
  }

  async reconcile(companyId: string) {
    const connection = await this.activeConnection(companyId);
    const app = this.config.salescenta;
    if (!connection || !app) {
      return { switchedOff: 0, unlinked: 0, asked: 0, storesAdded: 0 };
    }
    const key = await this.connections.accessToken(connection);
    const staff: SalesCentaUser[] = await this.guard(connection, () =>
      this.client.staff(app, key),
    );
    const byUser = new Map(staff.map((u) => [u.userId, u]));
    const links: Link[] = await this.activeLinks(companyId);
    const people = new Map(
      (await this.people(companyId)).map((p) => [p.employeeId, p]),
    );
    // Only needed when someone has every store.
    const stores = links.some((l) => l.allStores)
      ? await this.guard(connection, () => this.client.stores(app, key))
      : [];

    let switchedOff = 0;
    let unlinked = 0;
    let asked = 0;
    let storesAdded = 0;
    const toDispatch: string[] = [];
    for (const link of links) {
      const user = byUser.get(link.salescentaUserId);
      if (!user) {
        await this.db
          .update(salescentaLinks)
          .set({ endedAt: new Date() })
          .where(eq(salescentaLinks.id, link.id))
          .execute();
        unlinked++;
        continue;
      }
      const setByHand = user.roleSetByHandAt
        ? new Date(user.roleSetByHandAt)
        : null;
      // Changed by hand in SalesCenta since: their access is SalesCenta's now.
      const allStores =
        link.allStores && !(setByHand && setByHand > link.linkedAt);
      await this.db
        .update(salescentaLinks)
        .set({
          roleName: user.role?.name ?? link.roleName,
          storeIds: user.storeIds,
          roleSetByHandAt: setByHand,
          allStores,
        })
        .where(eq(salescentaLinks.id, link.id))
        .execute();

      const person = people.get(link.employeeId);

      // Every store: give them any store SalesCenta has gained since.
      if (allStores && person?.current && user.isActive && !user.isOwner) {
        const missing = stores.some((x) => !user.storeIds.includes(x.id));
        if (missing && !(await this.updateOnItsWay(link.employeeId))) {
          toDispatch.push(
            await this.outbox.add(this.db, {
              companyId,
              provider: PROVIDER,
              kind: 'staff.update',
              employeeId: link.employeeId,
              payload: {
                userId: link.salescentaUserId,
                changes: { storeIds: stores.map((x) => x.id) },
              },
            }),
          );
          storesAdded++;
        }
      }

      if (!person || person.current || !user.isActive || user.isOwner) continue;

      // Left, but can still get in. What happened to the last switch-off?
      const [latest] = await this.db
        .select({
          status: integrationOutbox.status,
          result: integrationOutbox.result,
        })
        .from(integrationOutbox)
        .where(
          and(
            eq(integrationOutbox.employeeId, link.employeeId),
            eq(integrationOutbox.kind, 'staff.offboard'),
          ),
        )
        .orderBy(desc(integrationOutbox.createdAt))
        .limit(1)
        .execute();
      // On its way; or done, and someone let them back in on SalesCenta
      // (their call); or refused for good (the owner, say).
      if (latest?.status === 'pending' || latest?.status === 'sent') continue;
      if (
        latest?.status === 'failed' &&
        FINAL_CODES.has(String(latest.result?.code ?? ''))
      ) {
        continue;
      }

      // Left through offboarding or a profile edit: finish the job. Any
      // other way (a bulk upload, say) is asked, not automatic.
      if (latest || (await this.leftThroughOffboarding(link.employeeId))) {
        const id = await this.queueLeave(this.db, companyId, link.employeeId);
        if (id) {
          toDispatch.push(id);
          switchedOff++;
        }
      } else if (
        await this.askAboutLeaving(companyId, link.employeeId, 'nightly')
      ) {
        asked++;
      }
    }
    await this.outbox.dispatch(...toDispatch);
    await this.connections.markSynced(connection.id);
    return { switchedOff, unlinked, asked, storesAdded };
  }

  /** A change to this person's SalesCenta access is already waiting to go. */
  private async updateOnItsWay(employeeId: string) {
    const [row] = await this.db
      .select({ id: integrationOutbox.id })
      .from(integrationOutbox)
      .where(
        and(
          eq(integrationOutbox.employeeId, employeeId),
          eq(integrationOutbox.provider, PROVIDER),
          eq(integrationOutbox.kind, 'staff.update'),
          eq(integrationOutbox.status, 'pending'),
        ),
      )
      .limit(1)
      .execute();
    return Boolean(row);
  }

  private async leftThroughOffboarding(employeeId: string) {
    const [session] = await this.db
      .select({ id: termination_sessions.id })
      .from(termination_sessions)
      .where(
        and(
          eq(termination_sessions.employeeId, employeeId),
          isNotNull(termination_sessions.appliedAt),
        ),
      )
      .limit(1)
      .execute();
    return Boolean(session);
  }
}
