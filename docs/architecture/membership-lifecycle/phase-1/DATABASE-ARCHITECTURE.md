# Database architecture

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

## Relational map

```mermaid
erDiagram
  AUTH_USERS ||--o| STAFF_PROFILES : authenticates
  AUTH_USERS ||--o| DEVELOPER_ACCOUNTS : allowlisted
  GYMS ||--o{ STAFF_PROFILES : scopes
  GYMS ||--o{ MEMBERS : owns
  GYMS ||--o{ PLANS : offers
  MEMBERS ||--o{ MEMBERSHIPS : purchases
  MEMBERSHIPS ||--o{ PAYMENTS : settles
  MEMBERS ||--o{ PAYMENTS : named_member
  MEMBERS ||--o{ ATTENDANCE : visits
  MEMBERS ||--o{ REMINDER_LOGS : contacts
  GYMS ||--o{ AUDIT_LOGS : records
  GYMS ||--o{ ACTION_REQUESTS : deduplicates
  AUTH_USERS ||--o{ AUDIT_LOGS : actor
```

Core evidence: [A3-01](EVIDENCE-REGISTER.md#a3-01), [A3-02](EVIDENCE-REGISTER.md#a3-02), [A3-06](EVIDENCE-REGISTER.md#a3-06), [A3-10](EVIDENCE-REGISTER.md#a3-10). Diagram omits some ancillary messaging/correction relationships for readability. Memberships have **no plan_id FK**; attendance has **no membership_id FK**. A payment has both member and membership references, but their agreement is enforced through normal command derivation rather than a relational composite constraint.

## Model and command semantics

| Finding | Actual source behavior | Source and object |
|---|---|---|
| [A3-02](EVIDENCE-REGISTER.md#a3-02) | Stores plan_name text, period/charge, discounts/due/cancel fields and one freeze interval; no pause-history table or prior-period lineage field found in001–044. | `supabase/migrations/001_gymdesk.sql:6–7; 004_daily_operations.sql:4–9; 011_birthdays_discounts_departures.sql:4–6` — memberships |
| [A3-04](EVIDENCE-REGISTER.md#a3-04) | Inserts a new membership, rejects overlap and computes end from submitted start + current plan months;043 changes minus-one-day to same calendar day. | `supabase/migrations/021_private_member_photos.sql:66–80; 043_calendar_month_expiry.sql:1–13` — membership command |
| [A3-05](EVIDENCE-REGISTER.md#a3-05) | Positive fee can be explicitly deferred without receipt; due date >= today; other noncancelled dues block purchase; any noncancelled end > today+7 blocks extension. | `supabase/migrations/031_deferred_membership_payment.sql:7–26; 035_settle_dues_before_renewal.sql:9–16; 036_ignore_cancelled_renewal_dues.sql:7–13; 037_explicit_membership_extension.sql:9–15` — gym_action patched guards |
| [A3-06](EVIDENCE-REGISTER.md#a3-06) | Requires entire remaining nonvoid balance; increments per-gym receipt sequence; unique tenant receipt and partial unique request; reference optional after038. | `supabase/migrations/021_private_member_photos.sql:131–140; 001_gymdesk.sql:8; 005_professional_workflows.sql:2–3; 038_optional_payment_reference.sql` — payment command; payments uniqueness |
| [A3-07](EVIDENCE-REGISTER.md#a3-07) | paid_at is selected receipt date; recorded_at insertion time; historical dates use noon India time; gym/member display fields snapshotted, membership plan/period read from linked membership. | `supabase/migrations/039_payment_received_date.sql:1–29; 001_gymdesk.sql:8; src/features/payments/PaymentReceipt.tsx` — payments; receipt |
| [A3-08](EVIDENCE-REGISTER.md#a3-08) | Requires bounded dates inside period and nonpast start; immediately adds inclusive scheduled days; blocks current freeze/future overlap; resume today removes unused scheduled credit. | `supabase/migrations/021_private_member_photos.sql:82–104; src/domain.ts:569–614` — freeze/resume branches |
| [A3-09](EVIDENCE-REGISTER.md#a3-09) | Edit restricts paid price/plan, checks overlap and clears freeze fields; cancel sets flags without deleting receipts; early expiry blocks current/scheduled freeze. | `supabase/migrations/021_private_member_photos.sql:91–92,106–130` — membershipEdit; cancel; membershipExpire |
| [A3-13](EVIDENCE-REGISTER.md#a3-13) | Relevant row writes advance gym revision; subsequent export pages require same revision. | `supabase/migrations/028_versioned_payment_exports.sql:3–49` — gym revision and export RPC |
| [A3-14](EVIDENCE-REGISTER.md#a3-14) | Nonvoid payments block deletion; with retained payment history require cancelled memberships and reason; snapshots precede removal. | `supabase/migrations/044_delete_cancelled_member.sql:9–29; 021_private_member_photos.sql:55–65` — memberDelete |

## Constraints and indexes

Source001 declares UUID identities, individual FKs, membership end>=start/amount>=0, positive payments/allowed methods, per-gym unique receipt, plan duration1–36, nonnegative price and one attendance/member/day.005 adds partial payment request uniqueness. No membership-range exclusion constraint was found; ordinary overlap checks occur inside serialized RPC ([A3-01](EVIDENCE-REGISTER.md#a3-01), [A3-04](EVIDENCE-REGISTER.md#a3-04), [A3-06](EVIDENCE-REGISTER.md#a3-06), [A3-10](EVIDENCE-REGISTER.md#a3-10)).

Index declarations include tenant/member/expiry and payment-membership keys (001:13–16); tenant history and partial noncancelled due/expiry indexes (023:4–10); audit cursor (024:42); latest member attendance/dashboard indexes (029:28–29); attendance cursor (030:27); unresolved dispatch index (027:2). Their existence in SQL is VERIFIED; installed presence, planner use and effectiveness are UNKNOWN.

## Migration and read-model provenance

Application SQL 001–044 defines the source baseline.021 is the final full dispatcher body, with later exact-anchor transformations.039–044 are untracked at discovery. Hosted Auth schema is not defined entirely by these application migrations. Neither app migration number parity nor generated TypeScript proves local/cloud Auth equivalence ([B-01](EVIDENCE-REGISTER.md#b-01), [A3-15](EVIDENCE-REGISTER.md#a3-15), [A7-07](EVIDENCE-REGISTER.md#a7-07)).

Full/scoped/dashboard/history/export/attendance RPC projections each have different completeness and paging semantics. A scalar JSON-returning RPC is not proven bounded merely by API max_rows. No query plans, cardinalities, live constraints or data consistency were inspected ([A3-11](EVIDENCE-REGISTER.md#a3-11), [A7-07](EVIDENCE-REGISTER.md#a7-07)).

