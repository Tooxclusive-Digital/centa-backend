import Decimal from 'decimal.js';

/**
 * Personal income tax bands under the Nigeria Tax Act 2025, as running upper
 * limits of chargeable income: the first ₦800,000 at 0%, the next ₦2,200,000
 * at 15%, the next ₦9,000,000 at 18%, the next ₦13,000,000 at 21%, the next
 * ₦25,000,000 at 23%, and everything above ₦50,000,000 at 25%.
 */
export const PAYE_BANDS: readonly { upTo: number | null; rate: number }[] = [
  { upTo: 800_000, rate: 0 },
  { upTo: 3_000_000, rate: 0.15 },
  { upTo: 12_000_000, rate: 0.18 },
  { upTo: 25_000_000, rate: 0.21 },
  { upTo: 50_000_000, rate: 0.23 },
  { upTo: null, rate: 0.25 },
];

/** Rent relief: 20% of the rent paid in the year, up to ₦500,000. */
export const RENT_RELIEF_RATE = 0.2;
export const RENT_RELIEF_CAP = 500_000;

const ZERO = new Decimal(0);

export function rentRelief(annualRent: Decimal.Value | null | undefined) {
  const rent = Decimal.max(new Decimal(annualRent || 0), ZERO);
  return Decimal.min(rent.mul(RENT_RELIEF_RATE), RENT_RELIEF_CAP);
}

/** Tax on a year's chargeable income, band by band. */
export function taxOnChargeableIncome(chargeable: Decimal.Value) {
  const income = Decimal.max(new Decimal(chargeable), ZERO);
  let tax = ZERO;
  let lower = ZERO;
  for (const band of PAYE_BANDS) {
    if (income.lte(lower)) break;
    const upper = band.upTo === null ? income : Decimal.min(income, band.upTo);
    tax = tax.plus(upper.minus(lower).mul(band.rate));
    if (band.upTo === null) break;
    lower = new Decimal(band.upTo);
  }
  return tax;
}

/**
 * A year's PAYE: gross pay, less pension, NHF and rent relief, taxed in bands.
 * Amounts are yearly, in naira.
 */
export function annualPaye(input: {
  annualGross: Decimal.Value;
  annualPension?: Decimal.Value;
  annualNhf?: Decimal.Value;
  annualRent?: Decimal.Value | null;
}) {
  const relief = rentRelief(input.annualRent);
  const chargeable = Decimal.max(
    new Decimal(input.annualGross)
      .minus(input.annualPension ?? 0)
      .minus(input.annualNhf ?? 0)
      .minus(relief),
    ZERO,
  );
  return {
    paye: taxOnChargeableIncome(chargeable).toDecimalPlaces(
      2,
      Decimal.ROUND_HALF_UP,
    ),
    taxableIncome: chargeable.toDecimalPlaces(2, Decimal.ROUND_HALF_UP),
    rentRelief: relief.toDecimalPlaces(2, Decimal.ROUND_HALF_UP),
  };
}

type Pay = {
  gross: Decimal.Value;
  pension: Decimal.Value;
  nhf: Decimal.Value;
};

/**
 * One month's PAYE. Their usual pay is taxed as a twelfth of a year of it.
 * What comes once, such as a bonus, is counted once in that year, so its tax
 * is what it adds to the year's. Amounts are for the month, in naira.
 */
export function monthlyPaye(input: {
  usual: Pay;
  once: Pay;
  annualRent?: Decimal.Value | null;
}) {
  const { usual, once, annualRent } = input;
  const yearOf = (extra: Pay) =>
    annualPaye({
      annualGross: new Decimal(usual.gross).mul(12).plus(extra.gross),
      annualPension: new Decimal(usual.pension).mul(12).plus(extra.pension),
      annualNhf: new Decimal(usual.nhf).mul(12).plus(extra.nhf),
      annualRent,
    });
  const year = yearOf({ gross: 0, pension: 0, nhf: 0 });
  const withOnce = yearOf(once);
  const month = (usualYear: Decimal, fullYear: Decimal) =>
    Decimal.max(
      usualYear.div(12).plus(fullYear.minus(usualYear)),
      ZERO,
    ).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  return {
    paye: month(year.paye, withOnce.paye),
    taxableIncome: month(year.taxableIncome, withOnce.taxableIncome),
  };
}
