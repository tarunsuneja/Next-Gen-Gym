# Glossary

Terms are defined in the context of GymDesk. Some are general software terms; the “where you see it” column points to the project-specific usage.

## Product and domain terms

| Term                           | Meaning in GymDesk                                                                                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Member**                     | A person in the gym's records. Members do not log in. A member can be active, archived, or deleted if there is no payment history.                                  |
| **Plan**                       | A reusable membership product defined by name, duration in months, and price in paise.                                                                              |
| **Membership**                 | A dated period of access for a member, with a plan name, fee, due date, optional discount, optional freeze, and cancellation state.                                 |
| **Payment**                    | A financial record tied to a membership and member. It has an amount in paise, method, reference, receipt number, paid date, recorded date, and cancellation state. |
| **Receipt**                    | The human-facing proof of payment. The payment row stores a snapshot of gym and member details so old receipts stay stable.                                         |
| **Visit / attendance**         | A check-in for a member on a day, optionally with a check-out time. One visit per member per day.                                                                   |
| **Reminder**                   | A manual contact log or a configured automation that targets a member based on expiry, dues, or another audience.                                                   |
| **Pending fees / outstanding** | The unpaid balance for active memberships. Cancelled memberships and cancelled payments are excluded.                                                               |
| **Overdue**                    | An outstanding amount whose due date has passed.                                                                                                                    |
| **Expiring soon**              | A membership ending within the app's configured attention window. The exact rule lives in the domain/dashboard code, not in this glossary.                          |
| **Freeze**                     | A date range inside a membership when access is paused and the end date is extended.                                                                                |
| **Resume**                     | Ending a scheduled or current freeze and adjusting the membership end date.                                                                                         |
| **Cancel membership**          | Marking a membership `cancelled = true` with a reason. The row remains in history but is excluded from current status and pending fees.                             |
| **Cancel payment / void**      | Marking a payment `voided = true` with a reason. The UI says “Cancel payment”; the database field is still `voided`.                                                |
| **Archived member**            | A member marked `archived = true`. Used instead of deletion when history should be kept.                                                                            |
| **Lapsed**                     | A prior membership period that ended without a current renewal, depending on report context. Read the report code rather than assuming a universal definition.      |
| **Owner / Admin**              | `staff_profiles.role = 'owner'`. Has full gym access, including owner-only actions.                                                                                 |
| **Reception / Staff**          | `staff_profiles.role = 'reception'`. Handles day-to-day operations with server-enforced limits.                                                                     |
| **Developer**                  | A user allowlisted in `developer_accounts` for guarded support tools. Separate from the owner role.                                                                 |
| **Gym**                        | The tenant row. In practice the product is single-gym, though most tables carry `gym_id`.                                                                           |
| **Paise**                      | The smallest Indian currency unit. `₹1 = 100 paise`. All money is stored as integer paise.                                                                          |
| **INR**                        | Indian rupee. Formatting follows the app's India/INR helpers.                                                                                                       |
| **Asia/Kolkata**               | The timezone used for “today”, day boundaries, and India-local dates.                                                                                               |

## Architecture and data terms

