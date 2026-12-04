# Deployment and DevOps

GymDesk deploys as a static React SPA on Cloudflare Pages, with Supabase as the managed backend and Cloudflare Pages Functions for WhatsApp. This document covers a safe deployment, the environment variables, the Supabase Auth settings, backups, rollback, and the operational gaps you should not hide.

> **Current known deployment context:** the hosted Supabase project ref used during development is `apqrvgpwucenlwzpcbws`, and an observed Cloudflare Pages URL is `https://7787765b.gymdesk.pages.dev`. `wrangler.toml` currently declares `name = "ngf-gym"`. Verify the active project and domain in the Cloudflare dashboard before changing deployment settings. A custom client domain is still pending.

## Deployment topology

```mermaid
flowchart LR
  Git[GitHub repository] --> CI[GitHub Actions]
  Git --> PagesBuild[Cloudflare Pages build]
  PagesBuild --> CDN[Static assets + Functions]
  CDN --> Browser[User browser]
  Browser --> Supabase[Supabase Auth/Postgres/Storage]
  CDN --> Supabase
  CDN --> Meta[WhatsApp Cloud API]
  Meta --> CDN
```

| Component                  | Where it runs                | What it needs                                                      |
| -------------------------- | ---------------------------- | ------------------------------------------------------------------ |
| React SPA                  | Cloudflare Pages CDN         | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` at build time |
| Postgres/Auth/Storage      | Supabase                     | Applied migrations, Auth URL config, SMTP for password reset       |
| WhatsApp send/webhook/cron | Cloudflare Pages Functions   | Server-only Supabase and Meta secrets                              |
| Scheduled reminders        | Cloudflare Cron/HTTP trigger | `CRON_SECRET`, Functions deployment                                |
| CI                         | GitHub Actions               | Node, npm, Playwright, Supabase CLI for live job                   |

## Prerequisites

- Node.js. `DEPLOYMENT.md` says Node 22+; the current CI workflow uses Node 20. Follow the project's documented requirement and verify your local version. If there is a conflict, prefer the version that passes the full CI.
- A Supabase project.
- A Cloudflare account with Pages.
- Access to Supabase Auth SMTP for password reset.
- WhatsApp Cloud API access if messaging automation is in scope. The app works without it for manual `wa.me` text messages.

## Environment variables

### Client build-time variables

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

These are embedded in the browser bundle. They are public by design. Never put the service-role key, WhatsApp token, app secret, or cron secret in a `VITE_` variable.

### Server-only Function variables

Set these in Cloudflare Pages → Settings → Environment variables, not in `.env.local` committed to Git:

| Variable                    | Used by   | Purpose                                                           |
| --------------------------- | --------- | ----------------------------------------------------------------- |
| `SUPABASE_URL`              | Functions | Supabase project URL.                                             |
| `SUPABASE_SERVICE_ROLE_KEY` | Functions | Service-role access for server RPCs. Never expose to the browser. |
| `WHATSAPP_TOKEN`            | Functions | Meta Graph API access token.                                      |
| `WHATSAPP_VERIFY_TOKEN`     | Webhook   | Meta webhook verification challenge.                              |
| `WHATSAPP_APP_SECRET`       | Webhook   | HMAC signature verification.                                      |
| `WHATSAPP_API_VERSION`      | Functions | Graph API version, for example `v21.0`.                           |
| `CRON_SECRET`               | Cron      | Protects the scheduled dispatch endpoint.                         |

`.env.example` lists the expected names and comments that server-only values must never be placed in a `VITE_` variable.

### Secret handling rules

- Do not commit `.env.local`.
- Do not paste secrets into an AI prompt, screenshot, issue, or test fixture.
- Rotate any secret that was exposed.
- Use separate Supabase projects for development and production.
- Use a scoped service-role key only on the server. Treat it as full database access.
- Confirm the built client bundle does not contain `service_role`, `WHATSAPP_TOKEN`, or `CRON_SECRET`.

## Supabase setup

1. Create or select the project.
2. Link the CLI:

```powershell
npx supabase link --project-ref <project-ref>
```

3. Review pending migrations before pushing:

```powershell
npx supabase migration list
```

4. Apply migrations in order:

```powershell
npx supabase db push
```

5. Create the owner Auth user.
6. Insert or link the `staff_profiles` row for the gym.
7. Configure Auth → URL Configuration:
   - Site URL: `https://your-domain.com`
   - Redirect URLs: `https://your-domain.com` and the password-reset URL if used.
