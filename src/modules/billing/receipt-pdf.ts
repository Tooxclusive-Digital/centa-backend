import { chromium } from 'playwright-chromium';
import { esc } from 'src/modules/notification/email/email-layout';
import { longDay } from './purchase-rules';
import type { BillLine, BillTo } from './schema/billing-payments.schema';

type Party = {
  name: string;
  address: string | null;
  taxId: string | null;
};

export type Receipt = {
  receiptNumber: string | null;
  paidAt: Date | null;
  from: Party & { email: string };
  billTo: BillTo | null;
  lines: BillLine[];
  amountNGN: number;
  paidWith: string | null;
  planName: string | null;
  periodEnd: Date | null;
};

const naira = (amount: number) =>
  `${amount < 0 ? '−' : ''}₦${Math.abs(amount).toLocaleString('en-NG')}`;

const party = (label: string, who: Party) => `<div>
<p class="label">${label}</p>
<p class="who">${esc(who.name)}</p>
${who.address ? `<p>${esc(who.address).replace(/\n/g, '<br>')}</p>` : ''}
${who.taxId ? `<p>Tax ID: ${esc(who.taxId)}</p>` : ''}
</div>`;

/** One A4 page. */
export const receiptHtml = (r: Receipt) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Receipt ${esc(r.receiptNumber)}</title><style>
@page { size: A4; margin: 0 }
* { box-sizing: border-box; margin: 0 }
body { font-family: "Helvetica Neue", Helvetica, Arial, "Liberation Sans", "Noto Sans", sans-serif; font-size: 10.5pt; line-height: 1.5; color: #4a5866; padding: 20mm }
header { display: flex; justify-content: space-between; align-items: center }
.brand { font-size: 20pt; font-weight: 700; color: #14212b; letter-spacing: -0.02em }
.brand b { color: #fe4b60 }
.paid { border-radius: 10mm; padding: 1mm 4mm; font-size: 10pt; font-weight: 600; background: #ecf7f1; color: #11573a }
h1 { margin-top: 16mm; font-size: 24pt; line-height: 1.2; color: #14212b }
.total { margin-top: 6mm; font-size: 30pt; font-weight: 700; line-height: 1.1; color: #14212b }
.parties { display: grid; grid-template-columns: 1fr 1fr; gap: 12mm; margin-top: 12mm; padding-top: 8mm; border-top: 0.3mm solid #e4e7eb }
.label { font-size: 9.5pt; color: #6b7785 }
.who { font-size: 11.5pt; font-weight: 600; color: #14212b }
table { width: 100%; margin-top: 12mm; border-collapse: collapse }
th { padding: 0 0 2.5mm; border-bottom: 0.3mm solid #14212b; font-size: 9.5pt; font-weight: 600; text-align: left; color: #14212b }
td { padding: 3.5mm 0; border-bottom: 0.3mm solid #e4e7eb; vertical-align: top }
td:first-child { padding-right: 6mm; color: #14212b }
th:last-child, td:last-child { text-align: right; white-space: nowrap; color: #14212b }
tr.sum td { border-bottom: 0; font-size: 12pt; font-weight: 700; color: #14212b }
.how { display: grid; grid-template-columns: 1fr 1fr; gap: 12mm; margin-top: 10mm }
footer { margin-top: 16mm; padding-top: 6mm; border-top: 0.3mm solid #e4e7eb; font-size: 9.5pt }
</style></head><body>
<header><p class="brand"><b>Centa</b>HR</p><p class="paid">Paid</p></header>
<h1>Receipt</h1>
<p>${esc(r.receiptNumber)}${r.paidAt ? `, ${longDay(r.paidAt)}` : ''}</p>
<p class="total">${naira(r.amountNGN)}</p>
<div class="parties">
${party('From', r.from)}
${r.billTo ? party('To', r.billTo) : ''}
</div>
<table><thead><tr><th>What for</th><th>How it’s worked out</th><th>Amount</th></tr></thead><tbody>
${r.lines
  .map(
    (line) =>
      `<tr><td>${esc(line.label)}</td><td>${esc(line.note)}</td><td>${naira(line.amount)}</td></tr>`,
  )
  .join('\n')}
<tr class="sum"><td colspan="2">Total paid</td><td>${naira(r.amountNGN)}</td></tr>
</tbody></table>
<div class="how">
<div><p class="label">Paid with</p><p class="who">${esc(r.paidWith)}</p></div>
${r.periodEnd ? `<div><p class="label">Paid up to</p><p class="who">${longDay(r.periodEnd)}</p></div>` : ''}
</div>
<footer>Questions about this receipt? Write to ${esc(r.from.email)}.</footer>
</body></html>`;

export async function receiptPdf(receipt: Receipt): Promise<Buffer> {
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setContent(receiptHtml(receipt), { waitUntil: 'load' });
    return await page.pdf({ format: 'A4', printBackground: true });
  } finally {
    await browser.close();
  }
}