| Term                                | Meaning in GymDesk                                                                                                                                     |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **SPA**                             | Single-page application. The React app is served as static assets and handles routes in the browser.                                                   |
| **RPC**                             | Remote procedure call. The browser calls Postgres functions such as `get_gym_data`, `get_gym_sections`, and `gym_action`.                              |
| **`gym_action`**                    | The single Postgres function used for business writes. It validates role, gym, payload, idempotency, and business rules in one transaction.            |
| **Command**                         | A typed `Action` sent to `gym_action`, such as `payment`, `membership`, or `void`.                                                                     |
| **Query / read model**              | A shaped read such as the compact dashboard, full workspace, scoped sections, or a history page.                                                       |
| **Workspace**                       | The client-side `Data` object holding the gym, staff, members, plans, memberships, payments, attendance, reminders, messaging data, and related views. |
| **Compact dashboard**               | The `get_gym_dashboard` projection. It is not a complete ledger; it is only safe for dashboard views.                                                  |
| **Full hydration**                  | Loading the complete workspace through `get_gym_data` when a page needs full history.                                                                  |
| **Scoped read**                     | Refreshing only selected sections through `get_gym_sections`, rather than reloading the entire workspace.                                              |
| **Projection**                      | A shaped subset of data for a specific screen. Do not use a projection as a complete source of truth.                                                  |
| **Contract**                        | The agreed shape of data between layers. `src/data/commands.ts` and `workspaceContract.ts` are examples.                                               |
| **Runtime validation**              | Checking untrusted JSON at runtime, not only at compile time. `parseWorkspace` does this.                                                              |
| **Merge**                           | Combining a validated scoped response into the previous workspace without allowing unrequested fields to overwrite state.                              |
| **Invalidation / refresh sections** | The list of read sections affected by a command, defined in `src/data/invalidation.ts`.                                                                |
| **Idempotency**                     | The property that repeating the same request does not repeat its effect. `request_id` plus `action_requests` provides this.                            |
| **Request ID**                      | A UUID that identifies a command attempt. Retries reuse it; a different payload with the same ID is rejected.                                          |
| **`action_requests`**               | The idempotency ledger. It stores gym, actor, action, payload, and payload hash.                                                                       |
| **Audit log**                       | An append-only record of business actions in `audit_logs`.                                                                                             |
| **Compact audit payload**           | A sanitized audit payload that avoids storing large or sensitive values such as inline photos.                                                         |
| **Tenant isolation**                | Ensuring one gym cannot read or write another gym's data. Enforced by `gym_id` scope, RLS, and RPC checks.                                             |
| **RLS**                             | Row-level security in Postgres. A database policy that restricts which rows a role can access.                                                         |
| **Security definer**                | A Postgres function that runs with the privileges of its owner. Used for controlled RPCs that must check authorization themselves.                     |
| **Publishable key**                 | The public Supabase client key. Safe to ship in the browser; grants only what RLS/RPCs allow.                                                          |
| **Service-role key**                | A powerful Supabase key that bypasses RLS. Used only by serverless Functions, never in the browser.                                                    |
| **Anon / authenticated**            | Postgres roles used by Supabase clients. Direct table grants to them are revoked for application tables.                                               |
| **PKCE**                            | Proof Key for Code Exchange, an OAuth flow used by the Supabase client for safer auth redirects.                                                       |
| **JWT**                             | JSON Web Token. Supabase Auth issues tokens used to authorize RPC calls.                                                                               |
| **`my_gym()` / `my_role()`**        | Server-side helpers that resolve the current user's enabled gym and role.                                                                              |
| **`data_revision`**                 | A monotonic gym revision used to reject mixed-snapshot exports.                                                                                        |
| **Keyset pagination**               | Pagination using a stable cursor such as `(timestamp, id)` instead of `OFFSET`.                                                                        |
| **Cursor**                          | The position marker for the next or previous page.                                                                                                     |
| **Revision token**                  | An opaque token that represents a consistent export revision. If data changes, later pages are rejected.                                               |
| **Upsert**                          | Insert or update in one operation. Used for config rows such as `whatsapp_config`.                                                                     |
| **Constraint**                      | A database rule, such as a check, unique key, or foreign key.                                                                                          |
| **Index**                           | A database structure that speeds up lookups. Indexes cost storage and write time.                                                                      |
| **Backfill**                        | Filling existing rows with a new value after a schema change.                                                                                          |
| **Expand/contract migration**       | A safe rollout pattern: add the new shape, deploy compatible code, backfill, then remove the old shape.                                                |
| **Lock / row lock**                 | A database guard that prevents concurrent changes. `gym_action` locks the gym row.                                                                     |
| **Race condition**                  | A bug where the result depends on timing, such as two requests creating the same payment.                                                              |
| **N+1 query**                       | Repeated queries for each item instead of one batched query.                                                                                           |
| **O(n²)**                           | Work that grows with the square of the input size, often from nested loops.                                                                            |
| **Parity test**                     | A test that compares a new implementation's output with a reference implementation.                                                                    |
| **PGlite**                          | A Postgres-compatible database used in Node for migration tests. Not a full production server.                                                         |

## UI and UX terms