8. Configure SMTP for reliable password reset.
9. Keep email/password auth enabled. The client does not expose public signup.

Do not use local seed accounts in production. Create the real gym and plans through the app.

## Build

```powershell
npm ci
npm run typecheck
npm test
npm run check:server
npm run test:db
npm run build
npm run check:bundle
```

The build output is `dist/`. Vite config:

- `target: es2020`
- `sourcemap: false`
- manual vendor chunks for Supabase, React, icons, query, and miscellaneous
- hashed asset names

`public/_redirects` contains:

```text
/* /index.html 200
```

This is required for client-side routing on a static host.

## Cloudflare Pages deployment

### Git integration

1. Connect the repository to Cloudflare Pages.
2. Build command: `npm run build`.
3. Build output directory: `dist`.
4. Add the two `VITE_` variables for Production and Preview as appropriate.
5. Add the server-only Function variables in the Pages project environment.
6. Deploy.
7. Verify the deployment URL and the custom domain when configured.

### Direct upload with Wrangler

`wrangler.toml` declares:

```toml
name = "ngf-gym"
pages_build_output_dir = "dist"
compatibility_date = "2025-01-01"
```

Verify the project name matches the actual Pages project. The observed deployment URL and the `wrangler.toml` name differ, so do not assume they refer to the same project without checking the Cloudflare dashboard.

Example direct deploy:

```powershell
npm run build
npx wrangler pages deploy dist --project-name <actual-project-name>
```

Do not deploy a build made with the wrong Supabase environment. A preview pointing at production data can create real records.

## Pages Functions

The Functions live under `functions/api/whatsapp/`. They are deployed with the Pages project. They need:

- the server-only environment variables above,
- a Supabase service-role key,
- network access to Meta's Graph API,
- a webhook URL configured in Meta,
- an approved WhatsApp template and phone number.

### Webhook verification

Meta calls the webhook with a verification challenge. `webhook.ts` checks `WHATSAPP_VERIFY_TOKEN`. It also verifies the `X-Hub-Signature-256` HMAC with `WHATSAPP_APP_SECRET` for message events. If the secret is wrong, events must be rejected.

### Scheduled reminders

`cron.ts` requires `CRON_SECRET` and runs a bounded dispatch loop. Configure the schedule in Cloudflare or an external scheduler. The handler is designed to stop starting new work after a time budget; it is not an unbounded parallel sender.

### Dispatch state

`message_dispatches` claims a send before calling Meta. Possible states include `sending`, `accepted`, `failed`, and `unknown`. An `unknown` outcome must be reconciled, not blindly retried. See `022_dispatch_reconciliation.sql` and the Function logic.

## Domain and DNS

1. Add the custom domain in Cloudflare Pages.
2. Create the DNS record Cloudflare requests.
3. Wait for certificate issuance.
4. Update Supabase Auth Site URL and Redirect URLs to the custom domain.
5. Update the Meta webhook URL if it uses the domain.
6. Test login, password reset, and a WhatsApp webhook.
7. Keep the previous Pages URL available until the domain is verified.

A custom domain is currently **pending**; no domain name is recorded in the repository.

## Security headers and CSP

`public/_headers` sets:

- HSTS,
- `X-Content-Type-Options: nosniff`,
- `X-Frame-Options: DENY`,
- referrer policy,
- permissions policy,
- a Content Security Policy,
- immutable caching for hashed assets,
- no-cache for HTML and `sw.js`.

The CSP currently allows:

