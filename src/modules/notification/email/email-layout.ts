/**
 * The one layout every CentaHR email is built on: a white page, a 600px
 * column, the logo top left, one headline, a short run of blocks and a
 * footer. Type and hairlines do the work; there are no cards, shadows or
 * coloured bands for Outlook or dark mode to break.
 *
 * Two kinds of sender share it:
 * - CentaHR mail (sign-in, approvals, reviews, billing) carries the CentaHR
 *   logo;
 * - company mail to outsiders (job offers) carries the company's logo or
 *   name, with "Sent with CentaHR" in the footer.
 *
 * Templates describe an email as an EmailSpec and call renderEmail(). The
 * plain-text version is built from the same spec and travels inside the
 * HTML as a marker comment; ResendProvider lifts it out into the message's
 * text part (see plain-text.ts).
 *
 * Every `html` field is trusted markup: callers escape anything that came
 * from a person (names, messages) with esc() before putting it in one.
 * Every other string field is escaped here.
 */
import { attachPlainText, htmlToText } from './plain-text';

/** Figtree, the app's own typeface, where the mail client loads web fonts. */
export const EMAIL_FONT =
  "Figtree,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO =
  "ui-monospace,SFMono-Regular,Menlo,Consolas,'Courier New',monospace";

/** The dashboard's own tokens. */
export const EMAIL_COLORS = {
  ink: '#14212b',
  copy: '#4a5866',
  muted: '#6b7785',
  line: '#e4e7eb',
  panel: '#f5f7f9',
  accent: '#00626f',
} as const;

const {
  ink: INK,
  copy: COPY,
  muted: MUTED,
  line: LINE,
  panel: PANEL,
  accent: ACCENT,
} = EMAIL_COLORS;

/** Hosted on the help centre, so it never sits in a company's files. */
const LOGO_URL = 'https://support.centahr.com/img/centa-logo.png';
const SITE_URL = 'https://centahr.com';
const HELP_URL = 'https://support.centahr.com';

const TONES = {
  neutral: { bg: PANEL, title: INK, text: COPY },
  success: { bg: '#ecf7f1', title: '#11573a', text: '#1d4d36' },
  warning: { bg: '#fff4e0', title: '#7a4b00', text: '#5c4313' },
  critical: { bg: '#fff1f2', title: '#a3202f', text: '#6e231d' },
} as const;

export type EmailBrand =
  | { kind: 'platform' }
  | {
      kind: 'company';
      name: string;
      logoUrl?: string | null;
    };

export const PLATFORM_BRAND: EmailBrand = { kind: 'platform' };

/** A company's own mail to someone outside it, such as a candidate. */
export function companyBrand(
  name: string | null | undefined,
  logoUrl?: string | null,
): EmailBrand {
  return { kind: 'company', name: name?.trim() || 'Your company', logoUrl };
}

export type FactRow = {
  label: string;
  /** Trusted HTML. */
  value: string;
  strong?: boolean;
};

/** Lets templates write `cond && block`; falsy entries are skipped. */
export type Maybe<T> = T | null | undefined | false | '' | 0;

export type EmailBlock =
  | { type: 'text'; html: string }
  | { type: 'heading'; text: string }
  | { type: 'facts'; rows: Maybe<FactRow>[] }
  | { type: 'highlight'; label?: string; value: string; detail?: string }
  | { type: 'code'; value: string }
  | {
      type: 'button';
      label: string;
      href: string;
      /** Prints the URL underneath for clients that block buttons. */
      showLink?: boolean;
    }
  | { type: 'links'; links: { label: string; href: string }[] }
  | { type: 'note'; html: string }
  | {
      type: 'callout';
      tone: keyof typeof TONES;
      title?: string;
      html: string;
    }
  | { type: 'quote'; html: string }
  | { type: 'list'; items: string[] }
  | { type: 'steps'; items: { title: string; html: string }[] }
  | { type: 'divider' };

export interface EmailSpec {
  brand: EmailBrand;
  /** The document title; most clients never show it. */
  title: string;
  /** Shown after the subject in the inbox list. */
  preheader: string;
  /** A short grey line above the headline, e.g. "Acme Ltd". */
  eyebrow?: string;
  headline: string;
  /** Trusted HTML. */
  intro?: string;
  blocks?: Maybe<EmailBlock>[];
  /** Why the reader got this email. Trusted HTML. */
  footerNote?: string;
}