| Term                 | Meaning in GymDesk                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| **Design token**     | A CSS variable such as `--ink`, `--surface`, `--brand-ink`, or `--line`.                           |
| **Light/dark theme** | Theme selected by `data-theme` on the root element, with tokens in `src/theme.css`.                |
| **Record card**      | The mobile presentation of a table row, using `data-label` and stacked fields.                     |
| **Empty state**      | The message shown when a list or filter has no results.                                            |
| **Toast**            | A short success or error message after an action.                                                  |
| **Modal / dialog**   | An overlay for editing, receipts, confirmations, and other focused tasks.                          |
| **Focus trap**       | Keeping keyboard focus inside an open dialog.                                                      |
| **Focus-visible**    | The visible outline shown for keyboard focus.                                                      |
| **Touch target**     | The tappable area of a control, especially on mobile.                                              |
| **PWA**              | Progressive Web App. Here, an installable SPA with a manifest and service worker.                  |
| **Service worker**   | A browser worker that caches the app shell and assets. It does not make the app an offline editor. |
| **Manifest**         | `public/manifest.webmanifest`, which defines the installable app name, icons, and display mode.    |
| **Install prompt**   | The in-app prompt built from the browser's `beforeinstallprompt` event.                            |
| **Cache busting**    | Changing asset names or cache versions so browsers fetch new files.                                |
| **CSP**              | Content Security Policy. Restricts allowed scripts, styles, connections, images, and workers.      |
| **HSTS**             | HTTP Strict Transport Security. Forces HTTPS.                                                      |
| **Safe area**        | The visible area on phones with notches or gesture bars.                                           |
| **Reduced motion**   | A user preference to minimize non-essential animation.                                             |
| **Accessible name**  | The label a screen reader uses for a control, especially icon-only buttons.                        |

## Testing and operations terms

| Term                    | Meaning in GymDesk                                                                        |
| ----------------------- | ----------------------------------------------------------------------------------------- |
| **Typecheck**           | Compile-only verification with `tsc -b` and the Functions tsconfig.                       |
| **Unit / domain test**  | A fast test of pure logic, usually in `tests/domain.test.ts`.                             |
| **Database test**       | A test that applies migrations and exercises SQL/RPCs in PGlite.                          |
| **Server test**         | A test of Function helpers and request logic.                                             |
| **Browser test**        | A Playwright test against a real browser, optionally a live local stack.                  |
| **Live test**           | A test against a running Supabase/Vite stack. Often read-only.                            |
| **Smoke test**          | A short post-deploy check of critical paths.                                              |
| **Regression test**     | A test that prevents a previously fixed bug from returning.                               |
| **Fixture**             | Reusable test data or setup.                                                              |
| **Artifact**            | A file produced by a test or build, such as a screenshot, trace, or benchmark JSON.       |
| **Bundle budget**       | A limit on compressed JavaScript/CSS size, checked by `scripts/check-bundle.mjs`.         |
| **Gzip**                | Compression used when measuring bundle size.                                              |
| **LCP / INP / CLS**     | Core Web Vitals: loading, interaction responsiveness, and layout stability.               |
| **RUM**                 | Real User Monitoring. Production telemetry from actual browsers.                          |
| **SLO**                 | Service Level Objective. A target such as p95 latency or error rate.                      |
| **Observability**       | Logs, metrics, traces, and alerts that let you understand production.                     |
| **Rollback**            | Reverting to a previous deployment or restoring data after a bad change.                  |
| **Secret rotation**     | Replacing a compromised or aging credential.                                              |
| **Least privilege**     | Giving an account or key only the access it needs.                                        |
| **Smoke account**       | A dedicated test account for post-deploy checks.                                          |
| **Disposable database** | A database that can be destroyed after a test. Never the real gym database.               |
| **Load test**           | A test with realistic concurrency to measure capacity. Must use a disposable environment. |

## WhatsApp and Meta terms

