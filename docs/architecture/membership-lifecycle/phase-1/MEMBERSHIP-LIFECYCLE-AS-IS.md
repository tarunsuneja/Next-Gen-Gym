# Membership lifecycle as is

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

## State and action distinction

Membership status is derived from dates and cancellation/freeze fields, not one lifecycle enum. Member archive/departure is a separate state. Operational balance is another calculation. 'Latest' means greatest end among noncancelled periods; active means any qualifying current period ([A4-07](EVIDENCE-REGISTER.md#a4-07), [A4-12](EVIDENCE-REGISTER.md#a4-12)).

| Condition | Observed membership status/access implication |
|---|---|
| Cancelled flag | Cancelled; excluded from ordinary access and computed collectible balance |
| Today inside finite freeze range | Frozen; ordinary eligibility excluded, owner override path exists |
| Start > today | Upcoming |
| End < today | Expired |
| Otherwise date-valid | Current, subject to member archive and freeze |

Sources: [A3-10](EVIDENCE-REGISTER.md#a3-10), [A4-07](EVIDENCE-REGISTER.md#a4-07), [A4-11](EVIDENCE-REGISTER.md#a4-11). This table is not a new proposed state machine.

## Enrollment

Identity/joining date may be saved with optional enrollment. Start, payment and due dates are independently represented; joining synchronizes unedited child fields in new registration. Pay Later records a positive charge without a payment/receipt, requiring due date>=today ([A4-01](EVIDENCE-REGISTER.md#a4-01), [A1-08](EVIDENCE-REGISTER.md#a1-08), [A3-05](EVIDENCE-REGISTER.md#a3-05)).

## Existing-member purchase and payment

Outstanding noncancelled dues must be settled before another purchase. Seven-day guard rejects purchases when any noncancelled period ends beyond today+7. Explicit extension creates a new period. Checkout's chosen start is not tied to payment date. Purchase is an explicit action: expiry does not create future charges automatically ([A1-05](EVIDENCE-REGISTER.md#a1-05), [A3-04](EVIDENCE-REGISTER.md#a3-04), [A3-05](EVIDENCE-REGISTER.md#a3-05), [A4-12](EVIDENCE-REGISTER.md#a4-12)).

### Exact late-payment boundary example

Assume prior end 4 December 2026 and processing/payment 10 December 2026. Current form suggests start 10 December because prior end<today. One-month same-day expiry calculates 10 January 2027. Manual start 5 December instead calculates 5 January; payment can still be 10 December. On 4 December itself the old period is current and default next start is 5 December. Source permits editable start with overlap validation; no explicit Continue/Rejoin intent exists. This is a source-derived example, not a proposed business policy ([A1-05](EVIDENCE-REGISTER.md#a1-05), [A3-04](EVIDENCE-REGISTER.md#a3-04), [A4-07](EVIDENCE-REGISTER.md#a4-07), [A6-06](EVIDENCE-REGISTER.md#a6-06)).

## Finite freeze and resume

| Finding | Actual source behavior | Source and object |
|---|---|---|
| [A3-08](EVIDENCE-REGISTER.md#a3-08) | Requires bounded dates inside period and nonpast start; immediately adds inclusive scheduled days; blocks current freeze/future overlap; resume today removes unused scheduled credit. | `supabase/migrations/021_private_member_photos.sql:82–104; src/domain.ts:569–614` — freeze/resume branches |
| [A4-09](EVIDENCE-REGISTER.md#a4-09) | Explicit resume is today only, trims freeze to yesterday or clears it; after scheduled end, frozen predicate becomes false without a command. | `supabase/migrations/021_private_member_photos.sql:100–104; src/Operations.tsx:373–377` — resume; frozen predicate |
| [A1-10](EVIDENCE-REGISTER.md#a1-10) | Kinds/forms/labels exist, but source search found no ordinary opening kind freeze/resume action; current controls expose Edit/Cancel. | `src/App.tsx:214–216,1904–1937,2965–2966,3105–3114; src/Operations.tsx:283` — Membership controls and LifecycleForm |
| [A8-07](EVIDENCE-REGISTER.md#a8-07) | UI blocks edit during scheduled/current freeze, but membershipEdit SQL clears freeze without the equivalent server freeze guard seen in membershipExpire. | `supabase/migrations/021_private_member_photos.sql:106–124; src/App.tsx:3067–3068,3330–3331` — membershipEdit versus membershipExpire |

For example, a scheduled inclusive freeze 15–20 December credits 6 days immediately; explicit resume 18 December removes unused 18–20 December (3 days), retaining credit for 15–17 December. Natural passage beyond 20 December makes frozen=false without a scheduled job. Resume date is therefore the first access date. No unknown-return-date pause or multi-pause ledger was found ([A3-02](EVIDENCE-REGISTER.md#a3-02), [A3-08](EVIDENCE-REGISTER.md#a3-08), [A4-09](EVIDENCE-REGISTER.md#a4-09)).

## Termination and corrections

Cancel retains stored charge/receipt records but excludes the period from operational dues. Archive excludes member ordinary access while preserving calculated dues. Early expiry shortens a period with validation; paid-plan/amount edits are restricted. Current/scheduled freeze guards differ between UI and SQL edit paths. These distinctions must not be collapsed into 'Stop' ([A3-09](EVIDENCE-REGISTER.md#a3-09), [A4-11](EVIDENCE-REGISTER.md#a4-11), [A4-12](EVIDENCE-REGISTER.md#a4-12), [A8-07](EVIDENCE-REGISTER.md#a8-07)).

## Business-policy limits

The code is evidence of implementation, not evidence an authorized business owner approved anniversary inclusivity, grace periods, unpaid access, pause limits, cancellation-debt handling or backdating policy. Those remain questions; no new rules are prescribed here.

