import { readFileSync } from 'fs';
import { join } from 'path';
import { esc } from 'src/modules/notification/email/email-layout';

/** A line of pay: this payslip's amount, and the year's so far if it's known. */
export type PayLine = { label: string; amount: number; year: number | null };

export type PayslipDocument = {
  reference: string;
  /** Such as "November 2026". */
  period: string;
  paidOn: string | null;
  company: {
    name: string;
    address: string | null;
    logoUrl: string | null;
    email: string | null;
  };
  employee: {
    name: string;
    /** Job title, staff number, tax ID and so on. Empty ones are left out. */
    details: { label: string; value: string | null }[];
    bank: { name: string; lastFour: string } | null;
  };
  earnings: PayLine[];
  gross: PayLine;
  /** The part of gross pay that is a bonus. */
  bonus: number;
  deductions: PayLine[];
  totalDeductions: PayLine;
  /** Paid on top of gross pay, such as an expense. */
  additions: { label: string; amount: number }[];
  netPay: number;
  /** What the company pays on top, never taken from their pay. */
  employerPension: PayLine;
  /** How gross pay and anything added to it was shared out. */
  shares: { tax: number; pension: number; other: number };
};

const ONES =
  ' one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(
    ' ',
  );
const TENS = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(
  ' ',
);

function underThousand(n: number): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const small =
    rest < 20
      ? ONES[rest]
      : TENS[Math.floor(rest / 10)] + (rest % 10 ? `-${ONES[rest % 10]}` : '');
  return [
    hundreds ? `${ONES[hundreds]} hundred` : '',
    hundreds && rest ? 'and' : '',
    small,
  ]
    .filter(Boolean)
    .join(' ');
}

/** 1250000.5 as "One million, two hundred and fifty thousand naira, fifty kobo". */
export function nairaInWords(amount: number): string {
  const total = Math.round(Math.abs(amount) * 100);
  const kobo = total % 100;
  let naira = Math.floor(total / 100);
  const parts: string[] = [];
  for (const [size, name] of [
    [1_000_000_000, 'billion'],
    [1_000_000, 'million'],
    [1_000, 'thousand'],
  ] as const) {
    if (naira >= size) {
      parts.push(`${underThousand(Math.floor(naira / size))} ${name}`);
      naira %= size;
    }
  }
  if (naira > 0 && naira < 100 && parts.length) {
    parts.push(`${parts.pop()} and ${underThousand(naira)}`);
  } else if (naira > 0 || !parts.length) {
    parts.push(naira ? underThousand(naira) : 'zero');
  }
  const words =
    `${parts.join(', ')} naira` + (kobo ? `, ${underThousand(kobo)} kobo` : '');
  return words[0].toUpperCase() + words.slice(1);
}

