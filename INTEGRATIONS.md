# Integrations: setup

Settings > Integrations in the dashboard, and "Connected calendars" in each
person's profile, run on the backend's `src/modules/integrations`. Each
integration switches itself on when its variables are set; one that isn't
configured shows as unavailable and the rest keep working.

## Environment

| Variable | Needed for | Notes |
|---|---|---|
| `INTEGRATIONS_ENCRYPTION_KEY` | everything | 32 bytes, base64: `openssl rand -base64 32`. Encrypts every stored token. Never change it once set: stored tokens would no longer decrypt, and everyone would have to reconnect. |
| `INTEGRATIONS_STATE_SECRET` | sign-in flows, webhooks | Any long random string: `openssl rand -base64 48`. |
| `API_PUBLIC_URL` | calendar feeds, change notifications | The API's public origin, e.g. `https://api.centahr.com`. Falls back to the origin of the Google redirect URI. Change notifications need `https`. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALENDAR_REDIRECT_URI` | Google Calendar | Redirect URI: `https://api.centahr.com/api/integrations/google-calendar/callback` (locally `http://localhost:8000/api/integrations/google-calendar/callback`). |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`, `MICROSOFT_CALENDAR_REDIRECT_URI`, `MICROSOFT_TENANT` | Outlook Calendar | Redirect URI: `…/api/integrations/microsoft-calendar/callback`. Tenant defaults to `common` (work and personal accounts). |
| `SLACK_CLIENT_ID`, `SLACK_CLIENT_SECRET`, `SLACK_REDIRECT_URI` | Slack | Redirect URI: `…/api/integrations/slack/callback`. |
| `GOOGLE_WORKSPACE_SERVICE_ACCOUNT` | Workspace-wide out of office | The service account's JSON key, as JSON or base64. |
| `INTEGRATIONS_COMING_SOON` | holding integrations back | A comma list shown as "Coming soon" and switched off even when configured, e.g. `slack,calendar_feeds`. When unset, Google Calendar, Outlook Calendar and Google Workspace are held back (Google while its app review is pending, Outlook until its Microsoft app is set up). Set it to `none` to put them live, or list only those still to hold back. |

## Google Calendar

Use CentaHR's own Google Cloud project, so the consent screen says CentaHR.

1. APIs & Services > Library: enable **Google Calendar API**.
2. OAuth consent screen: app name CentaHR, logo, support email, privacy
   policy and terms links, authorised domain `centahr.com`. Scopes:
   `openid`, `email`, `https://www.googleapis.com/auth/calendar.events`.
   Calendar events is a *sensitive* scope: submit the app for verification
   before going beyond test users. CentaHR no longer asks for Gmail, which
   would need a yearly security assessment.
3. Credentials > OAuth client (Web application): add the redirect URI above.

## Outlook Calendar

1. Azure portal > App registrations > New: supported accounts "any
   organisational directory and personal Microsoft accounts".
2. Redirect URI (Web): the one above.
3. Certificates & secrets: a client secret (note its expiry).
4. API permissions (delegated): `openid`, `email`, `offline_access`,
   `User.Read`, `Calendars.ReadWrite`.

## Slack

1. api.slack.com/apps > Create app > From scratch, name it CentaHR.
2. OAuth & Permissions: redirect URL above; bot token scopes `chat:write`,
   `chat:write.public`, `channels:read`, `groups:read`, `im:write`,
   `users:read`, `users:read.email`.
3. App Home: turn on the Messages tab, so people receive direct messages.
4. Manage distribution: activate public distribution so other workspaces
   can install it.

## Google Workspace (optional)

Lets approved leave reach the calendars of people who haven't connected
their own.

1. In CentaHR's Google Cloud project, create a service account and a JSON
   key; put the key in `GOOGLE_WORKSPACE_SERVICE_ACCOUNT`.
2. Each company's Workspace admin then, in Google Admin > Security > API
   controls > Domain-wide delegation, adds the client ID shown in
   Settings > Integrations > Google Workspace with the scope
   `https://www.googleapis.com/auth/calendar.events`, and verifies it there.

## Deploying this change

1. Set the variables above on Railway (at least the two `INTEGRATIONS_*`
   ones and Google's).
2. Run `sql/grant-integrations-permissions.sql`.
3. Apply migration `0039_integrations`.
4. Run `npm run integrations:retire-legacy-google` (add `--dry-run` first to
   see the counts). It revokes the old company-wide Google tokens and takes
   them out of the audit log.
5. Apply migration `0040_drop_legacy_google_accounts`.
6. Deploy the backend and the dashboard together: the dashboard no longer
   has its own Google routes.
