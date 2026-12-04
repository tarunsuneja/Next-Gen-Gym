# Database Design

The database is the most important part of GymDesk. The UI can be replaced; the financial and membership history cannot. This document explains the schema, the security model, the migration history, and the rules you must preserve when changing SQL.

## Database platform

- Hosted/local Postgres through Supabase.
- Auth users are stored in Supabase's `auth.users`.
- Application data lives in the `public` schema.
- Browser access is through RPCs and RLS-protected reads.
- Direct table grants to `anon` and `authenticated` are revoked in the base migration; RPCs are the API.
- Migrations are ordered files in `supabase/migrations/`.

## Entity-relationship model

```mermaid
erDiagram
  GYMS ||--o{ STAFF_PROFILES : employs
  GYMS ||--o{ MEMBERS : has
  GYMS ||--o{ PLANS : offers
  GYMS ||--o{ MEMBERSHIPS : records
  GYMS ||--o{ PAYMENTS : records
  GYMS ||--o{ ATTENDANCE : records
  GYMS ||--o{ REMINDER_LOGS : records
  GYMS ||--o{ AUDIT_LOGS : records
  GYMS ||--o{ ACTION_REQUESTS : records
  GYMS ||--o{ WHATSAPP_CONFIG : configures
  GYMS ||--o{ WHATSAPP_TEMPLATES : defines
  GYMS ||--o{ REMINDER_RULES : schedules
  GYMS ||--o{ MESSAGE_LOGS : logs
  GYMS ||--o{ MESSAGE_DISPATCHES : claims
  GYMS ||--o{ DEVELOPER_ACCOUNTS : permits
  GYMS ||--o{ DEVELOPER_CORRECTIONS : audits

  MEMBERS ||--o{ MEMBERSHIPS : owns
  MEMBERS ||--o{ PAYMENTS : makes
  MEMBERS ||--o{ ATTENDANCE : visits
  MEMBERS ||--o{ REMINDER_LOGS : contacted
  MEMBERS ||--o{ MESSAGE_LOGS : receives
  MEMBERS ||--o{ MESSAGE_DISPATCHES : targeted

  MEMBERSHIPS ||--o{ PAYMENTS : paid_by
  PLANS ||--o{ MEMBERSHIPS : template_for

  AUTH_USERS ||--|| STAFF_PROFILES : maps_to
  AUTH_USERS ||--o{ AUDIT_LOGS : acts
  AUTH_USERS ||--o{ ACTION_REQUESTS : sends
  AUTH_USERS ||--o{ DEVELOPER_ACCOUNTS : allowlisted
  AUTH_USERS ||--o{ DEVELOPER_CORRECTIONS : performs
```

`AUTH_USERS` represents Supabase's `auth.users`; it is managed by Supabase Auth, not by an application migration.

## Table catalogue

### Core gym and people

| Table            | Key columns                                                                                                                                                     | Purpose                                                                                                                        |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `gyms`           | `id`, `name`, `phone`, `address`, `receipt_seq`, `data_revision`, `whatsapp_messages`, `payment_qr`, `payment_payee`                                            | Tenant row and gym profile/settings. `receipt_seq` allocates receipt numbers. `data_revision` supports export/revision checks. |
| `staff_profiles` | `user_id` PK, `gym_id`, `role`, `enabled`                                                                                                                       | Maps an Auth user to a gym and role (`owner` or `reception`).                                                                  |
| `members`        | `id`, `gym_id`, `name`, `phone`, `email`, `notes`, `gender`, `address`, `height`, `weight`, `joined`, `left_on`, `archived`, `photo`, `dob`, `whatsapp_consent` | Member identity and profile. `archived` is not the same as deleted.                                                            |
| `plans`          | `id`, `gym_id`, `name`, `months`, `price`                                                                                                                       | Plan catalogue. Price is integer paise.                                                                                        |

### Membership and money

