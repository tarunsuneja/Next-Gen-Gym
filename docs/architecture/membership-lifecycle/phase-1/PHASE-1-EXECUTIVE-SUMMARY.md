# Phase 1 executive summary

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

## Decision requested

The Solution Architect is asked to accept or return this **qualified working-tree current-state baseline** and resolve the questions in [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md). This is not a request to approve implementation. Installed schema, frontend release identity and current test execution remain UNKNOWN ([B-01](EVIDENCE-REGISTER.md#b-01), [B-02](EVIDENCE-REGISTER.md#b-02), [A6-12](EVIDENCE-REGISTER.md#a6-12)).

## Architecture conclusion

The source is a React/Vite SPA with a modular client structure, a centralized workspace hook, and a database-centric Supabase RPC backend. PostgreSQL owns authoritative ordinary commands under tenant/role checks and per-gym transaction serialization. Cloudflare serves the frontend and optional messaging functions. This is not evidence of independent business microservices ([A1-01](EVIDENCE-REGISTER.md#a1-01), [A2-01](EVIDENCE-REGISTER.md#a2-01), [A2-03](EVIDENCE-REGISTER.md#a2-03), [A2-12](EVIDENCE-REGISTER.md#a2-12)).

## Most consequential current-state findings

| Finding | Actual source behavior | Source and object |
|---|---|---|
| [A1-05](EVIDENCE-REGISTER.md#a1-05) | Previous plan is matched by name; if previous end >= today start=end+1, otherwise start=today; editable start drives read-only calculated expiry. | `src/CheckoutForm.tsx:19–95` — PurchaseFields |
| [A1-08](EVIDENCE-REGISTER.md#a1-08) | Enrollment exposes received/Pay Later; existing-member purchase always supplies received-payment details; enrollment defaults received. | `src/MemberRegistration.tsx:23–62,294–338; src/App.tsx:1094–1114,1218–1232` — MemberRegistration; payment submission |
| [A1-10](EVIDENCE-REGISTER.md#a1-10) | Kinds/forms/labels exist, but source search found no ordinary opening kind freeze/resume action; current controls expose Edit/Cancel. | `src/App.tsx:214–216,1904–1937,2965–2966,3105–3114; src/Operations.tsx:283` — Membership controls and LifecycleForm |
| [A3-08](EVIDENCE-REGISTER.md#a3-08) | Requires bounded dates inside period and nonpast start; immediately adds inclusive scheduled days; blocks current freeze/future overlap; resume today removes unused scheduled credit. | `supabase/migrations/021_private_member_photos.sql:82–104; src/domain.ts:569–614` — freeze/resume branches |
| [A4-11](EVIDENCE-REGISTER.md#a4-11) | Copy says outstanding fees stay; stored records stay, but cancelled periods have zero operational outstanding and are excluded from dues guard. | `src/Operations.tsx:379–384; src/domain.ts:311–326; src/App.tsx:1887–1892; supabase/migrations/036_ignore_cancelled_renewal_dues.sql` — Cancel UI; outstanding; renewal guard |
| [A3-10](EVIDENCE-REGISTER.md#a3-10) | One visit per member/day; member FK but no membership FK; ordinary access requires a date-valid noncancelled nonfrozen period and nonarchived member; owner may override with reason. | `supabase/migrations/001_gymdesk.sql:9; 012_attendance_checkout.sql:2; 021_private_member_photos.sql:145–163` — attendance; attendance/checkout commands |
| [A8-07](EVIDENCE-REGISTER.md#a8-07) | UI blocks edit during scheduled/current freeze, but membershipEdit SQL clears freeze without the equivalent server freeze guard seen in membershipExpire. | `supabase/migrations/021_private_member_photos.sql:106–124; src/App.tsx:3067–3068,3330–3331` — membershipEdit versus membershipExpire |

## Implications for lifecycle discovery

- Membership entitlement, charge collectibility and actual money receipt are separate concepts. Expiry alone does not create a next-period debt; ordinary active access does not require paid-up balance ([A4-12](EVIDENCE-REGISTER.md#a4-12), [A3-06](EVIDENCE-REGISTER.md#a3-06), [A3-07](EVIDENCE-REGISTER.md#a3-07)).
- Freeze is a finite scheduled interval credited immediately to expiry. Open-ended Stop/Resume, an approved paid-up-only pause policy, a dedicated pause ledger, and Continue/Rejoin intent are **not verified current features** ([A3-02](EVIDENCE-REGISTER.md#a3-02), [A3-08](EVIDENCE-REGISTER.md#a3-08), [A1-05](EVIDENCE-REGISTER.md#a1-05)). Prior discussion of these ideas is not implementation evidence.
- Potential Pause/Resume impact crosses dates, overlap checks, status, attendance and owner overrides, compact/full reads, audit/revision/export behavior and tests ([A8-11](EVIDENCE-REGISTER.md#a8-11)).

## Assurance limits

No production data, queries, secrets, provider configuration, CI history or installed function definitions were inspected. No test pass, load capacity, security certification or production equivalence is asserted. Source hashes and Git status preserve the evidence basis; existing uncommitted changes were left intact.

## Submission

All fifteen requested documents are part of this package. The Principal consolidation and independent review are recorded in [PHASE-1-REVIEW.md](PHASE-1-REVIEW.md). **Stop after Phase 1. Solution Architect approval is pending.**