- scripts from self plus two inline-script hashes in `index.html`,
- styles from self, inline styles, and Google Fonts,
- fonts from Google Fonts,
- images from self, `data:`, and `blob:`,
- connections to `https://*.supabase.co` and `wss://*.supabase.co`,
- workers from self and `blob:`.

If you add a new external service, update the CSP deliberately and test. Do not add `*` or `unsafe-eval`.

## PWA and caching

- `public/sw.js` caches the app shell and hashed assets.
- The cache version (`ngf-shell-v5` at the time of writing) must be bumped when the shell strategy changes.
- `sw.js` must not be cached aggressively.
- Hashed assets can be immutable.
- HTML must not be cached aggressively.
- The service worker does not make the app an offline editor. Writes require a connection.

After a deploy, test:

- first visit,
- reload,
- install prompt,
- update flow,
- offline shell behavior,
- no stale chunk errors after a new deployment.

## Backups and restore

- Enable Supabase scheduled backups where available.
- Before a risky migration, take a manual backup or `pg_dump`.
- Test a restore into a throwaway project at least once.
- Back up Storage if member photos are important; database backups do not automatically include object storage.
- Keep a copy of the environment variable list in a secure password manager, not in Git.
- Document who owns the Supabase and Cloudflare accounts. Account ownership is an operational risk.

### Restore cloud data into local

Use this when you need realistic data for debugging or training. The restored data is still real member data, so treat the local copy as sensitive, keep backups out of Git, and delete them when finished.

Prerequisites: Docker Desktop, the Supabase CLI, `psql` (or the Studio SQL editor), enough free disk space, and the cloud database password. Never commit the password or put it in `.env.local`.

There are two safe methods. Use the first when Supabase gives you a downloadable backup. Use the second when you can link the project and connect to the database with the CLI.

#### Method 1: Restore a downloaded cloud backup

This restores the database cluster from a Supabase-provided backup file.

1. Download the backup from the Supabase dashboard and note the `PG:` version shown with it.
2. Stop the local stack:

   ```powershell
   npx supabase stop
   ```

3. If the CLI reports a Postgres version mismatch, set the local version to the backup's version:

   ```powershell
   "17.x.x.xxx" | Set-Content .\supabase\.temp\postgres-version
   ```

4. Start only Postgres from the backup:

   ```powershell
   npx supabase db start --from-backup .\backups\db_cluster.backup
   ```

5. Restart the full local stack so Auth, Storage, and Studio use the restored database:

   ```powershell
   npx supabase stop
   npx supabase start
   ```

6. Verify the restore before starting the app:

   ```powershell
   npx supabase status
   $env:PGPASSWORD = "postgres"
   psql "postgresql://postgres:postgres@127.0.0.1:61322/postgres" -c "select count(*) from public.members;"
   ```

7. Run the app against local Supabase and sign in again. The local JWT secret differs from cloud, so old browser sessions are not valid.

Do not run `npx supabase db reset` after this restore. It replaces the restored database with migrations plus seed data.

#### Method 2: Dump the linked cloud project with the CLI

This copies the application schema and data. It deliberately excludes Supabase-managed `auth` and `storage` schemas, so it does not give you working cloud logins or Storage object rows. Use Method 1 if you need an exact clone.

1. Make sure Docker Desktop is running, then link the cloud project:

   ```powershell
   npx supabase login
   npx supabase link --project-ref apqrvgpwucenlwzpcbws
   ```

2. Pause writes while the dump runs. Ask staff to stop using the app, or use a maintenance window.

3. Dump the schema and data into files:

   ```powershell
   New-Item -ItemType Directory -Force .\backups\cloud | Out-Null
   npx supabase db dump --remote -f .\backups\cloud\schema.sql
   npx supabase db dump --remote --data-only --use-copy -f .\backups\cloud\data.sql
   ```

   `supabase db dump` uses `pg_dump` with Supabase-specific filtering. Do not replace it with raw `pg_dump`; raw dumps include internal objects and usually fail on restore.

