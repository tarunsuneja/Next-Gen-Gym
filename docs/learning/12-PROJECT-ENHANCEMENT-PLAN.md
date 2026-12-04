# Project Enhancement Plan

This document proposes improvements. It does **not** claim that they exist. Every item is labeled as proposed, and each one states the current limitation, the smallest safe first step, the risks, and how to verify it.

The plan is based on:

- the current repository behavior,
- `PERFORMANCE.md` and its stated limits,
- the deployment and security model,
- the existing test and migration strategy.

## Guiding principles

1. **Protect financial correctness first.** A faster or prettier app that shows the wrong balance is worse than a slower correct one.
2. **Prefer bounded reads over client-side optimization.** The biggest known limit is full-history bootstrap, not React rendering.
3. **Keep one write path.** New features should use `gym_action` unless there is a strong, reviewed reason.
4. **Do not break the audit trail.** Destructive and financial operations need reasons and audit records.
5. **Make rollout reversible.** Prefer expand/contract migrations and backward-compatible frontend changes.
6. **Measure before optimizing.** Do not claim capacity from local microbenchmarks.
7. **Do not invent product scope.** Features such as online payments or multi-gym require a business decision, not just code.

## Current limitations with evidence

| Limitation                                           | Evidence                                                      | Impact                                                               |
| ---------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------- |
| Full-history bootstrap for several flows             | `PERFORMANCE.md`, `src/data/readModel.ts`, hydration behavior | Startup and navigation cost grows with history.                      |
| Reports and some exports still rely on loaded arrays | `PERFORMANCE.md` remaining limits                             | Large gyms may hit memory/CPU limits.                                |
| Gym-wide command lock                                | `gym_action` locks the gym row                                | Correct but serializes writes per gym.                               |
| No durable cross-day reminder queue                  | `PERFORMANCE.md` audit remediation section                    | Missed days are not a durable backlog.                               |
| Production observability/RUM/SLOs not configured     | `PERFORMANCE.md`                                              | Cannot prove p95 latency or detect regressions.                      |
| Photo orphan reconciliation incomplete               | `PERFORMANCE.md`                                              | Storage may retain unreferenced objects.                             |
| Large `App.tsx` and global CSS                       | Repository structure, `PERFORMANCE.md`                        | Harder to change safely; style conflicts possible.                   |
| Custom domain pending                                | Project context                                               | Auth URLs, webhook URLs, and handover depend on it.                  |
| WhatsApp receipt images not implemented              | Deferred product request                                      | Manual text only for receipts.                                       |
| No online payment gateway                            | Not in repository                                             | Payments are recorded manually.                                      |
| Single-gym product experience                        | Schema is gym-scoped, product is single-gym                   | Multi-gym would need onboarding, roles, billing, and isolation work. |

## Priority summary

| Priority | Initiative                                         | User value                | Engineering risk | Effort     |
| -------- | -------------------------------------------------- | ------------------------- | ---------------- | ---------- |
| P0       | Production go-live hardening                       | High                      | Medium           | 1-2 weeks  |
| P1       | Bounded member/operations/report reads             | High                      | High             | 4-8 weeks  |
| P1       | Durable reminder queue and operator UI             | Medium-high               | High             | 3-5 weeks  |
| P1       | Observability, RUM, and load testing               | High                      | Medium           | 2-4 weeks  |
| P2       | Narrower write locking with real concurrency tests | Medium                    | Very high        | 4-8 weeks  |
| P2       | Photo reconciliation and batch signing             | Medium                    | Medium           | 1-2 weeks  |
| P2       | App decomposition and style consolidation          | Medium                    | Medium           | Continuous |
| P2       | WhatsApp receipt image                             | Medium                    | Medium           | 1-2 weeks  |
| P3       | Online payments                                    | High (business-dependent) | Very high        | 6+ weeks   |
| P3       | Multi-gym                                          | Business-dependent        | Very high        | Quarters   |

## P0: Production go-live hardening

### Problem

The app is deployed, but production readiness depends on details outside the repository: custom domain, Auth URLs, secrets, backups, account ownership, and verified restore.

### Proposal

Complete the operational checklist in [10-DEPLOYMENT-AND-DEVOPS.md](10-DEPLOYMENT-AND-DEVOPS.md):

1. Bind the client domain.
2. Set Supabase Site URL and redirect URLs to the final domain.
3. Confirm production and preview environments use separate Supabase projects or explicit read-only previews.
4. Verify all server secrets are set only in Cloudflare.
5. Enable and test backups, including a restore into a throwaway project.
6. Document account ownership and handover contacts.
7. Run the full smoke test with real owner and reception accounts.
8. Verify the CSP against the final domain.
9. Verify Meta webhook URLs if WhatsApp automation is enabled.
10. Rotate any secret that has been shared in chat, screenshots, or logs.