const figure = (n: number) =>
  `${n < 0 ? '−' : ''}${Math.abs(n).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
const naira = (n: number) => `${n < 0 ? '−' : ''}₦${figure(Math.abs(n))}`;

let fonts: string | undefined;
/** Carried in the page, so a payslip looks the same wherever it's made. */
function fontFaces() {
  fonts ??= (
    [
      ['Figtree', 400, 'Figtree_400Regular.ttf'],
      ['Figtree', 600, 'Figtree_600SemiBold.ttf'],
      ['Bricolage', 600, 'BricolageGrotesque_600SemiBold.ttf'],
    ] as const
  )
    .map(([family, weight, file]) => {
      const data = readFileSync(
        join(process.cwd(), 'templates', 'payslip', file),
      ).toString('base64');
      return `@font-face { font-family: ${family}; font-weight: ${weight}; src: url(data:font/ttf;base64,${data}) }`;
    })
    .join('\n');
  return fonts;
}

let logo: string | undefined;
const centaLogo = () =>
  (logo ??= `data:image/svg+xml;base64,${readFileSync(
    join(process.cwd(), 'templates', 'payslip', 'centahr-logo.svg'),
  ).toString('base64')}`);

const row = (line: PayLine, sum = false) =>
  `<tr${sum ? ' class="sum"' : ''}><td>${esc(line.label)}</td><td>${figure(line.amount)}</td><td>${line.year === null ? '–' : figure(line.year)}</td></tr>`;

const table = (heading: string, lines: PayLine[], total: PayLine) => `<table>
<thead><tr><th>${heading}</th><th>This month</th><th>Year to date</th></tr></thead>
<tbody>${lines.length ? lines.map((line) => row(line)).join('') : '<tr><td colspan="3">None</td></tr>'}</tbody>
<tfoot>${row(total, true)}</tfoot>
</table>`;

function shareBar(p: PayslipDocument) {
  const parts = [
    { label: 'Take-home', amount: p.netPay, colour: '#00626f' },
    { label: 'Tax', amount: p.shares.tax, colour: '#14212b' },
    { label: 'Pension', amount: p.shares.pension, colour: '#7db8bf' },
    { label: 'Other deductions', amount: p.shares.other, colour: '#e3a33c' },
  ].filter((part) => part.amount > 0);
  const whole = parts.reduce((sum, part) => sum + part.amount, 0);
  if (parts.length < 2) return '';
  return `<div class="bar">${parts
    .map((s) => `<i style="flex:${s.amount};background:${s.colour}"></i>`)
    .join('')}</div>
