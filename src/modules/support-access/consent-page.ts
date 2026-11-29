import { esc, theme } from 'src/modules/notification/templates/_layout';

/** The page around every answer: plain, readable without CentaHR's app. */
function shell(title: string, inner: string) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex" />
  <title>${esc(title)}</title>
</head>
<body style="margin:0;padding:0;background:${theme.pageBg};font-family:${theme.font};">
  <main style="max-width:520px;margin:64px auto;background:${theme.cardBg};border:1px solid ${theme.cardBorder};padding:32px;border-radius:16px;">
    ${inner}
  </main>
</body>
</html>`;
}

/** A heading and a few paragraphs. */
export function messagePage(heading: string, paragraphs: string[] = []) {
  return shell(
    heading,
    `<h1 style="font-size:20px;color:${theme.text};margin:0 0 12px 0;">${esc(heading)}</h1>` +
      paragraphs
        .map(
          (p) =>
            `<p style="font-size:15px;line-height:1.6;color:${theme.body};margin:0 0 10px 0;">${esc(p)}</p>`,
        )
        .join(''),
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
  return shell(
    'Support access request',
    `<h1 style="font-size:20px;color:${theme.text};margin:0 0 12px 0;">Can CentaHR support work in your account?</h1>
    <p style="font-size:15px;line-height:1.6;color:${theme.body};margin:0 0 16px 0;">
      <strong>${esc(p.operatorName)}</strong> from CentaHR support is asking to work in ${esc(p.companyName)}'s account. Here's what they'll do:
    </p>
    <p style="font-size:15px;line-height:1.6;color:${theme.text};background:${theme.panelBg};border-left:3px solid ${theme.brand};padding:14px 16px;border-radius:4px;margin:0 0 20px 0;white-space:pre-wrap;">${esc(p.reason)}</p>
    <ul style="font-size:14px;line-height:1.7;color:${theme.body};margin:0 0 24px 0;padding-left:20px;">
      <li>They'll work as you, so they'll see what you see, for up to 3 days.</li>
      <li>Everything they change is recorded in your audit log.</li>
      <li>You and your HR team can end it at any time from the banner in CentaHR.</li>
    </ul>
    <div>
      <form method="post" enctype="text/plain" action="${action('approve')}" style="display:inline-block;margin:0 10px 10px 0;">
        <button type="submit" style="padding:12px 22px;background:${theme.brand};color:#ffffff;font-size:15px;font-weight:600;border:0;border-radius:10px;cursor:pointer;">Yes, allow access</button>
      </form>
      <form method="post" enctype="text/plain" action="${action('deny')}" style="display:inline-block;margin:0;">
        <button type="submit" style="padding:12px 22px;background:#ffffff;color:${theme.body};font-size:15px;font-weight:600;border:1px solid #cbd5e1;border-radius:10px;cursor:pointer;">No, decline</button>
      </form>
    </div>`,
  );
}