4. Reset local to the same migrations without running the seed:

   ```powershell
   npx supabase db reset --no-seed
   ```

   This applies migrations `001` through `044` and leaves the application tables empty. If the cloud project has migrations that are not in this checkout, apply or fetch them first. Do not mix schema versions.

5. Restore the data into the existing schema:

   ```powershell
   $env:PGPASSWORD = "postgres"
   $db = "postgresql://postgres:postgres@127.0.0.1:61322/postgres"
   psql $db -v ON_ERROR_STOP=1 --single-transaction -c "set session_replication_role = replica;" -f .\backups\cloud\data.sql
   ```

   `session_replication_role = replica` disables foreign-key triggers during the import, so row order and references to cloud Auth users do not block the restore. It does not create those Auth users.

6. Recreate a local login and attach it to the restored gym:

   - Start the local stack with `npx supabase start`.
   - Open Studio at `http://127.0.0.1:61323`.
   - Create a local user such as `local-owner@gym.local`.
   - Copy that user's UUID and run this in the SQL editor:

   ```sql
   insert into public.staff_profiles (user_id, gym_id, role, enabled)
   select '<local-auth-user-uuid>', id, 'owner', true
   from public.gyms
   order by name
   limit 1
   on conflict (user_id) do update
   set gym_id = excluded.gym_id,
       role = 'owner',
       enabled = true;
   ```

   If the restored database contains more than one gym, choose the correct `gyms.id` instead of `limit 1`. Existing `audit_logs`, `action_requests`, and developer rows still reference cloud Auth UUIDs; that is expected and does not prevent the app from running.

7. Verify row counts and start the app:

   ```powershell
   $env:PGPASSWORD = "postgres"
   $db = "postgresql://postgres:postgres@127.0.0.1:61322/postgres"
   psql $db -c "select 'members' as table_name, count(*) from public.members union all select 'payments', count(*) from public.payments;"
   npm run dev
   ```

8. Delete the local backup files when finished:

   ```powershell
   Remove-Item -Recurse -Force .\backups\cloud
   ```

#### Copy Storage objects separately

Database backups do not include the bytes stored in Supabase Storage. The private `member-photos` bucket must be copied separately.

```powershell
New-Item -ItemType Directory -Force .\backups\storage | Out-Null
npx supabase storage cp -r --remote ss:///member-photos .\backups\storage\member-photos
```

After local Supabase is running, upload them back:

```powershell
npx supabase storage cp -r .\backups\storage\member-photos ss:///member-photos
```

The bucket and its RLS policies are created by migration `021`. Keep the bucket private. Photo paths follow `storage:member-photos/<gym-id>/<sha256>.jpg`, so preserving the path during the copy keeps existing `members.photo` values valid.

#### What is not restored

- Storage object bytes, unless you copy them separately.
- Cloud Auth provider settings, SMTP, redirect URLs, and JWT signing secrets.
- Cloudflare Functions and their environment variables.
- WhatsApp, Meta, cron, and third-party integration settings.
- Supabase project settings, extensions, network restrictions, and backups.
- Existing browser sessions.

Record the backup date and migration version. If a restore does not match the code's expected migrations, stop and fix the version mismatch before using the data.

## Migration and deploy order

General order:

1. Back up.
2. Apply backward-compatible migrations.
3. Deploy Functions that depend on new RPCs.
4. Deploy the frontend.
5. Run smoke tests.
6. Monitor errors.

If a migration is not backward-compatible, use an expand/contract pattern:

1. Add the new column/function without removing the old one.
2. Deploy code that can use both.
3. Backfill.
4. Remove the old path in a later release.

`PERFORMANCE.md` warns that some frontend changes can deploy before the backend capability is available and fall back safely. Do not assume every change has that property.

## Rollback

- Cloudflare Pages: roll back to a previous deployment in the dashboard.
- Supabase migrations: do not assume an automatic down migration. Write a forward fix or restore from backup.
- Functions: roll back with the Pages deployment.
- Environment variables: keep a known-good record and rotate carefully.
- Service worker: bump the cache and test the update path; a bad service worker can persist in browsers.

## Monitoring and operations

