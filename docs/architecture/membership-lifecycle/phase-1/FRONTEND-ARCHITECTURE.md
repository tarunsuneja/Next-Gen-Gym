# Frontend architecture

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

## Entry, navigation and shared state

React renders App inside StrictMode/ErrorBoundary. App holds page/member/modal/filter/tab state; navigation is not an observed URL router. useWorkspace owns Auth and server snapshots, cancels obsolete reads, guards session changes and serializes UI mutations. Domain/index helpers derive balances/status from immutable snapshots. CSS is imported in ordered layers with mobile styles last; visual compliance was not executed or certified ([A1-01](EVIDENCE-REGISTER.md#a1-01), [A1-02](EVIDENCE-REGISTER.md#a1-02), [A2-06](EVIDENCE-REGISTER.md#a2-06)).

## Membership surfaces and reachability

| Finding | Actual source behavior | Source and object |
|---|---|---|
| [A1-04](EVIDENCE-REGISTER.md#a1-04) | Non-dashboard navigation, modal, profile or global search hydrates full history before using the compact projection as a CRM workspace. | `src/data/readModel.ts:3–17; src/App.tsx:371–388` — requiresFullHistory; workspace index |
| [A1-05](EVIDENCE-REGISTER.md#a1-05) | Previous plan is matched by name; if previous end >= today start=end+1, otherwise start=today; editable start drives read-only calculated expiry. | `src/CheckoutForm.tsx:19–95` — PurchaseFields |
| [A1-08](EVIDENCE-REGISTER.md#a1-08) | Enrollment exposes received/Pay Later; existing-member purchase always supplies received-payment details; enrollment defaults received. | `src/MemberRegistration.tsx:23–62,294–338; src/App.tsx:1094–1114,1218–1232` — MemberRegistration; payment submission |
| [A1-10](EVIDENCE-REGISTER.md#a1-10) | Kinds/forms/labels exist, but source search found no ordinary opening kind freeze/resume action; current controls expose Edit/Cancel. | `src/App.tsx:214–216,1904–1937,2965–2966,3105–3114; src/Operations.tsx:283` — Membership controls and LifecycleForm |
| [A1-12](EVIDENCE-REGISTER.md#a1-12) | Guards instruct resuming from profile although no opening action was found. | `src/App.tsx:3067–3068,3143–3146,3330–3331` — Membership edit and expiry guards |
| [A1-14](EVIDENCE-REGISTER.md#a1-14) | Search uses membership status while profile uses Archived/Active/Inactive. | `src/Operations.tsx:39–132; src/App.tsx:1630–1714; src/domain.ts:554–564` — MemberFinder; profile; membershipStatus |

## Checkout trace

```text
member selection -> balance or purchase mode
  balance -> choose unpaid period -> full remaining payment -> existing membership receipt
  purchase -> explicit extension selection -> plan + editable start
           -> calculated expiry + pricing -> independent PaymentDetails
           -> App form-to-command mapping -> workspace mutation
```

No explicit Continue/Rejoin choice is present. A previously expired period defaults to processing day; a period ending today still suggests end+1. Current extension UI sends payment rather than defer flag ([A1-05](EVIDENCE-REGISTER.md#a1-05), [A1-08](EVIDENCE-REGISTER.md#a1-08), [A3-06](EVIDENCE-REGISTER.md#a3-06)).

## Profile and attendance trace

Profile tabs expose overview, memberships, payments and attendance. Member-level badge uses Active/Inactive/Archived; membership/search uses Current/Frozen/Upcoming/Expired/Cancelled. Normal membership controls found are Edit and Cancel, not Freeze/Resume opening actions. Attendance UI has Check-in/Inside/History, paged records, checkout and correction callbacks; backend eligibility and override boundaries are separately established in [A3-10](EVIDENCE-REGISTER.md#a3-10) and [A5-04](EVIDENCE-REGISTER.md#a5-04).

## Current dependencies relevant to Pause/Resume

LifecycleForm uses finite start/end dates and a domain preview. Existing modal contract/form presence does not establish a usable feature. Profile guards direct users to a Resume entry point not found in source. Full history hydration is required for modal/profile contexts; status changes depend on refresh and shared selectors. Runtime accessibility, responsiveness and actual button reachability remain unexecuted ([A1-04](EVIDENCE-REGISTER.md#a1-04), [A1-10](EVIDENCE-REGISTER.md#a1-10), [A1-12](EVIDENCE-REGISTER.md#a1-12), [A6-12](EVIDENCE-REGISTER.md#a6-12)).