<p class="key">${parts
    .map(
      (s) =>
        `<span><i style="background:${s.colour}"></i>${s.label} ${((s.amount / whole) * 100).toFixed(1)}%</span>`,
    )
    .join('')}</p>`;
}

/** One A4 page, in the company's name. */
export const payslipHtml = (p: PayslipDocument) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Payslip, ${esc(p.period)}, ${esc(p.employee.name)}</title><style>
${fontFaces()}
@page { size: A4; margin: 14mm 16mm }
* { box-sizing: border-box; margin: 0; padding: 0 }
body { font: 400 9.5pt/1.45 Figtree, "Liberation Sans", Arial, sans-serif; color: #4a5866; font-variant-numeric: tabular-nums }
h1, .net { font-family: Bricolage, Figtree, sans-serif; font-weight: 600; color: #14212b; letter-spacing: -0.02em }
b, th, .sum { font-weight: 600; color: #14212b }
header { display: flex; justify-content: space-between; align-items: flex-start; gap: 10mm }
.company { display: flex; align-items: center; gap: 4mm; min-width: 0 }
.company img { max-height: 13mm; max-width: 38mm; object-fit: contain }
.company b { display: block; font-size: 11.5pt }
.title { text-align: right; white-space: nowrap }
h1 { font-size: 20pt; line-height: 1.1 }
.hero { margin-top: 8mm; padding: 7mm; border-radius: 4mm; background: #f0f6f7 }
.top { display: flex; justify-content: space-between; align-items: flex-end; gap: 8mm }
.net { font-size: 31pt; line-height: 1.15; font-variant-numeric: normal }
.paid { text-align: right }
.bar { display: flex; gap: 0.6mm; height: 2.6mm; margin-top: 6mm; border-radius: 1.3mm; overflow: hidden }
.bar i { min-width: 0.8mm }
.key { display: flex; flex-wrap: wrap; gap: 1mm 6mm; margin-top: 2.5mm; font-size: 8.5pt }
.key i { display: inline-block; width: 2.2mm; height: 2.2mm; margin-right: 1.5mm; border-radius: 50% }
.details { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4mm 6mm; margin-top: 7mm }
.details span { display: block; font-size: 8.5pt }
.details b { overflow-wrap: anywhere }
.pay { display: grid; grid-template-columns: 1fr 1fr; gap: 9mm; margin-top: 8mm; align-items: start }
table { width: 100%; border-collapse: collapse; font-size: 8.8pt }
th { padding-bottom: 2mm; border-bottom: 0.4mm solid #14212b; text-align: left; font-size: 8pt }
th:first-child { font-size: 10.5pt }
td { padding: 2mm 0; border-bottom: 0.2mm solid #e4e7eb; color: #14212b }
td:first-child { padding-right: 2mm; color: #4a5866 }
td:nth-child(3) { color: #4a5866 }
th:not(:first-child), td:not(:first-child) { padding-left: 2mm; text-align: right; white-space: nowrap }
.sum td { border-bottom: 0; color: #14212b }
.note { font-size: 8.5pt }
.sums { margin-top: 7mm; padding: 5mm 7mm; border: 0.3mm solid #d5dae0; border-radius: 4mm; break-inside: avoid }
.sums p { display: flex; justify-content: space-between; padding: 0.9mm 0; color: #4a5866 }
.sums p.result { margin-top: 1.5mm; padding-top: 2.5mm; border-top: 0.2mm solid #d5dae0; font-size: 11.5pt; font-weight: 600; color: #14212b }
.employer { margin-top: 6mm; break-inside: avoid }
footer { display: flex; justify-content: space-between; align-items: center; gap: 8mm; margin-top: 7mm; padding-top: 4mm; border-top: 0.2mm solid #e4e7eb; font-size: 8.5pt }
footer .by { display: flex; align-items: center; gap: 2mm; white-space: nowrap }
footer .by img { height: 3.6mm }
</style></head><body>
<header>
<div class="company">${p.company.logoUrl ? `<img src="${esc(p.company.logoUrl)}" alt="">` : ''}<div><b>${esc(p.company.name)}</b>${p.company.address ? esc(p.company.address) : ''}</div></div>
<div class="title"><h1>Payslip</h1><p>${esc(p.period)}</p></div>
</header>
<section class="hero">
<div class="top"><div><p>Net pay</p><p class="net">${naira(p.netPay)}</p></div>
<div class="paid">${p.paidOn ? `<p>Paid on <b>${esc(p.paidOn)}</b></p>` : ''}${p.employee.bank ? `<p>to ${esc(p.employee.bank.name)}, account ending <b>${esc(p.employee.bank.lastFour)}</b></p>` : ''}</div></div>
<p>${nairaInWords(p.netPay)}</p>
${shareBar(p)}
</section>
<section class="details">${[
  { label: 'Name', value: p.employee.name },
  ...p.employee.details,
]
  .filter((d) => d.value)
  .map((d) => `<div><span>${esc(d.label)}</span><b>${esc(d.value)}</b></div>`)
  .join('')}</section>
<section class="pay">
<div>${table('Earnings', p.earnings, p.gross)}${p.bonus > 0 ? `<p class="note">Includes a bonus of ${naira(p.bonus)}.</p>` : ''}</div>
<div>${table('Deductions', p.deductions, p.totalDeductions)}</div>
</section>
<section class="sums">
<p><span>Gross pay</span><span>${naira(p.gross.amount)}</span></p>
<p><span>Less total deductions</span><span>${naira(-p.totalDeductions.amount)}</span></p>
${p.additions.map((a) => `<p><span>Plus ${esc(a.label)}</span><span>${naira(a.amount)}</span></p>`).join('')}
<p class="result"><span>Net pay</span><span>${naira(p.netPay)}</span></p>
</section>
${
  p.employerPension.amount > 0
    ? `<p class="employer"><b>${esc(p.company.name)} also adds ${naira(p.employerPension.amount)} to your pension</b>, ${naira(p.employerPension.year ?? 0)} so far this year. This is on top of your pay.</p>`
    : ''
}
<footer><div>${p.company.email ? `<p>Questions about this payslip? Write to ${esc(p.company.email)}.</p>` : ''}<p>Ref ${esc(p.reference)}</p></div><p class="by">Powered by <img src="${centaLogo()}" alt="CentaHR"></p></footer>
</body></html>`;
