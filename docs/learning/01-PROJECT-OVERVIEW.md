# Project Overview

GymDesk is a web application for running a single gym. It manages members, membership periods, payments and receipts, attendance, reminders, reports, staff access, audit history, and optional WhatsApp messaging. It is a real project with real financial logic, so the curriculum uses it as a production-style teaching codebase rather than a disposable demo.

## What the application does

At a high level, the app answers five operational questions for a gym owner or receptionist:

1. Who are our members, and what are their contact details and photos?
2. Which membership period is current for each member, and what does it cost?
3. Which payments are valid, which were cancelled, and what is still due?
4. Who visited the gym today, and when did each member last visit?
5. Which members need attention because a fee is due, a membership is expiring, or a renewal is overdue?

It also supports staff administration, an audit trail, a developer correction tool, and optional WhatsApp message dispatch through Meta's WhatsApp Cloud API.

## Users and roles

| Role              | How it is represented                         | What it can do in the current app                                                                                                                 |
| ----------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Owner / Admin     | `staff_profiles.role = 'owner'`               | Full gym workspace, staff access changes, messaging settings, payment QR settings, audit page, reports, developer tools if also allowlisted.      |
| Reception / Staff | `staff_profiles.role = 'reception'`           | Day-to-day member, membership, payment, attendance, reminder, and report work, subject to the same server-side rules. Cannot manage staff access. |
| Developer         | Row in `developer_accounts` plus an auth user | Developer-only workspace and guarded correction tool. This is an operational support role, not a normal gym role.                                 |
| Member            | Not an app user                               | Does not log in. Receives messages by WhatsApp when configured.                                                                                   |

Authentication is email and password through Supabase Auth. There is no public self-signup in the client. Access is tied to a row in `staff_profiles` for the gym. The frontend calls `my_role()` alongside the workspace load, and the workspace RPCs use `my_gym()`/`my_role()` server-side; the database enforces access.

## Application functional flows