### Files and consoles

- Cloudflare Pages settings and DNS.
- Supabase Auth URL Configuration and backups.
- `public/_headers`
- `.env.example`
- `DEPLOYMENT.md`

### Risks

- Pointing preview builds at production data.
- Losing access because the original developer owns the accounts.
- A password reset that fails because SMTP is not configured.
- A CSP that blocks the final domain or a new service.

### Acceptance criteria

- [ ] Final domain serves the app over HTTPS.
- [ ] Login and password reset work on the final domain.
- [ ] A restore has been tested.
- [ ] Preview cannot write to production records.
- [ ] Secrets are documented in a secure vault, not Git.
- [ ] Smoke test passes.

## P1: Bounded member, operations, and report reads

### Problem

`PERFORMANCE.md` states that the full core financial bootstrap remains a limit. Some pages hydrate complete histories, and some exports still rely on loaded arrays. A large gym can hit memory and CPU limits even though the compact dashboard helps startup.

### Proposal

Migrate history-dependent consumers to bounded, server-side read models, one feature at a time:

1. Member directory: keyset page + server search/filter + total count.
2. Member profile: load one member, their memberships, payments, and visits in bounded pages.
3. Attendance: already has page RPCs; finish the transition so the page never needs full history.
4. Reports: server aggregates for date ranges and methods; exports stream pages.
5. Replace full hydration with per-feature queries.
6. Keep complete exports as explicit background/streamed jobs, not accidental full arrays.

```mermaid
flowchart LR
  A[Current: hydrate full workspace] --> B[Proposed: page per feature]
  B --> C[Members page query]
  B --> D[Profile query]
  B --> E[Attendance pages]
  B --> F[Report aggregates]
  B --> G[Streamed exports]
```

### Why this is hard

Every consumer of a total, balance, search result, or export must migrate together. Truncating arrays would silently change financial results. The plan must preserve:

- cancelled payment exclusion,
- cancelled membership exclusion,
- timezone boundaries,
- receipt ordering,
- export row order,
- audit visibility,
- revision-checked exports.

### Smallest safe first step

Add a bounded member-directory RPC and use it only for the Members page, behind a capability check, while keeping the existing full workspace path as a fallback. Add parity tests against the full data for search, filters, counts, and pagination.

### Acceptance criteria

- [ ] The Members page renders a bounded page, not all members.
- [ ] Search and filters are server-side and stable.
- [ ] Counts match the full-data implementation.
- [ ] No financial total changes.
- [ ] Large synthetic gym test stays within a defined payload and DOM budget.
- [ ] Fallback works on an older backend.

### Risks

- Silent total drift.
- Search semantics changing (case, phone normalization).
- Pagination duplicates or gaps.
- Inconsistent data across pages during edits.
- Extra RPCs increasing complexity.

## P1: Durable reminder queue and operator UI

### Problem

`PERFORMANCE.md` says the scheduled handler runs a bounded serial send loop and candidate regeneration is not a durable backlog for missed days. An operator cannot easily see and reconcile queued, unknown, or failed reminders.

### Proposal

1. Add a durable job table with per-tenant quotas and scheduled times.
2. Claim jobs atomically with bounded concurrency and fair tenant scheduling.
3. Add backoff, dead-letter state, and reconciliation for `unknown` outcomes.
4. Add an operator UI for pending, failed, unknown, and suppressed messages.
5. Keep manual send separate from automation.
6. Respect consent, quiet hours, daily caps, and template status.

### Smallest safe first step

Add an operator view over the existing `message_dispatches` and `message_logs` state, read-only. This improves visibility without changing dispatch semantics. Then add the durable queue behind a feature flag.

### Acceptance criteria

- [ ] No duplicate sends under concurrent workers.
- [ ] Unknown outcomes are visible and never blindly retried.
- [ ] Missed days can be reconciled.
- [ ] Per-tenant limits are enforced.
- [ ] Operator can see why a send was skipped.
- [ ] Manual send remains owner-only.

### Risks

- Duplicate messages damaging member trust.
- Meta rate limits and template rejection.
- Stale consent or phone numbers.
- A queue that grows without bound.
- Timezone bugs in quiet hours.

## P1: Observability, RUM, and load testing

### Problem

The repository has structured logs and performance tests, but no production RUM, SLOs, alerting, or realistic multi-tenant load test. `PERFORMANCE.md` is explicit that local measurements are not capacity proof.

### Proposal

1. Define SLOs for login, dashboard load, member search, payment save, and receipt load.
2. Capture p50/p95/p99 route and RPC latency.
3. Capture Web Vitals: LCP, INP, CLS.
4. Ingest client errors without member data, tokens, or photos.
5. Add alerts for auth failure spikes, RPC errors, DB lock waits, and unknown WhatsApp dispatches.
6. Build a disposable multi-tenant dataset with skewed sizes.
7. Ramp concurrency and test failures, bursts, and queue backlog.
8. Never load-test the real gym database by default.

