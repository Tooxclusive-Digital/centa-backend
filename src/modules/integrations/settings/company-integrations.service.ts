import { Inject, Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';

import {
  COMPANY_INTEGRATIONS,
  DEFAULT_SETTINGS,
  type CalendarFeature,
  type CalendarProvider,
  type CompanyIntegrationKey,
  type CompanyIntegrationSettings,
} from '../integration-keys';
import { companyIntegrations } from '../schema/integrations.schema';

type Plain = Record<string, unknown>;

const isPlain = (value: unknown): value is Plain =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Stored values over the defaults, keeping only keys the defaults know. */
export function mergeSettings<T extends Plain>(
  defaults: T,
  stored: unknown,
): T {
  if (!isPlain(stored)) return structuredClone(defaults);
  const out: Plain = {};
  for (const [key, fallback] of Object.entries(defaults)) {
    const value = stored[key];
    if (isPlain(fallback)) out[key] = mergeSettings(fallback, value);
    else if (value === undefined) out[key] = fallback;
    else if (fallback === null || typeof value === typeof fallback) {
      out[key] = value;
    } else out[key] = fallback;
  }
  return out as T;
}

@Injectable()
export class CompanyIntegrationsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly audit: AuditService,
  ) {}

  async all(companyId: string): Promise<CompanyIntegrationSettings> {
    const rows = await this.db
      .select()
      .from(companyIntegrations)
      .where(eq(companyIntegrations.companyId, companyId))
      .execute();
    const stored = new Map(rows.map((row) => [row.integration, row.settings]));
    const out = {} as CompanyIntegrationSettings;
    for (const key of COMPANY_INTEGRATIONS) {
      (out as Plain)[key] = mergeSettings(
        DEFAULT_SETTINGS[key] as Plain,
        stored.get(key),
      );
    }
    return out;
  }

  async get<K extends CompanyIntegrationKey>(
    companyId: string,
    key: K,
  ): Promise<CompanyIntegrationSettings[K]> {
    const [row] = await this.db
      .select({ settings: companyIntegrations.settings })
      .from(companyIntegrations)
      .where(
        and(
          eq(companyIntegrations.companyId, companyId),
          eq(companyIntegrations.integration, key),
        ),
      )
      .limit(1)
      .execute();
    return mergeSettings(
      DEFAULT_SETTINGS[key] as Plain,
      row?.settings,
    ) as CompanyIntegrationSettings[K];
  }

  /** Applies a partial change over the current settings and saves it. */
  async update<K extends CompanyIntegrationKey>(
    companyId: string,
    key: K,
    patch: Plain,
    actor: { userId: string | null; ip?: string },
  ): Promise<CompanyIntegrationSettings[K]> {
    const current = (await this.get(companyId, key)) as unknown as Plain;
    const next = mergeSettings(current, deepAssign(current, patch));
    const now = new Date();
    await this.db
      .insert(companyIntegrations)
      .values({
        companyId,
        integration: key,
        settings: next,
        updatedBy: actor.userId,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [
          companyIntegrations.companyId,
          companyIntegrations.integration,
        ],
        set: { settings: next, updatedBy: actor.userId, updatedAt: now },
      })
      .execute();
    await this.audit.logAction({
      action: 'update',
      entity: 'company_integration',
      details: `Changed ${key} integration settings`,
      userId: actor.userId,
      ipAddress: actor.ip,
      changes: patch,
    });
    return next as unknown as CompanyIntegrationSettings[K];
  }

  /** Whether calendar events of this kind may be written with this provider. */
  async calendarAllows(
    companyId: string,
    provider: CalendarProvider | 'google_workspace',
    feature: CalendarFeature,
  ) {
    const calendar = await this.get(companyId, 'calendar');
    if (!calendar.enabled || !calendar.features[feature]) return false;
    if (provider === 'google_workspace') return true;
    return calendar.providers[provider];
  }
}

function deepAssign(base: Plain, patch: Plain): Plain {
  const out: Plain = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    out[key] =
      isPlain(value) && isPlain(base[key])
        ? deepAssign(base[key] as Plain, value)
        : value;
  }
  return out;
}
