import { BadRequestException } from '@nestjs/common';

/**
 * A measured task, or KPI: a unit, where it started, the target, and whether
 * higher or lower is better. "Sales: ₦0 → ₦10m" increases; "Cost per hire:
 * ₦300k → ₦200k" decreases. A task without a target is a milestone task,
 * tracked by its progress percentage as before.
 */
export const KPI_UNITS = ['currency', 'percent', 'number'] as const;
export type KpiUnit = (typeof KPI_UNITS)[number];
export const KPI_DIRECTIONS = ['increase', 'decrease'] as const;
export type KpiDirection = (typeof KPI_DIRECTIONS)[number];

export type Kpi = {
  unit: KpiUnit;
  start: number;
  target: number;
  direction: KpiDirection;
};

export type KpiStatus = 'achieved' | 'on_track' | 'at_risk' | 'off_track';

/** How far from start to target an actual value is: 0 at the start, 1 at the target, more beyond. */
export function achievement(kpi: Kpi, actual: number | null): number {
  if (actual === null || !Number.isFinite(actual)) return 0;
  const span =
    kpi.direction === 'increase'
      ? kpi.target - kpi.start
      : kpi.start - kpi.target;
  const moved =
    kpi.direction === 'increase' ? actual - kpi.start : kpi.start - actual;
  if (span <= 0) return moved >= 0 ? 1 : 0;
  return Math.max(0, moved / span);
}

/** The task's progress percentage for an actual value: achievement, capped at 100. */
export const progressFor = (kpi: Kpi, actual: number) =>
  Math.min(100, Math.round(achievement(kpi, actual) * 100));

/**
 * The value a progress percentage stands for, for clients that only send a
 * percentage (the 2.0 app): that share of the way from start to target.
 */
export const valueAtProgress = (kpi: Kpi, progress: number) =>
  Math.round((kpi.start + ((kpi.target - kpi.start) * progress) / 100) * 100) /
  100;

/**
 * On track when achievement keeps up with the time gone (less 10 points),
 * at risk within 25 points, off track beyond that. Achieved at the target.
 */
export function kpiStatus(
  kpi: Kpi,
  actual: number | null,
  startDate: string | null | undefined,
  dueDate: string | null | undefined,
  today = new Date(),
): KpiStatus {
  const done = achievement(kpi, actual);
  if (done >= 1) return 'achieved';
  const start = startDate ? new Date(startDate).getTime() : NaN;
  const end = dueDate ? new Date(dueDate).getTime() : NaN;
  const elapsed =
    Number.isFinite(start) && Number.isFinite(end) && end > start
      ? Math.min(1, Math.max(0, (today.getTime() - start) / (end - start)))
      : 0;
  if (done >= elapsed - 0.1) return 'on_track';
  if (done >= elapsed - 0.25) return 'at_risk';
  return 'off_track';
}

/** The KPI on a task row, or null for a milestone task. */
export function kpiOf(row: {
  kpiUnit?: string | null;
  kpiStart?: string | number | null;
  kpiTarget?: string | number | null;
  kpiDirection?: string | null;
}): Kpi | null {
  if (!row.kpiUnit || row.kpiTarget === null || row.kpiTarget === undefined) {
    return null;
  }
  return {
    unit: row.kpiUnit as KpiUnit,
    start: Number(row.kpiStart ?? 0),
    target: Number(row.kpiTarget),
    direction: (row.kpiDirection as KpiDirection) ?? 'increase',
  };
}

/** What the API shows for a measured task. */
export function kpiView(
  kpi: Kpi | null,
  actual: number | null,
  startDate?: string | null,
  dueDate?: string | null,
) {
  if (!kpi) return null;
  return {
    ...kpi,
    actual,
    achievement: Math.round(achievement(kpi, actual) * 100),
    status: kpiStatus(kpi, actual, startDate, dueDate),
  };
}

type KpiInput = {
  kpiUnit?: string | null;
  kpiStart?: number | string | null;
  kpiTarget?: number | string | null;
  kpiDirection?: string | null;
};

const KPI_KEYS = ['kpiUnit', 'kpiStart', 'kpiTarget', 'kpiDirection'] as const;

/**
 * The KPI columns to save from a create or update request, checked. Sending
 * a null unit turns a measured task back into a milestone task. On an
 * update, pass the saved columns as `current`: anything the request leaves
 * out keeps its saved value. Returns undefined when the request doesn't
 * touch the KPI.
 */
export function kpiColumns(input: KpiInput, current: KpiInput = {}) {
  const sent = (key: (typeof KPI_KEYS)[number]) => input[key] !== undefined;
  if (!KPI_KEYS.some(sent)) return undefined;
  if (sent('kpiUnit') && !input.kpiUnit) {
    return {
      kpiUnit: null,
      kpiStart: null,
      kpiTarget: null,
      kpiDirection: null,
    };
  }
  const pick = (key: (typeof KPI_KEYS)[number]) =>
    sent(key) ? input[key] : current[key];
  const unit = pick('kpiUnit');
  if (!unit || !KPI_UNITS.includes(unit as KpiUnit)) {
    throw new BadRequestException(
      'Choose a unit: currency, percent or number.',
    );
  }
  const direction = pick('kpiDirection') ?? 'increase';
  if (!KPI_DIRECTIONS.includes(direction as KpiDirection)) {
    throw new BadRequestException('Choose whether higher or lower is better.');
  }
  const rawTarget = pick('kpiTarget');
  const target = Number(rawTarget);
  const start = Number(pick('kpiStart') ?? 0);
  if (
    rawTarget === null ||
    rawTarget === undefined ||
    !Number.isFinite(target)
  ) {
    throw new BadRequestException('Set a target for this KPI.');
  }
  if (!Number.isFinite(start)) {
    throw new BadRequestException('The starting value must be a number.');
  }
  if (direction === 'increase' ? target <= start : target >= start) {
    throw new BadRequestException(
      direction === 'increase'
        ? 'The target must be above the starting value.'
        : 'The target must be below the starting value, since lower is better.',
    );
  }
  return {
    kpiUnit: unit,
    kpiStart: String(start),
    kpiTarget: String(target),
    kpiDirection: direction,
  };
}