### Acceptance criteria

- [ ] Dashboards exist for the defined SLOs.
- [ ] Alerts have an owner and a runbook.
- [ ] Telemetry excludes sensitive data.
- [ ] Load tests run only against disposable environments.
- [ ] Results are recorded with dataset size and concurrency.
- [ ] No claim of “millions of users” without evidence.

### Risks

- Telemetry leaking member details.
- Alert fatigue.
- Load tests creating real records.
- Metrics without actionable thresholds.

## P2: Narrower write locking with real concurrency tests

### Problem

`gym_action` serializes writes per gym with `select ... from gyms where id = g for update`. This is correct but limits throughput. `PERFORMANCE.md` warns that replacing it requires equivalent constraints, receipt allocation, and real parallel-transaction tests.

### Proposal

Do not remove the lock casually. If throughput becomes a measured problem:

1. Identify the exact invariants the lock protects: duplicate requests, overlapping memberships, payment/receipt allocation, balances.
2. Add database constraints or member/membership-scoped locks that preserve those invariants.
3. Test with multiple real connections, not only PGlite.
4. Measure lock waits and deadlocks.
5. Roll out behind a controlled migration and monitor.

### Acceptance criteria

- [ ] Every invariant has a test.
- [ ] Concurrent payment tests produce unique receipts and correct balances.
- [ ] Concurrent renewal tests reject overlaps.
- [ ] Idempotency still holds.
- [ ] Deadlock/retry behavior is documented.
- [ ] Throughput improvement is measured.

### Risks

- Double receipts.
- Overlapping memberships.
- Lost updates.
- Deadlocks under load.
- Subtle financial corruption that tests miss.

This is the highest-risk proposed change. It should not be attempted to “make the app faster” without production evidence.

## P2: Photo reconciliation and batch signing

### Problem

`PERFORMANCE.md` lists orphaned photo objects and legacy inline photos as remaining work. Photos are private and content-addressed. Orphans can accumulate, and signing many URLs one by one can be slow.

### Proposal

1. Add a reconciliation job with a grace period for newly uploaded but not-yet-referenced objects.
2. Batch-sign URLs for lists where photos are visible.
3. Migrate legacy inline photos to storage references.
4. Never log photo contents or signed URLs.
5. Keep the client cache bounded.

### Acceptance criteria

- [ ] Orphan detection is dry-run first.
- [ ] Grace period avoids deleting in-flight uploads.
- [ ] Batch signing reduces round trips.
- [ ] Legacy inline photos are migrated safely.
- [ ] Signed URLs are short-lived and tenant-scoped.
- [ ] Member photos remain private.

## P2: App decomposition and style consolidation

### Problem

`src/App.tsx` is large and global CSS files are extensive. This increases review risk and style conflicts. `PERFORMANCE.md` recommends incremental decomposition behind behavioral parity tests.

### Proposal

1. Extract one page or modal at a time.
2. Keep behavior identical.
3. Add or reuse browser tests before extraction.
4. Consolidate duplicate CSS classes only with visual regression checks.
5. Do not do a big-bang rewrite.

### Smallest safe first step

Extract a self-contained modal with a small prop surface, such as a confirmation dialog or settings panel. Move styles only if the mapping is obvious.

### Acceptance criteria

- [ ] No behavior change.
- [ ] Browser tests still pass.
- [ ] The diff is reviewable.
- [ ] No new global CSS side effects.
- [ ] The extraction reduces the size or responsibility of `App.tsx`.

## P2: WhatsApp receipt image

### Problem

Members often want a receipt image. The current app supports receipt text and manual `wa.me` messages. An image receipt was requested but deferred.

### Options

| Option                             | Pros                                          | Cons                                                                                   |
| ---------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------- |
| Web Share API with a generated PNG | No server media upload; user chooses WhatsApp | Browser support varies; user must share manually.                                      |
| WhatsApp Cloud API media upload    | Fully automated                               | Needs Meta media handling, template/approval constraints, server work, delivery state. |
| Link to a hosted receipt           | Simple text/link                              | Requires public or tokenized access and privacy review.                                |

### Proposal

Start with a client-side canvas/PNG receipt and Web Share API fallback to download. Do not put member data in a public URL. If automation is required later, design a Cloud API media flow with consent and audit.

### Acceptance criteria

- [ ] Receipt image matches the on-screen receipt.
- [ ] Cancelled payments are clearly marked.
- [ ] No public receipt URL exposes member data.
- [ ] Works on mobile browsers used by the gym.
- [ ] Fallback download works.
- [ ] No change to payment records.

## P3: Online payments

### Problem

