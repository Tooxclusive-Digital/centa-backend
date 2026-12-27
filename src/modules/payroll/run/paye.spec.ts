import {
  annualPaye,
  monthlyPaye,
  rentRelief,
  taxOnChargeableIncome,
} from './paye';

describe('PAYE under the Nigeria Tax Act 2025', () => {
  it('charges nothing on the first ₦800,000', () => {
    expect(taxOnChargeableIncome(800_000).toNumber()).toBe(0);
  });

  it('taxes the next ₦2.2m at 15%', () => {
    expect(taxOnChargeableIncome(3_000_000).toNumber()).toBe(330_000);
  });

  it('treats the band limits as widths, not running totals', () => {
    // 0 + 330,000 + 9m × 18% + 13m × 21% + 25m × 23%
    expect(taxOnChargeableIncome(50_000_000).toNumber()).toBe(
      330_000 + 1_620_000 + 2_730_000 + 5_750_000,
    );
    // Then 25% above ₦50m.
    expect(taxOnChargeableIncome(60_000_000).toNumber()).toBe(
      330_000 + 1_620_000 + 2_730_000 + 5_750_000 + 2_500_000,
    );
  });

  it('gives rent relief of 20% of rent, up to ₦500,000', () => {
    expect(rentRelief(1_000_000).toNumber()).toBe(200_000);
    expect(rentRelief(5_000_000).toNumber()).toBe(500_000);
    expect(rentRelief(null).toNumber()).toBe(0);
    expect(rentRelief(-1).toNumber()).toBe(0);
  });

  it('matches the help centre payslip example', () => {
    // ₦500,000 a month: pension 8% of ₦425,000, NHF 2.5% of ₦250,000,
    // and ₦1m a year in rent.
    const result = annualPaye({
      annualGross: 6_000_000,
      annualPension: 34_000 * 12,
      annualNhf: 6_250 * 12,
      annualRent: 1_000_000,
    });
    expect(result.rentRelief.toNumber()).toBe(200_000);
    expect(result.taxableIncome.toNumber()).toBe(5_317_000);
    expect(result.paye.toNumber()).toBe(747_060);
    expect(result.paye.div(12).toDecimalPlaces(0).toNumber()).toBe(62_255);
  });

  it('counts a bonus once in the year', () => {
    const none = { gross: 0, pension: 0, nhf: 0 };
    const usual = { gross: 200_000, pension: 0, nhf: 0 };
    // ₦2.4m a year: 15% of ₦1.6m, a twelfth at a time.
    expect(monthlyPaye({ usual, once: none }).paye.toNumber()).toBe(20_000);
    // ₦600,000 of the bonus at 15%, and ₦400,000 at 18%.
    const month = monthlyPaye({ usual, once: { ...none, gross: 1_000_000 } });
    expect(month.paye.toNumber()).toBe(20_000 + 90_000 + 72_000);
    expect(month.taxableIncome.toNumber()).toBe(1_200_000);
    // Less pay than usual can bring the month's tax down, but not below zero.
    const less = monthlyPaye({ usual, once: { ...none, gross: -500_000 } });
    expect(less.paye.toNumber()).toBe(0);
  });

  it('never goes below zero', () => {
    expect(
      annualPaye({
        annualGross: 100_000,
        annualPension: 200_000,
      }).paye.toNumber(),
    ).toBe(0);
  });
});