| Table              | Key columns                                                                                                                                                                                                             | Purpose                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `memberships`      | `id`, `gym_id`, `member_id`, `plan_name`, `start_date`, `end_date`, `amount`, `base_amount`, `discount_type`, `discount_value`, `due_date`, `freeze_start`, `freeze_end`, `freeze_reason`, `cancelled`, `cancel_reason` | One membership period. Amount is paise. A cancelled membership remains in history but is excluded from current balances.                  |
| `payments`         | `id`, `gym_id`, `membership_id`, `member_id`, `amount`, `method`, `reference`, `paid_at`, `recorded_at`, `receipt`, `voided`, `void_reason`, `request_id`, gym/member snapshot fields                                   | Financial record and receipt snapshot. A payment stores the gym and member names at the time of payment so an old receipt remains stable. |
| `gyms.receipt_seq` | bigint                                                                                                                                                                                                                  | Monotonic receipt counter. Receipt allocation happens server-side under the gym lock.                                                     |

`payments.method` is constrained to `Cash`, `UPI`, `Card`, or `Bank transfer`. Money is a positive integer for payments; the database uses `bigint` and the UI treats the value as paise.

### Operations

| Table             | Key columns                                                                           | Purpose                                                                   |
| ----------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `attendance`      | `id`, `gym_id`, `member_id`, `day`, `checked_at`, `checked_out_at`, `override_reason` | A visit. Unique per member per day. Checkout only for today's visit.      |
| `reminder_logs`   | `id`, `gym_id`, `member_id`, `contacted_at`, `kind`, `note`, `next_date`              | Manual contact/reminder history.                                          |
| `audit_logs`      | `id`, `gym_id`, `actor`, `action`, `payload`, `created_at`                            | Business audit trail. Payload is compacted to avoid storing large photos. |
| `action_requests` | `id` PK, `gym_id`, `actor`, `action`, `payload`, `payload_hash`, `created_at`         | Idempotency ledger for `gym_action`.                                      |

### WhatsApp and messaging

| Table                | Key columns                                                                                                                        | Purpose                                                                         |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `whatsapp_config`    | `gym_id` PK, `phone_number_id`, `waba_id`, `display_name`, `sender_phone`, `enabled`, `daily_send_cap`, `quiet_start`, `quiet_end` | Per-gym sender configuration. Secrets stay in the environment, not this table.  |
| `whatsapp_templates` | `id`, `gym_id`, `name`, `category`, `language`, `body`, `variables`, `meta_template_id`, `status`, `is_active`                     | Template content and Meta approval state. Unique per gym and name.              |
| `reminder_rules`     | `id`, `gym_id`, `name`, `offset_days`, `template_name`, `audience`, `is_active`                                                    | When to send automation. `inactive` automation is explicitly not available yet. |
| `message_logs`       | `id`, `gym_id`, `member_id`, `direction`, `template_name`, `wa_message_id`, `phone`, `body`, `payload`, `status`, `error`          | Outbound/inbound message history and delivery status.                           |
| `message_dispatches` | `dispatch_key` PK, `gym_id`, `member_id`, `template_name`, `state`, `provider_id`, `error`                                         | Durable claim ledger so concurrent workers do not send the same message twice.  |

### Developer support

| Table                   | Key columns                                                                                        | Purpose                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `developer_accounts`    | `user_id` PK, `gym_id`, `enabled`                                                                  | Allowlist for developer tools. Granted only by a trusted operator. |
| `developer_corrections` | `request_id` PK, `gym_id`, `actor`, `action`, `payload`, `reason`, `before_record`, `after_record` | Immutable before/after record for guarded corrections.             |

## RLS and access model

The base migration enables RLS and revokes table access from `anon` and `authenticated`:

```sql
alter table public.members enable row level security;
revoke all on public.members from anon, authenticated;
```

The application does not query these tables directly from the browser. It calls security-definer RPCs, which check:

```sql
g uuid := public.my_gym();
r text := public.my_role();
if g is null then raise exception 'No active gym access.'; end if;
```

`my_gym()` and `my_role()` read `staff_profiles` for the current `auth.uid()` and only return enabled rows. This means:

- An authenticated user with no `staff_profiles` row gets no workspace.
- A disabled staff member loses access.
- A valid session cannot choose a gym ID from the client.
- RLS is a second layer; the RPC does not rely on the browser to filter.