Payments are recorded manually. There is no gateway integration.

### Proposal

This is a business decision before an engineering one. If pursued:

1. Choose a provider and settlement model.
2. Define reconciliation between gateway events and `payments`.
3. Keep manual records as the source of truth or make the gateway authoritative, but not both ambiguously.
4. Handle refunds, failed payments, duplicate webhooks, and partial payments.
5. Add audit and operator reconciliation.
6. Review PCI scope and never store card data.

### Acceptance criteria

- [ ] A gateway payment creates exactly one internal payment or a clearly linked record.
- [ ] Duplicate webhooks are idempotent.
- [ ] Refunds and failures are visible.
- [ ] Reconciliation reports match settlement.
- [ ] No card data touches the app.

This should not be started without provider selection, commercial terms, and a reconciliation design.

## P3: Multi-gym

### Problem

Most tables carry `gym_id`, but the product is effectively single-gym. Multi-gym needs onboarding, billing, role management, isolation testing, and support.

### Proposal

Only pursue with a product strategy. A safe sequence:

1. Define tenant onboarding and ownership.
2. Add a gym switcher and per-gym roles.
3. Audit every RPC for `my_gym()` assumptions.
4. Add cross-tenant isolation tests.
5. Add per-tenant limits and billing.
6. Load-test skewed tenants.

### Acceptance criteria

- [ ] A user cannot read or write another gym's data.
- [ ] Every RPC uses server-derived gym scope.
- [ ] Storage paths are tenant-isolated.
- [ ] Exports and audit are tenant-scoped.
- [ ] Billing and support ownership are defined.

## Phased roadmap

```mermaid
gantt
  title Proposed enhancement sequence
  dateFormat  YYYY-MM-DD
  axisFormat  %b %d
  section Foundation
  Go-live hardening        :a1, 2026-12-08, 14d
  Observability baseline   :a2, after a1, 21d
  section Scale
  Bounded member reads     :b1, after a2, 35d
  Report aggregates        :b2, after b1, 35d
  section Messaging
  Reminder visibility      :c1, after a1, 14d
  Durable reminder queue   :c2, after c1, 35d
  section Hardening
  Concurrency tests        :d1, after b2, 42d
  Photo reconciliation     :d2, after c2, 14d
  section Product
  Receipt image            :e1, after c2, 14d
  Online payments          :e2, after d1, 60d
```

Dates are illustrative. Effort estimates are rough and should be refined after a spike.

## Prioritization matrix

| Initiative             | Do now              | Do later                  | Do not do                   |
| ---------------------- | ------------------- | ------------------------- | --------------------------- |
| Go-live hardening      | Yes                 |                           |                             |
| Observability baseline | Yes                 |                           |                             |
| Bounded reads          | Start with one page | Finish feature by feature | Big-bang rewrite            |
| Durable reminders      | Visibility first    | Queue after               | Unbounded parallel sends    |
| Narrower locks         |                     | Only with measured need   | Remove lock for speed       |
| Photo reconciliation   |                     | Dry-run job               | Delete without grace period |
| Receipt image          |                     | After messaging baseline  | Public receipt URLs         |
| Online payments        |                     | After business decision   | Store card data             |
| Multi-gym              |                     | After strategy            | Assume schema = product     |

## What not to do

- Do not truncate histories to make a page load faster while totals still depend on them.
- Do not replace the gym lock with “optimistic” code without real concurrency tests.
- Do not parallelize all WhatsApp sends without per-tenant limits and backoff.
- Do not add a public receipt URL containing member data.
- Do not rename `void` fields across the database to match the UI label.
- Do not claim production capacity from local microbenchmarks.
- Do not add a payment gateway without a reconciliation design.
- Do not expose service-role credentials to “make a feature work” in the browser.

## Missing information needed from the user

To finalize priorities, the project owner should provide:

1. The final client domain and DNS ownership.
2. Whether WhatsApp automation is in scope for launch or later.
3. Whether online payments are required, and with which provider.
4. The expected gym size (members, payments per month, staff users).
5. Who owns the Supabase, Cloudflare, and Meta accounts after handover.
6. The support and maintenance model.
7. Whether multi-gym is a product goal or explicitly out of scope.
8. The acceptable budget for observability and load testing.

## Exercises

1. Pick one P1 initiative and write an ADR with a reversible first step.
2. Estimate the data size at which full-history hydration becomes unacceptable. State your assumptions.
3. Design a test matrix for the narrower-lock proposal. Include receipts, overlaps, and idempotency.
4. Write an operator UI spec for unknown WhatsApp dispatches.
5. Decide whether receipt images should use Web Share or Cloud API, and justify the choice.

## Next step

Use [13-GLOSSARY.md](13-GLOSSARY.md) for term definitions, then return to [INDEX.md](INDEX.md) to choose a learning path.