| Term                   | Meaning in GymDesk                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- |
| **WhatsApp Cloud API** | Meta's API for sending WhatsApp messages from a business number.                                              |
| **WABA**               | WhatsApp Business Account. Its ID is stored in `whatsapp_config.waba_id`.                                     |
| **Phone number ID**    | The Meta identifier for the sending phone number, stored in `whatsapp_config.phone_number_id`.                |
| **Template**           | A pre-approved message format stored in `whatsapp_templates` and referenced by reminder rules.                |
| **Template variable**  | A placeholder such as `{{member_name}}`, limited to the supported variables in the editor.                    |
| **Consent**            | The member's `whatsapp_consent` flag. A send must not proceed without it.                                     |
| **Opt-in**             | The member's agreement to receive messages. Stored as consent, not inferred.                                  |
| **Quiet hours**        | A time window when automated messages must not be sent.                                                       |
| **Daily send cap**     | A per-gym limit on automated sends.                                                                           |
| **Webhook**            | Meta's callback to the app for delivery and inbound events.                                                   |
| **Verify token**       | The shared token used during webhook verification.                                                            |
| **App secret**         | The Meta secret used to verify the webhook HMAC signature.                                                    |
| **HMAC**               | A keyed hash used to prove a webhook payload came from Meta.                                                  |
| **Dispatch claim**     | A durable row in `message_dispatches` that prevents concurrent workers from sending the same message twice.   |
| **Unknown outcome**    | A send where the app cannot prove whether Meta accepted the message. Must be reconciled, not blindly retried. |
| **`wa.me` link**       | A manual WhatsApp click-to-chat link. It does not use the Cloud API.                                          |
| **Message log**        | `message_logs`, recording direction, template, status, and errors.                                            |

## AI and workflow terms

| Term                     | Meaning in GymDesk                                                                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| **Agent**                | An AI system that can investigate, plan, and act with tools. Here it is always supervised by a human.                        |
| **Prompt contract**      | A prompt with goal, context, scope, constraints, acceptance criteria, verification, and output format.                       |
| **Context file**         | A file such as `AGENTS.md` or `CLAUDE.md` that gives an agent project rules. This repository does not currently include one. |
| **Skill**                | A reusable instruction package for a recurring task.                                                                         |
| **MCP**                  | Model Context Protocol, a way to give an agent controlled access to tools and data.                                          |
| **Tool call**            | An action an agent takes, such as reading a file or running a command.                                                       |
| **Hallucination**        | A confident but false claim, such as a file, table, or feature that does not exist.                                          |
| **Plan-first workflow**  | Investigate and plan before editing.                                                                                         |
| **Human approval gate**  | A point where a person must approve scope, schema, money rules, or deployment.                                               |
| **Artifact handoff**     | Passing a written artifact between agents instead of a long chat transcript.                                                 |
| **File ownership**       | Assigning one agent as the only editor of a file at a time.                                                                  |
| **ADR**                  | Architecture Decision Record. A short document recording context, options, decision, and consequences.                       |
| **Multi-agent workshop** | The ten-role workflow in [08-MULTI-AGENT-DEVELOPMENT.md](08-MULTI-AGENT-DEVELOPMENT.md).                                     |

## Acronyms

| Acronym | Expansion                              |
| ------- | -------------------------------------- |
| ADR     | Architecture Decision Record           |
| API     | Application Programming Interface      |
| CI      | Continuous Integration                 |
| CSP     | Content Security Policy                |
| CSV     | Comma-Separated Values                 |
| DB      | Database                               |
| HMAC    | Hash-based Message Authentication Code |
| HSTS    | HTTP Strict Transport Security         |
| INP     | Interaction to Next Paint              |
| INR     | Indian Rupee                           |
| JWT     | JSON Web Token                         |
| LCP     | Largest Contentful Paint               |
| MCP     | Model Context Protocol                 |
| NGF     | The Next Generation Fitness Gym        |
| PKCE    | Proof Key for Code Exchange            |
| PWA     | Progressive Web App                    |
| RLS     | Row-Level Security                     |
| RPC     | Remote Procedure Call                  |
| RUM     | Real User Monitoring                   |
| SLO     | Service Level Objective                |
| SPA     | Single-Page Application                |
| SQL     | Structured Query Language              |
| SW      | Service Worker                         |
| UI      | User Interface                         |
| UX      | User Experience                        |
| WABA    | WhatsApp Business Account              |

## Next step

Return to [INDEX.md](INDEX.md) to choose a reading path or jump back to [00-LEARNING-ROADMAP.md](00-LEARNING-ROADMAP.md).