Storage has a separate policy for the private `member-photos` bucket, keyed by the gym ID in the object path.

## Migrations

Migrations are the schema history. Never edit an applied migration in a shared environment; add a new one.

| Migration                               | What it adds                                                                                                                           |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `001_gymdesk.sql`                       | Core tables, indexes, RLS, `my_gym`, `my_role`, `get_gym_data`, `gym_action`.                                                          |
| `002`-`005`                             | Member profile fields, membership plan editing, daily operations, professional workflows.                                              |
| `006_whatsapp_reminders.sql`            | WhatsApp config, templates, rules, logs, `wa_*` helpers.                                                                               |
| `007_staff_audit_admin.sql`             | Staff and audit administration.                                                                                                        |
| `008`-`015`                             | Lifecycle integrity, membership edit, photos, birthdays/discounts/departures, checkout, hardening, reminder regressions, admin labels. |
| `016_member_enrollment.sql`             | Atomic member + enrollment flow.                                                                                                       |
| `017_full_payment_checkout.sql`         | Full payment checkout behavior.                                                                                                        |
| `018_scoped_workspace_reads.sql`        | `get_gym_sections` and compact audit payloads.                                                                                         |
| `019_compact_command_history.sql`       | Payload hashing and compact command history.                                                                                           |
| `020_message_dispatch_claims.sql`       | Durable dispatch claims.                                                                                                               |
| `021_private_member_photos.sql`         | Private photo bucket and storage references.                                                                                           |
| `022_dispatch_reconciliation.sql`       | Unknown/abandoned dispatch reconciliation.                                                                                             |
| `023_tenant_history_indexes.sql`        | Tenant-scoped history and lookup indexes.                                                                                              |
| `024_history_keyset_reads.sql`          | Keyset history pages.                                                                                                                  |
| `025_lazy_audit_bootstrap.sql`          | Audit no longer ships in startup snapshot.                                                                                             |
| `026_history_index_cleanup.sql`         | Index cleanup.                                                                                                                         |
| `027_bounded_reminder_dispatch.sql`     | Bounded reminder candidates and abandoned-claim handling.                                                                              |
| `028_versioned_payment_exports.sql`     | Revision-checked receipt export pages.                                                                                                 |
| `029_dashboard_read_model.sql`          | Compact dashboard projection.                                                                                                          |
| `030_attendance_history_pages.sql`      | Attendance keyset pages.                                                                                                               |
| `031_deferred_membership_payment.sql`   | Deferred membership payment support.                                                                                                   |
| `032_member_joining_date.sql`           | Member `joined` behavior.                                                                                                              |
| `033_developer_tools.sql`               | Developer allowlist, workspace, guarded corrections.                                                                                   |
| `034_developer_payment_delete.sql`      | Developer payment deletion support.                                                                                                    |
| `035_settle_dues_before_renewal.sql`    | Renewal requires settling dues.                                                                                                        |
| `036_ignore_cancelled_renewal_dues.sql` | Cancelled memberships excluded from renewal dues.                                                                                      |
| `037_explicit_membership_extension.sql` | Explicit extension flow.                                                                                                               |
| `038_optional_payment_reference.sql`    | Reference can be empty.                                                                                                                |
| `039_payment_received_date.sql`         | `paid_at` separated from `recorded_at`.                                                                                                |
| `040_developer_only_audit.sql`          | Developer-only audit visibility rules.                                                                                                 |
| `041_gym_payment_qr.sql`                | Payment QR and payee fields.                                                                                                           |
| `042_whatsapp_message_content.sql`      | Editable WhatsApp message text.                                                                                                        |
| `043_calendar_month_expiry.sql`         | Calendar-month expiry calculation.                                                                                                     |
| `044_delete_cancelled_member.sql`       | Cleanup for deleting a cancelled member without payment history.                                                                       |

Later migrations sometimes replace a large function definition or patch it with dynamic SQL to preserve existing logic while adding fields. This is fragile if done casually. Read the migration that actually defines the behavior you are changing.

## Indexes and query strategy

Important indexes from the early schema:

