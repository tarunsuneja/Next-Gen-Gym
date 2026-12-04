# Backend architecture

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

## Command and query boundaries

Core CRM calls go from browser adapter to Supabase RPC. TypeScript commands are compile-time contracts; SQL enforces business/authorization conditions. Read adapters distinguish compact dashboard, full workspace, scoped refresh, cursor history, attendance pages and revision-consistent export. The PostgreSQL command dispatcher is the transactional application backend ([A2-01](EVIDENCE-REGISTER.md#a2-01), [A2-02](EVIDENCE-REGISTER.md#a2-02), [A3-11](EVIDENCE-REGISTER.md#a3-11)).

| Finding | Actual source behavior | Source and object |
|---|---|---|
| [A2-03](EVIDENCE-REGISTER.md#a2-03) | Derives tenant/role; locks gym row before matching request actor/action/payload hash; exact replay returns; successful mutation appends request/audit. | `supabase/migrations/021_private_member_photos.sql:11–25,277–278; 019_compact_command_history.sql` — gym_action; action_requests; audit_logs |
| [A2-04](EVIDENCE-REGISTER.md#a2-04) | Enrollment calls membership; membership may call payment with separate request ID, all within the enclosing SQL transaction. | `supabase/migrations/021_private_member_photos.sql:49–51,66–80; 031_deferred_membership_payment.sql:6–24` — gym_action member/membership/payment branches |
| [A2-05](EVIDENCE-REGISTER.md#a2-05) | A committed write followed by failed reload is reported as saved, warning not to reenter payment; old snapshot can remain. | `src/data/commandResult.ts:1–25; src/app/useWorkspace.ts:164–204` — commitAndRefresh; CommittedRefreshError; mutate |
| [A2-06](EVIDENCE-REGISTER.md#a2-06) | Mutation lock, aborts and epoch/generation/identity checks reject overlapping mutations and obsolete reads; offline writes are rejected. | `src/app/useWorkspace.ts:35–39,49–112,149–204` — useWorkspace |
| [A2-07](EVIDENCE-REGISTER.md#a2-07) | Lifecycle commands refresh memberships/audit; payment/void refresh payments/audit; compact snapshot writes cause full reload. | `src/data/invalidation.ts:3–60; src/api.ts:58–66` — affectedSections; liveRefresh |
| [A2-09](EVIDENCE-REGISTER.md#a2-09) | Content-addressed photo upload occurs before gym_action; adapter has no compensating deletion if SQL fails. | `src/data/photos.ts:30–79; src/api.ts:69–72` — prepareMemberPhoto |
| [A3-15](EVIDENCE-REGISTER.md#a3-15) | Later migrations transform pg_get_functiondef through exact anchors; no expanded final installed function snapshot supplied. | `supabase/migrations/021_private_member_photos.sql:11; 031–044 migration transformations` — gym_action migration composition |

## Transaction sequence

```text
request ID + typed payload
  -> derive enabled staff gym and role
  -> lock gym row FOR UPDATE
  -> existing request? verify actor/action/gym/hash; exact replay returns
  -> branch authorization and business validation
  -> membership/payment/attendance/etc write
  -> nested SQL operations if applicable
  -> record action_request + audit
  -> command returns after transaction outcome
  -> refresh read(s) -> validate -> client snapshot
```

All commands for the same gym share the row-lock boundary. This is a source-defined contention/dependency observation, not a measured bottleneck. Sequential replay tests are not real concurrent lock proof ([A2-03](EVIDENCE-REGISTER.md#a2-03), [A6-08](EVIDENCE-REGISTER.md#a6-08)).

## External boundaries

Photo upload precedes the transaction. Refresh follows commit. Optional messaging authenticates through Cloudflare, then claims work using privileged RPCs and calls an external provider. None is an atomic part of a general browser-to-provider transaction. Operational availability, retry outcomes and actual unreferenced storage count are UNKNOWN ([A2-09](EVIDENCE-REGISTER.md#a2-09), [A2-12](EVIDENCE-REGISTER.md#a2-12), [A8-09](EVIDENCE-REGISTER.md#a8-09)).

## Lifecycle composition

The complete gym_action definition in021 is amended by031–044. Deferred payment, cancelled-dues filtering, optional references, received date, developer audit, calendar expiry and delete behavior cannot be inferred from021 alone. No installed expanded definition was queried ([A3-15](EVIDENCE-REGISTER.md#a3-15)).

