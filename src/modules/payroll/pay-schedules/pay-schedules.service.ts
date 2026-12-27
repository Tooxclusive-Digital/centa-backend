import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreatePayScheduleDto } from './dto/create-pay-schedule.dto';
import { paySchedules } from '../schema/pay-schedules.schema';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { and, eq, isNull, or } from 'drizzle-orm';
import { AuditService } from 'src/modules/audit/audit.service';
import axios from 'axios';
import {
  isSaturday,
  addDays,
  isSunday,
  startOfMonth,
  addMonths,
  endOfMonth,
  differenceInCalendarDays,
} from 'date-fns';
import type { User } from 'src/common/types/user.type';
import { payGroups } from '../schema/pay-groups.schema';
import { CompanySettingsService } from 'src/company-settings/company-settings.service';
import { CacheService } from 'src/common/cache/cache.service';
import { companies } from 'src/drizzle/schema';

/** Future pay dates to keep on hand. Below this, six more periods are added. */
const MIN_FUTURE_DATES: Record<string, number> = {
  weekly: 4,
  biweekly: 3,
  'semi-monthly': 4,
  monthly: 3,
};

const COUNTRY_CODES: Record<string, string> = {
  nigeria: 'NG',
  ghana: 'GH',
  kenya: 'KE',
  'south africa': 'ZA',
  uganda: 'UG',
  rwanda: 'RW',
  tanzania: 'TZ',
  egypt: 'EG',
  'united kingdom': 'GB',
  'united states': 'US',
};

/** Holiday lookups need a two-letter code. The dashboard always sends NG. */
function toCountryCode(country?: string | null) {
  const value = (country ?? '').trim();
  if (/^[a-z]{2}$/i.test(value)) return value.toUpperCase();
  return COUNTRY_CODES[value.toLowerCase()] ?? 'NG';
}

@Injectable()
export class PaySchedulesService {
  private readonly logger = new Logger(PaySchedulesService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly auditService: AuditService,
    private readonly companySettings: CompanySettingsService,
    private readonly cache: CacheService,
  ) {}

  // ---------------------------------------------------------------------------
  // Reads (cached, versioned)
  // ---------------------------------------------------------------------------

  async findOne(scheduleId: string, companyId: string) {
    return this.cache.getOrSetVersioned(
      companyId,
      ['paySchedule', 'byId', scheduleId],
      async () => {
        const rows = await this.db
          .select()
          .from(paySchedules)
          .where(
            and(
              eq(paySchedules.id, scheduleId),
              eq(paySchedules.companyId, companyId),
            ),
          )
          .execute();

        if (!rows.length) {
          throw new NotFoundException('Pay schedule not found');
        }
        return rows[0];
      },
      {
        tags: [
          'paySchedules',
          `company:${companyId}:paySchedules`,
          `paySchedule:${scheduleId}`,
        ],
      },
    );
  }

  async getCompanyPaySchedule(companyId: string) {
    return this.cache.getOrSetVersioned(
      companyId,
      ['paySchedules', 'full'],
      async () => {
        return await this.db
          .select()
          .from(paySchedules)
          .where(eq(paySchedules.companyId, companyId))
          .execute();
      },
      { tags: ['paySchedules', `company:${companyId}:paySchedules`] },
    );
  }

  async getNextPayDate(companyId: string) {
    // Derive from schedules; cache the derived value too
    return this.cache.getOrSetVersioned(
      companyId,
      ['paySchedules', 'nextPayDate'],
      async () => {
        const paySchedulesData = await this.db
          .select({ paySchedule: paySchedules.paySchedule })
          .from(paySchedules)
          .where(eq(paySchedules.companyId, companyId))
          .execute();

        if (paySchedulesData.length === 0) {
          throw new BadRequestException(
            'No pay schedules found for this company',
          );
        }

        const today = new Date();
        const allPayDates = paySchedulesData
          .flatMap((s) => s.paySchedule)
          .map((d) => new Date(d as string | number | Date))
          .filter((d) => d > today)
          .sort((a, b) => a.getTime() - b.getTime());

        return allPayDates.length > 0 ? allPayDates[0] : null;
      },
      { tags: ['paySchedules', `company:${companyId}:paySchedules`] },
    );
  }

  async listPaySchedulesForCompany(companyId: string) {
    return this.cache.getOrSetVersioned(
      companyId,
      ['paySchedules', 'list'],
      async () => {
        const rows = await this.db
          .select({
            payFrequency: paySchedules.payFrequency,
            paySchedules: paySchedules.paySchedule,
            id: paySchedules.id,
          })
          .from(paySchedules)
          .where(eq(paySchedules.companyId, companyId))
          .execute();

        if (!rows.length) {
          throw new BadRequestException(
            'No pay schedules found for this company',
          );
        }
        return rows;
      },
      { tags: ['paySchedules', `company:${companyId}:paySchedules`] },
    );
  }