```sql
create index members_gym_idx on public.members(gym_id);
create index memberships_member_idx on public.memberships(gym_id, member_id, end_date);
create index payments_membership_idx on public.payments(membership_id);
create index attendance_gym_day_idx on public.attendance(gym_id, day);
```

Later migrations add tenant-scoped history indexes for audit, messages, payments, contacts, renewals, and dues. The goal is to avoid scanning a shared table across all gyms.

### Keyset pagination

History RPCs use `(timestamp, id)` cursors, not `OFFSET`. Ten records per UI page is the common size; SQL rejects limits outside a safe range. Keyset pagination stays stable when rows are inserted and avoids the cost of deep offsets.

### Revision checks for exports

Receipt exports use a monotonic `gyms.data_revision` token. Every relevant write advances the revision transactionally. Each export page validates the token, so a concurrent edit causes a retry instead of a mixed snapshot. This is optimistic consistency, not a long-lived database snapshot.

## Money and date rules

- Store money as integer paise.
- Never use `float` for money.
- Use `bigint` for payment and plan amounts.
- Use `date` for membership start/end, due dates, attendance day, and birthdays.
- Use `timestamptz` for timestamps such as `created_at`, `paid_at`, `recorded_at`, `checked_at`.
- Use India-local “today” in server rules.
- Calendar-month expiry is handled by migration `043`; do not assume a fixed 30-day month.

## Receipt design

A receipt is not just a join at render time. The `payments` row stores:

- `gym_name`, `gym_phone`, `gym_address`
- `member_name`
- `receipt`
- `amount`, `method`, `reference`
- `paid_at`
- `voided`, `void_reason`

This snapshot keeps an old receipt stable even if the gym later changes its name or phone, or the member changes their name. The receipt number is unique per gym via `unique(gym_id, receipt)`.

## Cancelled versus deleted

| Concept              | Behavior                                                                                                                           |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Cancelled membership | `cancelled = true`, reason stored, row kept for history. Excluded from current active status and pending-fee calculations.         |
| Cancelled payment    | `voided = true`, reason stored, row kept. Excluded from balances and valid receipt totals. UI label is “Cancelled”.                |
| Archived member      | `archived = true`, row kept. Used instead of deletion when history exists.                                                         |
| Deleted member       | Allowed only when there is no payment history; dependent messages/visits/reminders/memberships are removed in the guarded command. |

Do not “clean up” financial history with a hard delete. The product intentionally keeps cancelled records for audit and reporting.

## Database testing

`tests/database.mjs` uses PGlite to:

- apply migrations in order,
- create a gym and staff/member fixtures,
- exercise commands and read functions,
- assert financial and lifecycle behavior,
- verify migration regressions.

PGlite is not a full production Postgres cluster. It is excellent for deterministic migration tests. It does not prove concurrent lock behavior or production planner behavior.

## Schema change checklist

- [ ] Add a new numbered migration; do not edit an applied one.
- [ ] Include constraints and indexes.
- [ ] Consider RLS and grants.
- [ ] Update `gym_action` or the relevant RPC in a new migration.
- [ ] Keep idempotency and audit behavior.
- [ ] Regenerate `src/data/database.generated.ts`.
- [ ] Update TypeScript contracts.
- [ ] Add PGlite/database tests.
- [ ] Add UI tests if the read shape changes.
- [ ] Verify migration order on a clean database.
- [ ] Document any production rollout concern, especially locking or index build time.

## Exercises

1. Draw the membership/payment relationship and explain why a payment references both `membership_id` and `member_id`.
2. Explain why `payments` stores `gym_name` and `member_name` instead of joining at receipt time.
3. Find the index that supports latest membership lookup. Explain the column order.
4. Explain the difference between `voided`, `cancelled`, `archived`, and deleted.
5. Read migration `028` and describe the export revision check in your own words.
6. Add a harmless new index in a disposable branch and explain which query it helps.

## Next step

Read [07-AI-ASSISTED-DEVELOPMENT.md](07-AI-ASSISTED-DEVELOPMENT.md) to learn how to use coding agents on this codebase without breaking its contracts.
