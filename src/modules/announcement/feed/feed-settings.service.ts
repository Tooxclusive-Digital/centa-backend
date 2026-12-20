import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';

import { CacheService } from 'src/common/cache/cache.service';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { CompanySettingsService } from 'src/company-settings/company-settings.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { employeeProfiles } from 'src/modules/core/employees/schema/profile.schema';

export type FeedSettings = {
  birthdays: boolean;
  anniversaries: boolean;
  welcomes: boolean;
  shoutouts: boolean;
};

/**
 * Each switch and its value for a company with no row for it. New companies
 * get rows from settings/announcements.ts; companies from before a key
 * existed keep what they had: no new automatic posts until they turn them
 * on, and shoutouts, which nobody is posted about without a colleague
 * choosing to, on.
 */
export const FEED_SETTINGS: Record<
  keyof FeedSettings,
  { key: string; fallback: boolean }
> = {
  birthdays: { key: 'announcements.birthday_enabled', fallback: false },
  anniversaries: {
    key: 'announcements.anniversaries_enabled',
    fallback: false,
  },
  welcomes: { key: 'announcements.welcomes_enabled', fallback: false },
  shoutouts: { key: 'announcements.shoutouts_enabled', fallback: true },
};

const NAMES = Object.keys(FEED_SETTINGS) as (keyof FeedSettings)[];

const isOn = (value: unknown, fallback: boolean) =>
  value === null || value === undefined
    ? fallback
    : value === true || value === 'true';

/** The company's feed switches, and each person's own choices. */
@Injectable()
export class FeedSettingsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly settings: CompanySettingsService,
    private readonly scope: TeamScopeService,
    private readonly cache: CacheService,
  ) {}

  async get(companyId: string): Promise<FeedSettings> {
    const map = await this.settings.fetchSettings(
      companyId,
      NAMES.map((name) => FEED_SETTINGS[name].key),
    );
    const out = {} as FeedSettings;
    for (const name of NAMES) {
      const { key, fallback } = FEED_SETTINGS[name];
      out[name] = isOn(map[key], fallback);
    }
    return out;
  }

  async update(companyId: string, patch: Partial<FeedSettings>) {
    for (const name of NAMES) {
      const value = patch[name];
      if (typeof value !== 'boolean') continue;
      await this.settings.setSetting(companyId, FEED_SETTINGS[name].key, value);
    }
    return this.get(companyId);
  }

  private async myEmployeeId(user: User) {
    const employeeId = await this.scope.employeeIdOf(user);
    if (!employeeId) {
      throw new NotFoundException('This account has no staff record.');
    }
    return employeeId;
  }

  async mine(user: User) {
    const employeeId = await this.myEmployeeId(user);
    const [profile] = await this.db
      .select({ hideBirthday: employeeProfiles.hideBirthday })
      .from(employeeProfiles)
      .where(eq(employeeProfiles.employeeId, employeeId))
      .limit(1)
      .execute();
    return { hideBirthday: profile?.hideBirthday ?? false };
  }

  async updateMine(user: User, patch: { hideBirthday: boolean }) {
    const employeeId = await this.myEmployeeId(user);
    const updated = await this.db
      .update(employeeProfiles)
      .set({ hideBirthday: patch.hideBirthday, updatedAt: new Date() })
      .where(eq(employeeProfiles.employeeId, employeeId))
      .returning({ id: employeeProfiles.id })
      .execute();
    if (!updated.length) {
      await this.db
        .insert(employeeProfiles)
        .values({ employeeId, hideBirthday: patch.hideBirthday })
        .execute();
    }
    // Birthday lists are cached per company.
    await this.cache.bumpCompanyVersion(user.companyId);
    return this.mine(user);
  }
}