  // ---------------------------------------------------------------------------
  // Helpers (holidays & schedule generation)
  // ---------------------------------------------------------------------------

  private async isPublicHoliday(
    date: Date,
    countryCode: string,
  ): Promise<boolean> {
    const formattedDate = date.toISOString().split('T')[0];
    const url = `https://date.nager.at/api/v3/publicholidays/${date.getFullYear()}/${countryCode}`;
    try {
      const { data } = await axios.get(url);
      return (
        Array.isArray(data) && data.some((h: any) => h?.date === formattedDate)
      );
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }
  }

  private async adjustForWeekendAndHoliday(
    date: Date,
    countryCode: string,
  ): Promise<Date> {
    let adjusted = new Date(date);
    // Back a day at a time until it's neither: a holiday on a Monday lands on
    // the Sunday, which is a weekend again.
    while (
      isSaturday(adjusted) ||
      isSunday(adjusted) ||
      (await this.isPublicHoliday(adjusted, countryCode))
    ) {
      adjusted = addDays(adjusted, -1);
    }
    return adjusted;
  }

  private async generatePaySchedule(
    startDate: Date,
    frequency: string,
    numPeriods = 6,
    countryCode: string,
  ): Promise<Date[]> {
    const schedule: Date[] = [];

    for (let i = 0; i < numPeriods; i++) {
      let payDate: Date;

      switch (frequency) {
        case 'weekly':
          payDate = addDays(startDate, i * 7);
          break;

        case 'biweekly':
          payDate = addDays(startDate, i * 14);
          break;

        case 'semi-monthly': {
          const firstHalf = startOfMonth(addMonths(startDate, i));
          const secondHalf = addDays(firstHalf, 14);
          schedule.push(
            await this.adjustForWeekendAndHoliday(firstHalf, countryCode),
            await this.adjustForWeekendAndHoliday(secondHalf, countryCode),
          );
          continue;
        }

        case 'monthly':
          payDate = endOfMonth(addMonths(startDate, i));
          break;

        default:
          throw new Error('Invalid frequency');
      }

      schedule.push(
        await this.adjustForWeekendAndHoliday(payDate, countryCode),
      );
    }

    return schedule;
  }

  /**
   * The first period to generate after the dates already stored. Stored dates
   * may have been moved back for a weekend or holiday, so periods are counted
   * from the schedule's start date rather than from the stored dates.
   */
  private nextPeriodStart(
    frequency: string,
    startDate: Date,
    lastStored: Date | null,
    now: Date,
  ): Date {
    const hasFuture = lastStored !== null && lastStored > now;

    if (frequency === 'monthly' || frequency === 'semi-monthly') {
      return hasFuture
        ? startOfMonth(addMonths(lastStored!, 1))
        : startOfMonth(now);
    }

    const step = frequency === 'weekly' ? 7 : 14;
    const anchor = hasFuture ? lastStored! : now;
    const period = Math.max(
      0,
      Math.ceil(differenceInCalendarDays(anchor, startDate) / step),
    );
    return addDays(startDate, (hasFuture ? period + 1 : period) * step);
  }

  /**
   * Adds pay dates to any schedule close to running out, and moves any stored
   * for a weekend. Run daily.
   */
  async extendRunningOutSchedules(now = new Date()) {
    const rows = await this.db
      .select({
        id: paySchedules.id,
        companyId: paySchedules.companyId,
        startDate: paySchedules.startDate,
        payFrequency: paySchedules.payFrequency,
        paySchedule: paySchedules.paySchedule,
        country: companies.country,
      })
      .from(paySchedules)
      .innerJoin(companies, eq(companies.id, paySchedules.companyId))
      .where(
        or(isNull(paySchedules.isDeleted), eq(paySchedules.isDeleted, false)),
      )
      .execute();

    let extended = 0;
    for (const row of rows) {
      const minimum = MIN_FUTURE_DATES[row.payFrequency];
      if (!minimum) continue;

      let stored = (Array.isArray(row.paySchedule) ? row.paySchedule : [])
        .map((value) => new Date(value as string))
        .filter((date) => !Number.isNaN(date.getTime()))
        .sort((a, b) => a.getTime() - b.getTime());
      const onWeekend = stored.some(
        (date) => date > now && (isSaturday(date) || isSunday(date)),
      );
      const enough = stored.filter((date) => date > now).length >= minimum;
      if (enough && !onWeekend) continue;

      const lastStored = stored.at(-1) ?? null;
      try {
        if (onWeekend) {
          const country = toCountryCode(row.country);
          stored = await Promise.all(
            stored.map((date) =>
              date > now
                ? this.adjustForWeekendAndHoliday(date, country)
                : date,
            ),
          );
        }
        const generated = enough
          ? []
          : await this.generatePaySchedule(
              this.nextPeriodStart(
                row.payFrequency,
                new Date(row.startDate),
                lastStored,
                now,
              ),
              row.payFrequency,
              6,
              toCountryCode(row.country),
            );
        const added = generated.filter(
          (date) => !lastStored || date > lastStored,
        );
        if (added.length === 0 && !onWeekend) continue;

        await this.db
          .update(paySchedules)
          .set({ paySchedule: [...stored, ...added], updatedAt: new Date() })
          .where(eq(paySchedules.id, row.id))
          .execute();
        await this.cache.bumpCompanyVersion(row.companyId);
        extended++;
      } catch (error) {
        // Usually the holiday lookup being down. Tomorrow's run tries again.
        this.logger.warn(`Pay schedule ${row.id} not extended: ${error}`);
      }
    }
    return extended;
  }