export function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Only http(s) and mailto links: a stored `javascript:` mustn't go live. */
function safeHref(href: string): string {
  const raw = String(href ?? '').trim();
  return /^(https?:|mailto:|tel:)/i.test(raw) ? esc(raw) : '#';
}

export const strong = (text: unknown) =>
  `<strong style="color:${INK};font-weight:700">${esc(text)}</strong>`;

export function link(label: unknown, href: string): string {
  return `<a href="${safeHref(href)}" target="_blank" style="color:inherit;text-decoration:underline">${esc(label)}</a>`;
}

export function mailto(address: string): string {
  return link(address, `mailto:${address}`);
}

/**
 * A `From` header with a display name. Some senders put a company's name
 * in it; strip what would let that break out of the header.
 */
export function fromHeader(displayName: string, address: string): string {
  const safe = displayName.replace(/[<>"\r\n]/g, '').trim();
  return safe ? `${safe} <${address}>` : address;
}

/* ------------------------------------------------------------------ */
/* Blocks                                                              */
/* ------------------------------------------------------------------ */

type Rendered = { html: string; text: string };

const pad = (top: number, inner: string) =>
  `<tr><td class="px" style="padding:${top}px 40px 0 40px">${inner}</td></tr>`;

const p = (html: string, size = 16, color: string = COPY, extra = '') =>
  `<p style="margin:0;font-family:${EMAIL_FONT};font-size:${size}px;line-height:${size >= 16 ? 26 : 22}px;color:${color};${extra}">${html}</p>`;

function factRows(rows: FactRow[]): string {
  return rows
    .map(
      (r, i) => `<tr>
<td valign="top" style="padding:11px 16px 11px 0;${i ? `border-top:1px solid ${LINE};` : ''}font-family:${EMAIL_FONT};font-size:14px;line-height:22px;color:${MUTED};white-space:nowrap">${esc(r.label)}</td>
<td valign="top" align="right" style="padding:11px 0;${i ? `border-top:1px solid ${LINE};` : ''}font-family:${EMAIL_FONT};font-size:15px;line-height:22px;color:${INK};font-weight:${r.strong ? 700 : 600};text-align:right">${r.value}</td></tr>`,
    )
    .join('');
}

const table = (inner: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse">${inner}</table>`;

function renderBlock(block: EmailBlock): Rendered {
  switch (block.type) {
    case 'text':
      return { html: p(block.html), text: htmlToText(block.html) };

    case 'heading':
      return {
        html: `<h2 style="margin:0;font-family:${EMAIL_FONT};font-size:17px;line-height:24px;font-weight:700;color:${INK}">${esc(block.text)}</h2>`,
        text: block.text.toUpperCase(),
      };

    case 'note':
      return { html: p(block.html, 14, MUTED), text: htmlToText(block.html) };

    case 'facts': {
      const rows = block.rows.filter(Boolean) as FactRow[];
      return {
        html: table(factRows(rows)),
        text: rows.map((r) => `${r.label}: ${htmlToText(r.value)}`).join('\n'),
      };
    }

    case 'highlight':
      return {
        html: `${block.label ? `<p style="margin:0 0 4px;font-family:${EMAIL_FONT};font-size:14px;line-height:20px;color:${MUTED}">${esc(block.label)}</p>` : ''}<p style="margin:0;font-family:${EMAIL_FONT};font-size:24px;line-height:32px;font-weight:800;letter-spacing:-0.3px;color:${INK}">${esc(block.value)}</p>${block.detail ? `<p style="margin:4px 0 0;font-family:${EMAIL_FONT};font-size:15px;line-height:22px;color:${COPY}">${esc(block.detail)}</p>` : ''}`,
        text: [block.label, block.value, block.detail]
          .filter(Boolean)
          .join('\n'),
      };

    case 'code':
      return {
        html: `<p style="margin:0;font-family:${MONO};font-size:36px;line-height:44px;font-weight:700;letter-spacing:10px;color:${INK}">${esc(block.value)}</p>`,
        text: block.value,
      };

    case 'button': {
      const href = safeHref(block.href);
      const button = `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td bgcolor="${ACCENT}" style="border-radius:8px;background:${ACCENT};mso-padding-alt:14px 24px"><a href="${href}" target="_blank" style="display:inline-block;padding:14px 24px;font-family:${EMAIL_FONT};font-size:15px;line-height:20px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:8px">${esc(block.label)}</a></td></tr></table>`;
      const fallback = block.showLink
        ? `<p style="margin:16px 0 0;font-family:${EMAIL_FONT};font-size:13px;line-height:20px;color:${MUTED};word-break:break-all">If the button doesn't work, paste this link into your browser:<br><a href="${href}" target="_blank" style="color:${MUTED}">${esc(block.href)}</a></p>`
        : '';
      return {
        html: button + fallback,
        text: `${block.label}: ${block.href}`,
      };
    }

    case 'links':
      return {
        html: p(
          block.links
            .map(
              (l) =>
                `<a href="${safeHref(l.href)}" target="_blank" style="color:${INK};text-decoration:underline">${esc(l.label)}</a>`,
            )
            .join(
              `<span style="color:${LINE}">&nbsp;&nbsp;|&nbsp;&nbsp;</span>`,
            ),
          15,
        ),
        text: block.links.map((l) => `${l.label}: ${l.href}`).join('\n'),
      };

    case 'callout': {
      const t = TONES[block.tone];
      return {
        html: table(
          `<tr><td style="background:${t.bg};border-radius:10px;padding:16px 20px">${block.title ? `<p style="margin:0 0 4px;font-family:${EMAIL_FONT};font-size:15px;line-height:22px;font-weight:700;color:${t.title}">${esc(block.title)}</p>` : ''}${p(block.html, 15, t.text)}</td></tr>`,
        ),
        text: [block.title, htmlToText(block.html)].filter(Boolean).join('\n'),
      };
    }

    case 'quote':
      return {
        html: table(
          `<tr><td style="background:${PANEL};border-radius:10px;padding:16px 20px">${p(block.html, 15, INK, 'white-space:pre-wrap')}</td></tr>`,
        ),
        text: htmlToText(block.html)
          .split('\n')
          .map((l) => `> ${l}`)
          .join('\n'),
      };

    case 'list':
      return {
        html: table(
          block.items
            .map(
              (
                item,
              ) => `<tr><td width="20" valign="top" style="padding:3px 0;font-family:${EMAIL_FONT};font-size:16px;line-height:26px;color:${MUTED}">&bull;</td>
<td valign="top" style="padding:3px 0;font-family:${EMAIL_FONT};font-size:16px;line-height:26px;color:${COPY}">${item}</td></tr>`,
            )
            .join(''),
        ),
        text: block.items.map((i) => `- ${htmlToText(i)}`).join('\n'),
      };

    case 'steps':
      return {
        html: table(
          block.items
            .map(
              (
                s,
                i,
              ) => `<tr><td width="32" valign="top" style="padding:${i ? 16 : 0}px 0 0;font-family:${EMAIL_FONT};font-size:16px;line-height:24px;font-weight:800;color:${ACCENT}">${i + 1}</td>
<td valign="top" style="padding:${i ? 16 : 0}px 0 0"><p style="margin:0;font-family:${EMAIL_FONT};font-size:16px;line-height:24px;font-weight:700;color:${INK}">${esc(s.title)}</p>${p(s.html, 15, COPY, 'margin-top:2px')}</td></tr>`,
            )
            .join(''),
        ),
        text: block.items
          .map((s, i) => `${i + 1}. ${s.title}\n   ${htmlToText(s.html)}`)
          .join('\n'),
      };

    case 'divider':
      return {
        html: `<div style="border-top:1px solid ${LINE};height:1px;line-height:1px;font-size:1px">&nbsp;</div>`,
        text: '',
      };
  }
}

/** Space above a block, so related blocks sit closer than unrelated ones. */
function gapBefore(block: EmailBlock, prev: EmailBlock | null): number {
  if (!prev) return 28;
  if (block.type === 'button') return 32;
  if (prev.type === 'heading') return 10;
  if (block.type === 'heading') return 36;
  if (block.type === 'note' && prev.type === 'button') return 20;
  if (block.type === 'text' && prev.type === 'text') return 16;
  return 24;
}

/* ------------------------------------------------------------------ */
/* Header and footer                                                   */
/* ------------------------------------------------------------------ */

function header(brand: EmailBrand): string {
  if (brand.kind === 'platform') {
    return `<a href="${SITE_URL}" target="_blank" style="text-decoration:none"><img src="${LOGO_URL}" width="116" height="36" alt="CentaHR" style="display:block;width:116px;height:auto;border:0"></a>`;
  }
  if (brand.logoUrl && /^https?:/i.test(brand.logoUrl)) {
    // Outlook sizes by the width attribute; everything else by the CSS.
    return `<img src="${esc(brand.logoUrl)}" width="140" alt="${esc(brand.name)}" style="display:block;width:auto;height:auto;max-height:44px;max-width:180px;border:0">`;
  }
  return `<p style="margin:0;font-family:${EMAIL_FONT};font-size:18px;line-height:24px;font-weight:800;letter-spacing:-0.2px;color:${INK}">${esc(brand.name)}</p>`;
}

function footer(spec: EmailSpec): Rendered {
  const small = (html: string, top = 0) =>
    `<p style="margin:${top}px 0 0;font-family:${EMAIL_FONT};font-size:13px;line-height:20px;color:${MUTED}">${html}</p>`;
  const a = (label: string, href: string) =>
    `<a href="${href}" target="_blank" style="color:${MUTED};text-decoration:underline">${label}</a>`;

  const note = spec.footerNote ? small(spec.footerNote) : '';
  const top = spec.footerNote ? 12 : 0;
  const brand = spec.brand;

  if (brand.kind === 'platform') {
    return {
      html:
        note +
        small(
          `CentaHR &nbsp;&middot;&nbsp; ${a('Help centre', HELP_URL)} &nbsp;&middot;&nbsp; ${a('centahr.com', SITE_URL)}`,
          top,
        ),
      text: [
        spec.footerNote ? htmlToText(spec.footerNote) : '',
        `CentaHR · Help centre: ${HELP_URL}`,
      ]
        .filter(Boolean)
        .join('\n'),
    };
  }

  return {
    html:
      note +
      small(esc(brand.name), top) +
      small(`Sent with ${a('CentaHR', SITE_URL)}`, 4),
    text: [
      spec.footerNote ? htmlToText(spec.footerNote) : '',
      brand.name,
      'Sent with CentaHR',
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

/* ------------------------------------------------------------------ */
/* Document                                                            */
/* ------------------------------------------------------------------ */

export function renderEmail(spec: EmailSpec): string {
  const blocks = (spec.blocks?.filter(Boolean) ?? []) as EmailBlock[];

  let prev: EmailBlock | null = null;
  const body: string[] = [];
  const text: string[] = [];
  for (const block of blocks) {
    const r = renderBlock(block);
    body.push(pad(gapBefore(block, prev), r.html));
    if (r.text) text.push(r.text);
    prev = block;
  }

  const foot = footer(spec);
  const filler = '&#847;&zwnj;&nbsp;'.repeat(40);

  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(spec.title)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700;800&display=swap">
<!--[if mso]><style>body,table,td,p,a,h1,h2{font-family:Arial,Helvetica,sans-serif !important}</style><![endif]-->
<style>
body{margin:0;padding:0;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
table{border-collapse:collapse}
img{border:0;outline:none;text-decoration:none}
@media (max-width:620px){
.px{padding-left:20px !important;padding-right:20px !important}
.h1{font-size:24px !important;line-height:30px !important}
}
</style>
</head>
<body style="margin:0;padding:0;background:#ffffff">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all">${esc(spec.preheader)}${filler}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">
<tr><td class="px" style="padding:44px 40px 0 40px">${header(spec.brand)}</td></tr>
<tr><td class="px" style="padding:40px 40px 0 40px">
${spec.eyebrow ? `<p style="margin:0 0 8px;font-family:${EMAIL_FONT};font-size:14px;line-height:20px;font-weight:600;color:${MUTED}">${esc(spec.eyebrow)}</p>` : ''}
<h1 class="h1" style="margin:0;font-family:${EMAIL_FONT};font-size:28px;line-height:34px;font-weight:800;letter-spacing:-0.4px;color:${INK}">${esc(spec.headline)}</h1>
${spec.intro ? p(spec.intro, 16, COPY, 'margin-top:14px') : ''}
</td></tr>
${body.join('\n')}
<tr><td class="px" style="padding:40px 40px 0 40px"><div style="border-top:1px solid ${LINE};height:1px;line-height:1px;font-size:1px">&nbsp;</div></td></tr>
<tr><td class="px" style="padding:24px 40px 48px 40px">${foot.html}</td></tr>
</table>
</td></tr></table>
</body>
</html>`;

  const plain = [
    spec.eyebrow,
    spec.headline,
    spec.intro ? htmlToText(spec.intro) : '',
    ...text,
    '--',
    foot.text,
  ]
    .filter(Boolean)
    .join('\n\n');

  return attachPlainText(html, plain);
}
