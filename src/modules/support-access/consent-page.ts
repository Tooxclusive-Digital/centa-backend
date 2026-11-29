import {
  EMAIL_COLORS,
  EMAIL_FONT,
  esc,
} from 'src/modules/notification/email/email-layout';

const { ink, copy, muted, line, panel, accent } = EMAIL_COLORS;
const LOGO_URL = 'https://support.centahr.com/img/centa-logo.png';

/**
 * The page around every answer, in the same look as CentaHR's emails: a
 * white page, the logo, one headline. Readable without the app.
 */
function shell(title: string, inner: string) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex" />
  <title>${esc(title)}</title>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700;800&display=swap">
</head>
<body style="margin:0;padding:0;background:#ffffff;font-family:${EMAIL_FONT};color:${copy};">
  <main style="max-width:560px;margin:0 auto;padding:44px 24px 64px;">
    <img src="${LOGO_URL}" width="116" alt="CentaHR" style="display:block;width:116px;height:auto;border:0;margin:0 0 40px;">
    ${inner}
    <p style="margin:40px 0 0;padding-top:24px;border-top:1px solid ${line};font-size:13px;line-height:20px;color:${muted};">CentaHR</p>
  </main>
</body>
</html>`;
}

const h1 = (text: string) =>
  `<h1 style="margin:0 0 14px;font-size:28px;line-height:34px;font-weight:800;letter-spacing:-0.4px;color:${ink};">${esc(text)}</h1>`;

const para = (html: string) =>
  `<p style="margin:0 0 12px;font-size:16px;line-height:26px;color:${copy};">${html}</p>`;

/** A heading and a few paragraphs. */
export function messagePage(heading: string, paragraphs: string[] = []) {
  return shell(
    heading,
    h1(heading) + paragraphs.map((p) => para(esc(p))).join(''),
  );
}

/**
 * The request, with Approve and Decline as buttons that post back here.
 * Forms, not links: a mail scanner or preview that follows every link on
 * the page must not be able to grant access to a company's HR data.
 */
export function decisionPage(p: {
  token: string;
  reason: string;
  companyName: string;
  operatorName: string;
}) {
  const action = (decision: string) =>
    `?token=${encodeURIComponent(p.token)}&amp;decision=${decision}`;
  const strong = (text: string) =>
    `<strong style="color:${ink};font-weight:700">${esc(text)}</strong>`;
  return shell(
    'Support access request',
    `${h1('Can CentaHR support work in your account?')}
    ${para(`${strong(p.operatorName)} from CentaHR support is asking to work in ${strong(p.companyName)}'s account. Here's what they'll do:`)}
    <p style="margin:24px 0;padding:16px 20px;background:${panel};border-radius:10px;font-size:15px;line-height:24px;color:${ink};white-space:pre-wrap;">${esc(p.reason)}</p>
    <ul style="margin:0 0 32px;padding-left:20px;font-size:15px;line-height:26px;color:${copy};">
      <li>They'll work as you, so they'll see what you see, for up to 3 days.</li>
      <li>Everything they change is recorded in your audit log.</li>
      <li>You and your HR team can end it at any time from the banner in CentaHR.</li>
    </ul>
    <form method="post" enctype="text/plain" action="${action('approve')}" style="display:inline-block;margin:0 10px 10px 0;">
      <button type="submit" style="padding:14px 24px;background:${accent};color:#ffffff;font-family:${EMAIL_FONT};font-size:15px;font-weight:700;border:0;border-radius:8px;cursor:pointer;">Yes, allow access</button>
    </form>
    <form method="post" enctype="text/plain" action="${action('deny')}" style="display:inline-block;margin:0;">
      <button type="submit" style="padding:13px 23px;background:#ffffff;color:${ink};font-family:${EMAIL_FONT};font-size:15px;font-weight:700;border:1px solid ${line};border-radius:8px;cursor:pointer;">No, decline</button>
    </form>`,
  );
}