  // ---------------------------------------------------------------------------
  // Writes (bump version + invalidate tags)
  // ---------------------------------------------------------------------------

  async createPayFrequency(companyId: string, dto: CreatePayScheduleDto) {
    const schedule = await this.generatePaySchedule(
      new Date(dto.startDate),
      dto.payFrequency,
      6,
      dto.countryCode,
    );

    try {
      const inserted = await this.db
        .insert(paySchedules)
        .values({
          companyId,
          payFrequency: dto.payFrequency,
          paySchedule: schedule,
          startDate: dto.startDate,
          weekendAdjustment: dto.weekendAdjustment,
          holidayAdjustment: dto.holidayAdjustment,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning()
        .execute();

      await this.companySettings.setOnboardingTask(
        companyId,
        'payroll',
        'pay_schedule',
        'done',
      );

      // Invalidate company pay-schedule caches
      await this.cache.bumpCompanyVersion(companyId);
      await this.cache.invalidateTags([
        'paySchedules',
        `company:${companyId}:paySchedules`,
      ]);

      return inserted;
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }
  }

  async updatePayFrequency(
    user: User,
    dto: CreatePayScheduleDto,
    payFrequencyId: string,
  ) {
    await this.findOne(payFrequencyId, user.companyId);

    const schedule = await this.generatePaySchedule(
      new Date(dto.startDate),
      dto.payFrequency,
      6,
      dto.countryCode,
    );

    try {
      await this.db
        .update(paySchedules)
        .set({
          payFrequency: dto.payFrequency,
          paySchedule: schedule,
          startDate: dto.startDate,
          weekendAdjustment: dto.weekendAdjustment,
          holidayAdjustment: dto.holidayAdjustment,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(paySchedules.companyId, user.companyId),
            eq(paySchedules.id, payFrequencyId),
          ),
        )
        .execute();

      await this.auditService.logAction({
        action: 'update',
        entity: 'pay_schedule',
        entityId: payFrequencyId,
        userId: user.id,
        details: 'Pay schedule updated',
        changes: {
          payFrequency: dto.payFrequency,
          paySchedule: schedule,
          startDate: dto.startDate,
          weekendAdjustment: dto.weekendAdjustment,
          holidayAdjustment: dto.holidayAdjustment,
        },
      });

      // Invalidate caches
      await this.cache.bumpCompanyVersion(user.companyId);
      await this.cache.invalidateTags([
        'paySchedules',
        `company:${user.companyId}:paySchedules`,
        `paySchedule:${payFrequencyId}`,
      ]);

      return 'Pay frequency updated successfully';
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }
  }

  async deletePaySchedule(scheduleId: string, user: User, ip: string) {
    // ensure exists (cached path will throw if not)
    await this.findOne(scheduleId, user.companyId);

    // ensure no pay group uses it
    const payGroup = await this.db
      .select()
      .from(payGroups)
      .where(
        and(
          eq(payGroups.companyId, user.companyId),
          eq(payGroups.payScheduleId, scheduleId),
        ),
      )
      .execute();

    if (payGroup.length > 0) {
      throw new BadRequestException(
        'Cannot delete pay schedule. Pay group is using this pay schedule',
      );
    }

    await this.db
      .update(paySchedules)
      .set({ isDeleted: true })
      .where(
        and(
          eq(paySchedules.companyId, user.companyId),
          eq(paySchedules.id, scheduleId),
        ),
      )
      .execute();

    await this.auditService.logAction({
      action: 'delete',
      entity: 'pay_schedule',
      entityId: scheduleId,
      userId: user.id,
      details: 'Pay schedule deleted',
      ipAddress: ip,
    });

    // Invalidate caches
    await this.cache.bumpCompanyVersion(user.companyId);
    await this.cache.invalidateTags([
      'paySchedules',
      `company:${user.companyId}:paySchedules`,
      `paySchedule:${scheduleId}`,
    ]);

    return 'Pay frequency deleted successfully';
  }
}
