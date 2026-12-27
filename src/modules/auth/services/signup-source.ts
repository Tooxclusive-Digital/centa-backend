/**
 * Which ad or link brought a new company, as the name shown in the sign-up
 * email and the platform admin. The names match SalesCenta's website visits.
 *
 * The sign-up page sends what the link and the browser said. The link is read
 * first: apps such as WhatsApp say nothing about themselves, and only the
 * link knows that it was an ad.
 */

const DIRECT = 'Direct';

const LONGEST = 100;

/** A place visitors come from, by the labels links use and by its addresses. */
const PLACES: { name: string; tags: string[]; hosts: RegExp }[] = [
  {
    name: 'CentaHR website',
    tags: [],
    hosts: /^(app\.)?centahr\.com$/,
  },
  // Before Google: mail.google.com is email, and Play is the app's page.
  {
    name: 'Email',
    tags: ['centahr', 'email', 'e-mail', 'newsletter'],
    hosts:
      /^(mail\.google\.com|com\.google\.android\.gm|mail\.yahoo\.com|outlook\.(live|office|office365)\.com|mail\.aol\.com|mail\.zoho\.(com|eu))$/,
  },
  {
    name: 'App store',
    tags: [],
    hosts: /^(play\.google\.com|apps\.apple\.com|com\.android\.vending)$/,
  },
  // Before Google: gemini.google.com is an assistant, not the search.
  { name: 'Gemini', tags: ['gemini'], hosts: /^gemini\.google\.com$/ },
  {
    name: 'ChatGPT',
    tags: ['chatgpt', 'chatgpt.com', 'openai'],
    hosts: /(^|\.)(chatgpt\.com|chat\.openai\.com)$/,
  },
  { name: 'Claude', tags: ['claude'], hosts: /(^|\.)claude\.ai$/ },
  {
    name: 'Perplexity',
    tags: ['perplexity'],
    hosts: /(^|\.)perplexity\.ai$/,
  },
  {
    name: 'WhatsApp',
    tags: ['wa', 'whatsapp'],
    // wl.co is WhatsApp's own link shortener (l.wl.co).
    hosts:
      /(^|\.)(whatsapp\.com|whatsapp\.net|wa\.me|wl\.co)$|^com\.whatsapp(\.w4b)?$/,
  },
  {
    name: 'Instagram',
    tags: ['ig', 'instagram'],
    hosts: /(^|\.)instagram\.com$|^com\.instagram\.android$/,
  },
  // Messenger and Meta's Audience Network are bought and reported with
  // Facebook, so they share its name.
  {
    name: 'Facebook',
    tags: ['fb', 'facebook', 'meta', 'msg', 'messenger', 'an'],
    hosts:
      /(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$|^com\.facebook\.(katana|lite|orca)$/,
  },
  {
    name: 'Threads',
    tags: ['th', 'threads'],
    hosts: /(^|\.)threads\.(net|com)$/,
  },
  {
    name: 'TikTok',
    tags: ['tt', 'tiktok'],
    hosts: /(^|\.)tiktok\.com$|^com\.zhiliaoapp\.musically$/,
  },
  {
    name: 'X (Twitter)',
    tags: ['x', 'twitter'],
    hosts: /(^|\.)(twitter\.com|x\.com|t\.co)$|^com\.twitter\.android$/,
  },
  {
    name: 'YouTube',
    tags: ['yt', 'youtube'],
    hosts: /(^|\.)(youtube\.com|youtu\.be)$/,
  },
  {
    name: 'Telegram',
    tags: ['tg', 'telegram'],
    hosts: /(^|\.)(t\.me|telegram\.org)$|^org\.telegram\.messenger$/,
  },
  {
    name: 'LinkedIn',
    tags: ['li', 'linkedin'],
    hosts: /(^|\.)(linkedin\.com|lnkd\.in)$|^com\.linkedin\.android$/,
  },
  {
    name: 'Google',
    tags: ['google'],
    hosts:
      /(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$|^com\.google\.android\.googlequicksearchbox$/,
  },
  {
    name: 'Bing',
    tags: ['bing'],
    hosts: /(^|\.)bing\.com$/,
  },
  {
    name: 'Other search',
    tags: ['yahoo', 'duckduckgo'],
    hosts:
      /(^|\.)(duckduckgo\.com|ecosia\.org|search\.brave\.com|yandex\.[a-z.]{2,6}|yahoo\.[a-z.]{2,6}|baidu\.com)$/,
  },
];

/** Pages someone passes through on the way back. They didn't send the visit. */
const PASSED_THROUGH = /^(accounts\.google\.com|appleid\.apple\.com)$/;

/** utm_medium says a link was paid for: "paid", "paid_social", "cpc"... */
const PAID =
  /(^|[^a-z])(paid[a-z]*|cpc|ppc|cpm|cpv|ads?|display|retargeting|remarketing)([^a-z]|$)/;

/** What each ad network adds to a click on one of its ads. */
const AD_CLICKS = new Map([
  ['gclid', 'Google ad'],
  ['gbraid', 'Google ad'],
  ['wbraid', 'Google ad'],
  ['gad_source', 'Google ad'],
  ['gad_campaignid', 'Google ad'],
  ['li_fat_id', 'LinkedIn ad'],
  ['twclid', 'X (Twitter) ad'],
  ['ttclid', 'TikTok ad'],
  ['msclkid', 'Bing ad'],
]);

/** What someone may call their own link: words, not a payload. */
const OWN_NAME = /^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,39}$/u;

export interface SignupSource {
  source: string;
  utmSource: string | null;
  medium: string | null;
  campaign: string | null;
  content: string | null;
  term: string | null;
  referrer: string | null;
  page: string | null;
}

/** Anyone can send anything here, so keep only short, plain text. */
function text(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  // eslint-disable-next-line no-control-regex
  const plain = value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
  return plain.slice(0, LONGEST).trim() || null;
}

function nameOf(visit: {
  utmSource: string | null;
  medium: string | null;
  referrer: string | null;
  click: string | null;
}): string {
  const ad = AD_CLICKS.get(visit.click ?? '');
  if (ad) return ad;

  const medium = (visit.medium ?? '').toLowerCase();
  if (medium === 'email') return 'Email';

  const word = (visit.utmSource ?? '').toLowerCase();
  const sender = (visit.referrer ?? '').toLowerCase().replace(/^www\./, '');
  const host = PASSED_THROUGH.test(sender) ? '' : sender;

  const place =
    PLACES.find((p) => p.tags.includes(word) || (word && p.hosts.test(word))) ??
    // Their own label says more than the app it was opened in.
    (OWN_NAME.test(word) ? undefined : PLACES.find((p) => p.hosts.test(host)));

  if (place) {
    // An email isn't an ad, whatever its link says.
    return PAID.test(medium) && place.name !== 'Email'
      ? `${place.name} ad`
      : place.name;
  }
  if (visit.utmSource && OWN_NAME.test(visit.utmSource)) return visit.utmSource;
  if (host) return host;
  if (visit.click === 'fbclid') return 'Facebook or Instagram';
  return DIRECT;
}

/** Null when the sign-up page said nothing: an older page, or the API used directly. */
export function readSignupSource(arrival: unknown): SignupSource | null {
  if (!arrival || typeof arrival !== 'object') return null;
  const said = arrival as Record<string, unknown>;

  const visit = {
    utmSource: text(said.source),
    medium: text(said.medium),
    campaign: text(said.campaign),
    content: text(said.content),
    term: text(said.term),
    referrer: text(said.via),
    page: text(said.page),
  };
  return { source: nameOf({ ...visit, click: text(said.click) }), ...visit };
}
