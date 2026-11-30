/** A value safe to drop into an inline script. */
const scriptValue = (value: unknown) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');

const htmlText = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * The last page of a connection. In the tab CentaHR opened for signing in,
 * it tells the CentaHR tab that opened it (only CentaHR's own sites) and
 * closes; with no CentaHR tab behind it, it goes back to where the person
 * started.
 */
export function oauthCallbackPage(p: {
  ok: boolean;
  provider: string;
  message: string;
  allowedOrigins: string[];
  returnTo: string | null;
}) {
  const payload = {
    type: 'CENTA_INTEGRATION_RESULT',
    provider: p.provider,
    ok: p.ok,
    message: p.message,
  };
  const title = p.ok ? 'Connected' : 'Could not connect';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${htmlText(title)} · CentaHR</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #f6f5f2; color: #0d3b41; display: grid; place-items: center; min-height: 100vh; margin: 0; }
  main { background: #fff; border-radius: 12px; padding: 32px; max-width: 360px; text-align: center; box-shadow: 0 1px 3px rgba(13,59,65,.08); }
  h1 { font-size: 18px; margin: 0 0 8px; }
  p { font-size: 14px; color: #4b5f63; margin: 0; }
</style>
</head>
<body>
<main>
  <h1>${htmlText(title)}</h1>
  <p>${htmlText(p.message)}</p>
</main>
<script>
  (function () {
    var payload = ${scriptValue(payload)};
    var origins = ${scriptValue(p.allowedOrigins)};
    var returnTo = ${scriptValue(p.returnTo)};
    var opener = window.opener;
    if (opener && !opener.closed) {
      origins.forEach(function (origin) {
        try { opener.postMessage(payload, origin); } catch (e) {}
      });
      setTimeout(function () { window.close(); }, 400);
    } else if (returnTo) {
      var url = new URL(returnTo);
      url.searchParams.set('integration', payload.provider);
      url.searchParams.set('result', payload.ok ? 'connected' : 'failed');
      setTimeout(function () { window.location.replace(url.toString()); }, 800);
    }
  })();
</script>
</body>
</html>`;
}