The app has nine main destinations: Dashboard, Members, Fees & receipts, Attendance, Reminders, Settings, Reports, Audit, and Developer Tools. Developer Tools is only visible to an allowlisted developer. The map below shows the primary paths; [02-APPLICATION-ARCHITECTURE.md](02-APPLICATION-ARCHITECTURE.md#end-to-end-functional-flows) traces the same flows through the code layers.

```mermaid
flowchart TB
  Login[Sign in] --> Dashboard
  Dashboard --> Members
  Dashboard --> Fees[Fees & receipts]
  Dashboard --> Attendance
  Dashboard --> Reminders
  Dashboard --> Reports
  Dashboard --> Audit
  Dashboard --> Dev[Developer Tools]
  Members --> Profile[Member profile]
  Profile --> Lifecycle[Membership lifecycle]
  Profile --> Payment[Payment and receipt]
  Profile --> Attendance
  Fees --> Receipt[Receipt and cancellation]
  Reminders --> WhatsApp[Manual or automated WhatsApp]
  Dashboard --> Settings
  Settings --> Staff[Staff access]
  Settings --> Plans[Plans and gym profile]
  Settings --> Messaging[QR and WhatsApp settings]
```

A flow is complete only when the user action, the command or read, the server rule, the refresh, and the visible result all agree. A screen that changes local state without the matching command is not a completed flow.

### 1. Sign in and load a workspace

**Flow:** `AuthScreen` → Supabase Auth session → `useWorkspace` → `my_role` and `liveLoad(false)` → Dashboard.

The user signs in with Supabase Auth. `src/app/useWorkspace.ts` loads the workspace through `src/api.ts`. On the first load, the app requests a compact dashboard projection via `get_gym_dashboard`. When the user navigates to a history-dependent page, opens a member, searches, or opens a modal, the app hydrates the fuller workspace through `get_gym_data` (or scoped sections through `get_gym_sections`).

```mermaid
flowchart LR
  A[AuthScreen] --> B[Supabase Auth session]
  B --> C[useWorkspace]
  C --> D[get_gym_dashboard]
  C --> E[get_gym_data when full history is needed]
  D --> F[App state]
  E --> F
  F --> G[Dashboard, Members, Fees, Attendance, Reminders, Settings, Reports, Audit]
```

If the user has no enabled `staff_profiles` row, the workspace RPCs reject the load and the app shows an access error. A developer row alone does not grant normal gym access.

### 2. Register a member and optionally enroll

**Flow:** Members → New member → identity and contact details → optional plan, start date, discount, payment timing → `member` command with optional `enrollment` → refresh → member appears in the list and, if paid, a receipt opens.

`src/MemberRegistration.tsx` collects the details and `src/App.tsx` builds the command. A member can be saved without a membership. When enrollment is included, the server creates the member and the starting membership in one transaction. Payment received creates a payment and receipt; pay later creates an outstanding fee with a due date.

### 3. Renew or extend a membership

**Flow:** Member profile or Fees & receipts → Collect payment or Extend membership → `CheckoutForm` → `membership` command → refresh → new membership period, updated dues, and a receipt when paid.

An existing unpaid balance must be collected before a renewal. Extension is offered within seven days of the current expiry. The new period must not overlap another active membership. The amount is stored in paise and the receipt number is allocated by the server.

### 4. Record a payment and issue a receipt

**Flow:** Fees & receipts, member profile, or checkout → `PaymentDetails` → date, method, reference → `payment` command with a request ID → refresh → `PaymentReceipt`.

The current form records the full amount due; the amount field is read-only. The payment date can be backdated but not set in the future. For UPI, the configured gym QR and payee can be shown before the operator confirms receipt. A receipt shows the gym snapshot, member, membership period, amount, method, reference, and paid date.

### 5. Cancel a payment

**Flow:** Receipt → Cancel payment → reason → `void` command → refresh → receipt marked `CANCELLED` and the balance restored.

The UI says “Cancel payment”. The database field is still `voided`, and the action type is still `void`; do not rename those internals without a migration and a full code change. Cancelled payments remain in history but are excluded from balances, pending-fee totals, and valid-payment views.

### 6. Manage the membership lifecycle

**Flow:** Member profile or fees page → Freeze, Resume, Cancel, change due date, expire, edit dates, or delete → corresponding lifecycle command → refresh → updated status, dates, and pending fees.

- Frozen memberships block access for the freeze window and extend the end date by the frozen days.
- Resume removes the remaining freeze and adjusts the end date back.
- Cancel requires a reason and removes the period from active status.
- Due-date changes and membership edits are audited and require a reason.
- Expire and delete are separate actions with their own server rules. Member deletion is owner-only.

### 7. Track attendance

**Flow:** Attendance page or Dashboard quick action → check in → optional checkout → `attendance` or `checkout` command → refresh → today’s list, last-visit data, and analytics.

A visit is unique per member per day. Checking in a member without an active membership requires an override reason. Checkout records the end time. An owner can remove or correct a visit through `attendanceRemove`. The attendance page combines a server history page (`get_attendance_page`) with a local list.

### 8. Remind members

**Flow:** Reminders → due, expiring, or overdue group → open member → build a WhatsApp text and open `wa.me`, or log a contact → `reminder` command → refresh → contact history.

Manual `wa.me` messaging does not use the WhatsApp Cloud API. Separately, automation runs through `whatsapp_config`, `whatsapp_templates`, `reminder_rules`, `message_dispatches`, and `message_logs`. `send.ts` is owner-only; `dispatch.ts` claims due sends; `webhook.ts` records delivery events. Consent, quiet hours, daily caps, and template approval still apply.

### 9. Report and export

**Flow:** Reports → choose range → read derived summaries → export → CSV download and an `export` audit event.

Reports group payments, visits, expired periods, renewals, joins, lapsed members, and payment methods for today, the last 7 or 30 days, or the current month. Large payment history uses `get_payment_export_page` with a revision check rather than loading every row. Reports are operational summaries, not accounting statements.

### 10. Administer staff and settings

**Flow:** Settings or Staff access → owner edits gym details, plans, payment QR, WhatsApp messages, or staff access → `settings`, `plan`, `planDelete`, `staffAdd`, `staffUpdate`, or `staffRemove` → refresh → updated configuration.

The owner can change a role, enable or disable staff, and remove access. Reception cannot manage staff. A user can change their own password through Supabase Auth, which is separate from `gym_action`.

### 11. Audit and developer support

**Flow:** Audit → bounded `audit_logs` pages; Developer Tools → developer workspace or correction → guarded RPC → refresh → audit trail.

The audit page reads bounded pages through server RPCs. Developer Tools is guarded by `is_developer()` and the `developer_accounts` allowlist. A developer correction records a reason and before/after state; it is not a normal gym action.

### 12. Install and update the PWA

**Flow:** First visit → manifest and service worker register → install prompt → cached shell; new deployment → cache version changes → update path.

The service worker caches the shell and hashed assets. It does not make the app an offline editor: writes still require a connection. After a deploy, test first visit, reload, install, update, and offline shell behavior.

## Feature status table

| Area                                   | Status in this repository                                   | Main locations                                                                         |
| -------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Email/password authentication          | Implemented                                                 | `src/features/auth/AuthScreen.tsx`, `src/data/client.ts`                               |
| Owner/reception role separation        | Implemented                                                 | `supabase/migrations/001_gymdesk.sql`, `get_gym_data`, `gym_action`                    |
| Member CRUD, archive, photos           | Implemented                                                 | `src/App.tsx`, `src/MemberRegistration.tsx`, `src/MemberProfile.tsx`, photo migrations |
| Plans and memberships                  | Implemented                                                 | `src/PlanSettings.tsx`, `src/MembershipForm.tsx`, `memberships` table                  |
| Payments, receipts, cancellation       | Implemented                                                 | `src/PaymentDetails.tsx`, `src/features/payments/PaymentReceipt.tsx`, `payments` table |
| Pending fees and attention lists       | Implemented                                                 | `src/features/dashboard/pendingFees.ts`, `src/features/dashboard/*`                    |
| Attendance and checkout                | Implemented                                                 | `src/features/attendance/*`, `attendance` table                                        |
| Reminder eligibility and text messages | Implemented                                                 | `src/ReminderForm.tsx`, `src/WhatsAppActions.tsx`, domain helpers                      |
| Reports and CSV exports                | Implemented, with known scale limits                        | `src/features/reports/Reports.tsx`, `get_payment_export_page`                          |
| Staff access management                | Implemented                                                 | `src/Admin.tsx`, `src/StaffManager.tsx`                                                |
| Audit history                          | Implemented, bounded pages                                  | `src/features/audit/*`, `get_gym_sections`/audit RPCs, `audit_logs`                    |
| Developer tools                        | Implemented, guarded                                        | `src/features/developer/DeveloperTools.tsx`, `developer_*` tables/RPCs                 |
| PWA install and offline shell          | Implemented                                                 | `public/manifest.webmanifest`, `public/sw.js`, `src/InstallPrompt.tsx`                 |
| WhatsApp Cloud API automation          | Implemented but requires external configuration             | `functions/api/whatsapp/*`, `whatsapp_config`, `message_dispatches`                    |
| WhatsApp image receipt                 | Proposed; not implemented                                   | Discussed only                                                                         |
| Multi-gym tenancy                      | Schema is gym-scoped, but product is single-gym in practice | `gym_id` across tables                                                                 |
| Online payments / gateway              | Not implemented                                             | No payment gateway in the repository                                                   |

## Repository map

| Path                                                                                         | What it contains                                                                                                 |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `src/main.tsx`                                                                               | React entry, error boundary, install prompt, service-worker registration.                                        |
| `src/App.tsx`                                                                                | Main application shell, page routing, modals, most feature composition.                                          |
| `src/app/useWorkspace.ts`                                                                    | Session-aware workspace state, loading, mutation coordination, cancellation, stale-result guards.                |
| `src/api.ts`                                                                                 | Browser data API: `liveLoad`, `liveAction`, `liveRefresh`, `sendWhatsApp`, Supabase client re-export.            |
| `src/data/`                                                                                  | Supabase client, command payload types, workspace validation, history pagination, invalidation, command results. |
| `src/domain.ts`                                                                              | Core TypeScript types and pure business helpers (dates, balances, statuses).                                     |
| `src/domain/workspaceIndex.ts`                                                               | Indexes for latest membership and last visit lookups.                                                            |
| `src/features/`                                                                              | Feature folders: auth, payments, dashboard, reports, attendance, audit, developer.                               |
| `src/shared/`                                                                                | Formatters, phone normalization, CSV, pagination, cache, stable events, server history.                          |
| `src/*.css`                                                                                  | Global, dashboard, mobile, refinement, and print styles.                                                         |
| `supabase/migrations/`                                                                       | Ordered SQL migrations from `001` to `044`.                                                                      |
| `supabase/seed.sql`                                                                          | Local-only seed plans and staff accounts.                                                                        |
| `supabase/config.toml`                                                                       | Local Supabase ports and project configuration.                                                                  |
| `functions/api/whatsapp/`                                                                    | Cloudflare Pages Functions for send, webhook, cron, dispatch, transport, and helpers.                            |
| `tests/`                                                                                     | Domain, database, service worker, performance, and Playwright tests.                                             |
| `public/`                                                                                    | PWA manifest, service worker, icons, headers, redirects.                                                         |
| `docs/learning/`                                                                             | This curriculum.                                                                                                 |
| `README.md`, `ARCHITECTURE.md`, `PLAN.md`, `DEPLOYMENT.md`, `PERFORMANCE.md`, `CHANGELOG.md` | Existing project documentation.                                                                                  |

## How the app is composed

```mermaid
flowchart TB
  Browser[React SPA in browser]
  Pages[Cloudflare Pages static assets]
  Auth[Supabase Auth]
  DB[(Supabase Postgres)]
  RPC[Postgres RPCs and RLS]
  Storage[Supabase Storage private photos]
  Functions[Cloudflare Pages Functions]
  Meta[WhatsApp Cloud API]

  Browser -->|loads| Pages
  Browser -->|sign in| Auth
  Browser -->|select / rpc| RPC
  RPC --> DB
  Browser -->|signed photo URLs| Storage
  Browser -->|POST /api/whatsapp/send| Functions
  Functions -->|service role RPC| RPC
  Functions -->|send messages| Meta
  Meta -->|webhook| Functions
```

Important boundary: the browser uses the Supabase **publishable** key, never the service-role key. The service-role key exists only in Cloudflare Pages environment variables for the WhatsApp Functions.

## How to run the project locally

### Option A: local Supabase

```powershell
npm install
npx supabase start
npx supabase db reset
npm run dev
```

Local ports from `supabase/config.toml`:

| Service  |  Port |
| -------- | ----: |
| API      | 61321 |
| Database | 61322 |
| Studio   | 61323 |
| Mailpit  | 61324 |

Seed accounts from `supabase/seed.sql`:

| Email             | Password      | Role      |
| ----------------- | ------------- | --------- |
| `owner@gym.local` | `password123` | owner     |
| `staff@gym.local` | `password123` | reception |
| `coach@gym.local` | `password123` | non-staff |

The Vite dev server proxies `/supabase` to the local API on port 61321. Check `vite.config.ts` before changing ports.

### Option B: hosted Supabase

Create `.env.local` with:

```text
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Apply migrations to the hosted project, then create or invite auth users and link them to `staff_profiles`. Never put the service-role key in a `VITE_` variable.

To copy cloud data into a local stack for debugging or training, follow [Restore cloud data into local](10-DEPLOYMENT-AND-DEVOPS.md#restore-cloud-data-into-local) in the deployment guide.

### Useful commands

| Command                | Purpose                                                                        |
| ---------------------- | ------------------------------------------------------------------------------ |
| `npm run dev`          | Start the Vite development server.                                             |
| `npm run typecheck`    | Type-check the app and Functions.                                              |
| `npm test`             | Run the main domain test file (`tests/domain.test.ts`).                        |
| `npm run test:db`      | Run isolated database/migration tests with PGlite.                             |
| `npm run check:server` | Run server/Function logic tests.                                               |
| `npm run test:all`     | Broad test suite for the app.                                                  |
| `npm run build`        | Build the production bundle.                                                   |
| `npm run check:bundle` | Enforce bundle-size budgets.                                                   |
| `npm run test:sw`      | Test the service worker.                                                       |
| `npm run test:live`    | Run live Supabase/Playwright checks; requires credentials and a running stack. |
| `npm run test:ui`      | Run browser UI tests.                                                          |

## What is implemented versus proposed

### Implemented now

- The full member, plan, membership, payment, attendance, reminder, report, staff, audit, developer, and settings surfaces described above.
- RPC-only writes with idempotency, audit logging, tenant scoping, and role checks.
- Scoped reads, compact dashboard reads, keyset history pages, and revision-checked receipt exports.
- Private content-addressed member photos.
- PWA shell, install prompt, and service worker.
- WhatsApp Cloud API Functions with webhook verification, dispatch claims, cron, and message logs.
- Test suites for domain logic, migrations, server functions, browser flows, performance, bundle size, and service worker.

### Proposed, not implemented

- A custom client domain on Cloudflare Pages.
- WhatsApp receipt images via Web Share or Cloud API media upload.
- Bounded server-side reads for every page (the current app still hydrates a full workspace for several history-dependent views).
- Durable cross-day reminder job queue and operator reconciliation UI.
- Online payment gateway integration.
- Multi-gym product experience, even though most tables are gym-scoped.
- Full production observability, RUM, SLOs, and multi-tenant load testing.

These are discussed in [12-PROJECT-ENHANCEMENT-PLAN.md](12-PROJECT-ENHANCEMENT-PLAN.md) as proposed work, not as current features.

## Known limits and uncertainties

- The app is designed around one gym per deployment in practice. The schema carries `gym_id`, but do not assume a complete multi-tenant onboarding product exists.
- The initial bootstrap still loads complete core financial histories for some flows. `PERFORMANCE.md` documents this and the compact dashboard mitigation.
- The Cloudflare Pages project name visible in `wrangler.toml` is `ngf-gym`, while the observed deployment URL is on the `gymdesk` pages domain. Verify the active Cloudflare project in the console before changing deployment settings.
- WhatsApp automation depends on Meta approval, phone number configuration, template approval, and server environment variables. The UI and functions exist, but a deployment may still be unconfigured.
- A custom domain and Supabase Auth URL configuration are not recorded in the repository. Verify them in the Cloudflare and Supabase dashboards.

## First exercise

Open `src/App.tsx` and find the page navigation. List every page that reuses the already-loaded workspace and every page that can trigger a full-history hydration. Compare your list with `src/data/readModel.ts` and `src/app/useWorkspace.ts`. Write down one risk of rendering financial data from the compact dashboard projection.

## Next step

Read [02-APPLICATION-ARCHITECTURE.md](02-APPLICATION-ARCHITECTURE.md) to see how the browser, data layer, RPCs, and database cooperate.