Minimum production checks:

- uptime of the Pages URL,
- Supabase Auth errors,
- RPC error rate and latency,
- database connection/pool health,
- WhatsApp send failures and unknown dispatch counts,
- webhook failures,
- backup success,
- certificate expiry,
- client error reports without sensitive data.

The repository does not include a production telemetry stack. `PERFORMANCE.md` explicitly lists observability, RUM, SLOs, and load testing as remaining work. Do not claim production-grade monitoring exists just because structured logs exist.

## Go-live checklist

### Build and code

- [ ] `npm ci` clean.
- [ ] `npm run typecheck` passes.
- [ ] `npm test` passes.
- [ ] `npm run check:server` passes.
- [ ] `npm run test:db` passes.
- [ ] `npm run build` passes.
- [ ] `npm run check:bundle` passes.
- [ ] `npm run test:sw` passes.
- [ ] No secrets in the bundle or Git history.

### Supabase

- [ ] Migrations applied in order.
- [ ] Owner Auth user created.
- [ ] Owner linked to `staff_profiles`.
- [ ] Site URL and redirect URLs set.
- [ ] SMTP configured and password reset tested.
- [ ] Backups enabled.
- [ ] RLS enabled on application tables.
- [ ] Direct browser table grants remain revoked.

### Cloudflare

- [ ] Pages project points to the correct repository and branch.
- [ ] Build command and output directory correct.
- [ ] Client env vars set for Production.
- [ ] Function secrets set for Production.
- [ ] Custom domain verified, if applicable.
- [ ] HTTPS and security headers verified.
- [ ] SPA fallback works on a deep link.

### WhatsApp, if enabled

- [ ] Meta app and phone number configured.
- [ ] Templates approved.
- [ ] Webhook URL and verify token configured.
- [ ] App secret set.
- [ ] Cron secret and schedule configured.
- [ ] Consent and quiet hours behavior verified.
- [ ] Unknown dispatch reconciliation understood.

### Product smoke test

- [ ] Owner can sign in.
- [ ] Reception can sign in and is restricted appropriately.
- [ ] Gym settings save.
- [ ] Plan creation works.
- [ ] Member creation works.
- [ ] Membership and payment work.
- [ ] Receipt prints and is correct.
- [ ] Payment cancellation works and is reflected in totals.
- [ ] Attendance check-in/check-out works.
- [ ] Reminder text opens correctly.
- [ ] Reports totals match.
- [ ] Audit page loads.
- [ ] Mobile layout works.
- [ ] Install prompt works.
- [ ] Password reset works.

## Troubleshooting

| Symptom                      | Check                                                                  |
| ---------------------------- | ---------------------------------------------------------------------- |
| Blank page after deploy      | Build output, console, CSP, SPA redirect.                              |
| “Supabase is not configured” | Build-time env vars in the correct environment.                        |
| Auth redirect fails          | Supabase Site URL and Redirect URLs.                                   |
| “No active gym access”       | `staff_profiles` row and `enabled`.                                    |
| Old assets after deploy      | Service worker cache version, reload.                                  |
| Functions 500                | Server env vars, logs, service-role key, Meta token.                   |
| Webhook 401/403              | Verify token and app secret.                                           |
| WhatsApp disabled            | `whatsapp_config.enabled`, consent, template status.                   |
| CORS/CSP errors              | `_headers` connect-src and endpoint domain.                            |
| Slow dashboard               | Compact projection still hydrating full history; see `PERFORMANCE.md`. |

## Exercises

1. Explain the difference between a `VITE_` variable and a Cloudflare Function secret.
2. List the exact deploy order for a new command that requires a migration and a frontend change.
3. Write a rollback plan for a bad frontend deploy and for a bad migration.
4. Verify the CSP would allow your Supabase project URL. What would you change for a custom API domain?
5. Draft the first-run checklist for a new gym, including owner setup and a test payment.

## Next step

Read [11-PRACTICAL-EXERCISES.md](11-PRACTICAL-EXERCISES.md) for hands-on tasks across all layers.
