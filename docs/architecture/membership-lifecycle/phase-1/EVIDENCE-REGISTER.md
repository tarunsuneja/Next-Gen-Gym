# Evidence register

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

## Classification and provenance

VERIFIED means repository/Git source verified; PARTIALLY VERIFIED means practical effect/completeness is not fully established; ASSUMPTION means an unproven interpretation; UNKNOWN means evidence is absent or excluded. Confidence is stated independently. There are no assumptions promoted to current-state facts. Runtime, workload and business-policy claims remain qualified.

## Discovery method

A1–A7 inspected implementations and returned source-backed findings. A8 independently checked contradictions/boundaries. Principal consolidated selected nonduplicate findings, read additional source, recorded exact Git state and captured SHA256 of 187 source/config/test/assets. Read-only Git/search/file reads only; document writes are the expressly requested exception. No network, database, migration, test or build used.

### B-01

- **Description:** Dirty repository baseline.
- **Source file and location:** `git rev-parse HEAD; git branch --show-current; git status --short`.
- **Function component or database object:** Git repository.
- **Actual behavior or evidence boundary:** HEAD is 0b392257ccb2f7fe26a7c92eb7511bf5cf011a50 on main; 28 tracked modifications and 42 untracked files existed at discovery start; migrations039–044 are untracked.
- **Business relevance:** Working-tree findings cannot be equated with HEAD or a deployed release.
- **Classification:** VERIFIED.
- **Confidence:** High.

### B-02

- **Description:** Deployment and operational assurance boundary.
- **Source file and location:** `Phase 1 execution scope`.
- **Function component or database object:** Discovery procedure.
- **Actual behavior or evidence boundary:** No runtime, DB, migration, build, test, credential or production access is part of this exercise.
- **Business relevance:** Installed behavior, passing tests and live policy effectiveness remain unverified.
- **Classification:** UNKNOWN.
- **Confidence:** High confidence in the stated evidence limitation.

### A1-01

- **Description:** Browser entrypoint.
- **Source file and location:** `src/main.tsx:14–33`.
- **Function component or database object:** Root render and service-worker registration.
- **Actual behavior or evidence boundary:** React StrictMode renders ErrorBoundary/App/InstallPrompt; production registers sw.js.
- **Business relevance:** Browser SPA and installable shell; no financial offline queue established.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A1-02

- **Description:** State driven navigation.
- **Source file and location:** `src/App.tsx:313–326,619–637; package.json:39–44`.
- **Function component or database object:** App.navigate.
- **Actual behavior or evidence boundary:** Page, member, tab, filter and modal navigation are component state; no router dependency or browser-route handling found.
- **Business relevance:** Deep-link behavior cannot be assumed.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A1-04

- **Description:** Compact to full hydration.
- **Source file and location:** `src/data/readModel.ts:3–17; src/App.tsx:371–388`.
- **Function component or database object:** requiresFullHistory; workspace index.
- **Actual behavior or evidence boundary:** Non-dashboard navigation, modal, profile or global search hydrates full history before using the compact projection as a CRM workspace.
- **Business relevance:** Lifecycle operations depend on complete records and shared calculations.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A1-05

- **Description:** Expired purchase default.
- **Source file and location:** `src/CheckoutForm.tsx:19–95`.
- **Function component or database object:** PurchaseFields.
- **Actual behavior or evidence boundary:** Previous plan is matched by name; if previous end >= today start=end+1, otherwise start=today; editable start drives read-only calculated expiry.
- **Business relevance:** Explains late-payment period shift without an explicit continuity decision.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A1-08

- **Description:** Enrollment and checkout asymmetry.
- **Source file and location:** `src/MemberRegistration.tsx:23–62,294–338; src/App.tsx:1094–1114,1218–1232`.
- **Function component or database object:** MemberRegistration; payment submission.
- **Actual behavior or evidence boundary:** Enrollment exposes received/Pay Later; existing-member purchase always supplies received-payment details; enrollment defaults received.
- **Business relevance:** Deferred-payment capability is not uniform across purchase surfaces.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A1-10

- **Description:** Freeze and resume source reachability.
- **Source file and location:** `src/App.tsx:214–216,1904–1937,2965–2966,3105–3114; src/Operations.tsx:283`.
- **Function component or database object:** Membership controls and LifecycleForm.
- **Actual behavior or evidence boundary:** Kinds/forms/labels exist, but source search found no ordinary opening kind freeze/resume action; current controls expose Edit/Cancel.
- **Business relevance:** Command support is not evidence staff can reach the feature through normal UI.
- **Classification:** VERIFIED.
- **Confidence:** High for static source; runtime reachability not exercised.

### A1-12

- **Description:** Resume instruction contradiction.
- **Source file and location:** `src/App.tsx:3067–3068,3143–3146,3330–3331`.
- **Function component or database object:** Membership edit and expiry guards.
- **Actual behavior or evidence boundary:** Guards instruct resuming from profile although no opening action was found.
- **Business relevance:** Existing instructions may not be actionable in the inspected tree.
- **Classification:** VERIFIED.
- **Confidence:** High for the source discrepancy.

### A1-14

- **Description:** Different status projections.
- **Source file and location:** `src/Operations.tsx:39–132; src/App.tsx:1630–1714; src/domain.ts:554–564`.
- **Function component or database object:** MemberFinder; profile; membershipStatus.
- **Actual behavior or evidence boundary:** Search uses membership status while profile uses Archived/Active/Inactive.
- **Business relevance:** Frozen membership may appear Inactive at member level; labels are not equivalent states.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A2-01

- **Description:** Direct RPC backend.
- **Source file and location:** `src/api.ts:41–87`.
- **Function component or database object:** liveLoad; liveRefresh; liveAction.
- **Actual behavior or evidence boundary:** Browser reads get_gym_dashboard/get_gym_data/get_gym_sections and writes gym_action.
- **Business relevance:** Core business backend is PostgreSQL RPC, not a separate general HTTP application server.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A2-02

- **Description:** Explicit command contract.
- **Source file and location:** `src/data/commands.ts:3–118`.
- **Function component or database object:** PaymentInput; PurchaseInput; CommandPayloads.
- **Actual behavior or evidence boundary:** Dates, charge, deferred-payment intent, payment and lifecycle operations have distinct typed fields.
- **Business relevance:** Compile-time contracts separate entitlement from money receipt; runtime checks still required.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A2-03

- **Description:** Transaction serialization and replay protection.
- **Source file and location:** `supabase/migrations/021_private_member_photos.sql:11–25,277–278; 019_compact_command_history.sql`.
- **Function component or database object:** gym_action; action_requests; audit_logs.
- **Actual behavior or evidence boundary:** Derives tenant/role; locks gym row before matching request actor/action/payload hash; exact replay returns; successful mutation appends request/audit.
- **Business relevance:** Correctness and per-gym contention share this command boundary.
- **Classification:** VERIFIED.
- **Confidence:** High for repository-defined behavior.

### A2-04

- **Description:** Nested enrollment atomicity.
- **Source file and location:** `supabase/migrations/021_private_member_photos.sql:49–51,66–80; 031_deferred_membership_payment.sql:6–24`.
- **Function component or database object:** gym_action member/membership/payment branches.
- **Actual behavior or evidence boundary:** Enrollment calls membership; membership may call payment with separate request ID, all within the enclosing SQL transaction.
- **Business relevance:** Database writes are atomic, unlike external file/message operations.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A2-05

- **Description:** Commit versus refresh failure.
- **Source file and location:** `src/data/commandResult.ts:1–25; src/app/useWorkspace.ts:164–204`.
- **Function component or database object:** commitAndRefresh; CommittedRefreshError; mutate.
- **Actual behavior or evidence boundary:** A committed write followed by failed reload is reported as saved, warning not to reenter payment; old snapshot can remain.
- **Business relevance:** Refresh failure must not be interpreted as payment rejection.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A2-06

- **Description:** Client concurrency and session coordination.
- **Source file and location:** `src/app/useWorkspace.ts:35–39,49–112,149–204`.
- **Function component or database object:** useWorkspace.
- **Actual behavior or evidence boundary:** Mutation lock, aborts and epoch/generation/identity checks reject overlapping mutations and obsolete reads; offline writes are rejected.
- **Business relevance:** Protects UI state; does not replace database transaction enforcement.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A2-07

- **Description:** Refresh dependency map.
- **Source file and location:** `src/data/invalidation.ts:3–60; src/api.ts:58–66`.
- **Function component or database object:** affectedSections; liveRefresh.
- **Actual behavior or evidence boundary:** Lifecycle commands refresh memberships/audit; payment/void refresh payments/audit; compact snapshot writes cause full reload.
- **Business relevance:** Membership changes influence derived status after refresh across views.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A2-09

- **Description:** Storage outside transaction.
- **Source file and location:** `src/data/photos.ts:30–79; src/api.ts:69–72`.
- **Function component or database object:** prepareMemberPhoto.
- **Actual behavior or evidence boundary:** Content-addressed photo upload occurs before gym_action; adapter has no compensating deletion if SQL fails.
- **Business relevance:** Database atomicity does not prevent unreferenced uploaded objects; actual prevalence unknown.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A2-12

- **Description:** Separate messaging integration.
- **Source file and location:** `functions/api/whatsapp/send.ts:32–94; dispatch.ts:14–65; src/api.ts:16–39; src/features/messaging/availability.ts:1–2`.
- **Function component or database object:** Cloudflare handlers; sendWhatsApp; availability flag.
- **Actual behavior or evidence boundary:** Optional authenticated server send/claim/transport path exists separately from manual wa.me; frontend automation flag is false.
- **Business relevance:** Source presence does not prove external configuration or delivery availability.
- **Classification:** VERIFIED.
- **Confidence:** High for source; hosted enablement unknown.

### A3-01

- **Description:** Tenant keyed relational model.
- **Source file and location:** `supabase/migrations/001_gymdesk.sql:3–20`.
- **Function component or database object:** gyms; staff_profiles; core tables.
- **Actual behavior or evidence boundary:** Business rows carry gym_id and individual FKs; tenant agreement is not enforced by composite tenant FKs.
- **Business relevance:** RPC predicates and access checks are part of relationship integrity.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A3-02

- **Description:** Membership representation.
- **Source file and location:** `supabase/migrations/001_gymdesk.sql:6–7; 004_daily_operations.sql:4–9; 011_birthdays_discounts_departures.sql:4–6`.
- **Function component or database object:** memberships.
- **Actual behavior or evidence boundary:** Stores plan_name text, period/charge, discounts/due/cancel fields and one freeze interval; no pause-history table or prior-period lineage field found in001–044.
- **Business relevance:** Plan identity and repeated pauses cannot be assumed to have dedicated relational history.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A3-04

- **Description:** New-period creation and expiry.
- **Source file and location:** `supabase/migrations/021_private_member_photos.sql:66–80; 043_calendar_month_expiry.sql:1–13`.
- **Function component or database object:** membership command.
- **Actual behavior or evidence boundary:** Inserts a new membership, rejects overlap and computes end from submitted start + current plan months;043 changes minus-one-day to same calendar day.
- **Business relevance:** Payment date does not determine the period; older SQL bodies show superseded date arithmetic.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A3-05

- **Description:** Deferred purchase and extension guards.
- **Source file and location:** `supabase/migrations/031_deferred_membership_payment.sql:7–26; 035_settle_dues_before_renewal.sql:9–16; 036_ignore_cancelled_renewal_dues.sql:7–13; 037_explicit_membership_extension.sql:9–15`.
- **Function component or database object:** gym_action patched guards.
- **Actual behavior or evidence boundary:** Positive fee can be explicitly deferred without receipt; due date >= today; other noncancelled dues block purchase; any noncancelled end > today+7 blocks extension.
- **Business relevance:** Debt collection, new-period eligibility and payment timing are independent conditions.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A3-06

- **Description:** Full outstanding collection.
- **Source file and location:** `supabase/migrations/021_private_member_photos.sql:131–140; 001_gymdesk.sql:8; 005_professional_workflows.sql:2–3; 038_optional_payment_reference.sql`.
- **Function component or database object:** payment command; payments uniqueness.
- **Actual behavior or evidence boundary:** Requires entire remaining nonvoid balance; increments per-gym receipt sequence; unique tenant receipt and partial unique request; reference optional after038.
- **Business relevance:** No ordinary arbitrary partial-payment path; repeat collection is guarded.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A3-07

- **Description:** Receipt dates and snapshots.
- **Source file and location:** `supabase/migrations/039_payment_received_date.sql:1–29; 001_gymdesk.sql:8; src/features/payments/PaymentReceipt.tsx`.
- **Function component or database object:** payments; receipt.
- **Actual behavior or evidence boundary:** paid_at is selected receipt date; recorded_at insertion time; historical dates use noon India time; gym/member display fields snapshotted, membership plan/period read from linked membership.
- **Business relevance:** Retrospective money receipt is supported; rendered historical period can follow later membership edits.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A3-08

- **Description:** Scheduled finite freeze.
- **Source file and location:** `supabase/migrations/021_private_member_photos.sql:82–104; src/domain.ts:569–614`.
- **Function component or database object:** freeze/resume branches.
- **Actual behavior or evidence boundary:** Requires bounded dates inside period and nonpast start; immediately adds inclusive scheduled days; blocks current freeze/future overlap; resume today removes unused scheduled credit.
- **Business relevance:** Not an open-ended pause; no paid-up check in this branch.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A3-09

- **Description:** Edit cancel and early expiry.
- **Source file and location:** `supabase/migrations/021_private_member_photos.sql:91–92,106–130`.
- **Function component or database object:** membershipEdit; cancel; membershipExpire.
- **Actual behavior or evidence boundary:** Edit restricts paid price/plan, checks overlap and clears freeze fields; cancel sets flags without deleting receipts; early expiry blocks current/scheduled freeze.
- **Business relevance:** Pause state interacts with administrative corrections and termination.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A3-10

- **Description:** Attendance relationship and eligibility.
- **Source file and location:** `supabase/migrations/001_gymdesk.sql:9; 012_attendance_checkout.sql:2; 021_private_member_photos.sql:145–163`.
- **Function component or database object:** attendance; attendance/checkout commands.
- **Actual behavior or evidence boundary:** One visit per member/day; member FK but no membership FK; ordinary access requires a date-valid noncancelled nonfrozen period and nonarchived member; owner may override with reason.
- **Business relevance:** Payment balance is not a normal eligibility condition; access denial has a privileged exception.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A3-11

- **Description:** Multiple read projections.
- **Source file and location:** `supabase/migrations/018_scoped_workspace_reads.sql:17–42; 024_history_keyset_reads.sql:2–42; 028_versioned_payment_exports.sql:21–49; 029_dashboard_read_model.sql:3–29; 030_attendance_history_pages.sql:2–27`.
- **Function component or database object:** Workspace/dashboard/history/export/attendance RPCs.
- **Actual behavior or evidence boundary:** Full workspace arrays coexist with compact dashboard paid aggregates, five recent receipts and bounded histories; keyset RPCs have limits.
- **Business relevance:** Dashboard preview cannot establish full ledger; lifecycle representation has several read consumers.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A3-13

- **Description:** Revision triggers.
- **Source file and location:** `supabase/migrations/028_versioned_payment_exports.sql:3–49`.
- **Function component or database object:** gym revision and export RPC.
- **Actual behavior or evidence boundary:** Relevant row writes advance gym revision; subsequent export pages require same revision.
- **Business relevance:** Lifecycle changes can invalidate an in-progress export without changing payment amounts.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A3-14

- **Description:** Member hard deletion.
- **Source file and location:** `supabase/migrations/044_delete_cancelled_member.sql:9–29; 021_private_member_photos.sql:55–65`.
- **Function component or database object:** memberDelete.
- **Actual behavior or evidence boundary:** Nonvoid payments block deletion; with retained payment history require cancelled memberships and reason; snapshots precede removal.
- **Business relevance:** Deletion, cancellation, voiding and archiving have different financial consequences.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A3-15

- **Description:** Composed SQL provenance.
- **Source file and location:** `supabase/migrations/021_private_member_photos.sql:11; 031–044 migration transformations`.
- **Function component or database object:** gym_action migration composition.
- **Actual behavior or evidence boundary:** Later migrations transform pg_get_functiondef through exact anchors; no expanded final installed function snapshot supplied.
- **Business relevance:** Interpreting021 alone misstates current source-derived behavior; installed equivalence unknown.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A4-01

- **Description:** Separate enrollment dates.
- **Source file and location:** `src/MemberRegistration.tsx:20–62,290–335; src/App.tsx:1087–1129; supabase/migrations/032_member_joining_date.sql:14–29`.
- **Function component or database object:** New member enrollment.
- **Actual behavior or evidence boundary:** Joining/start/payment/due dates are separate; joining synchronizes unedited child dates; joining cannot be future.
- **Business relevance:** Registration is not equivalent to access activation or receipt date.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A4-07

- **Description:** Calendar and expiry boundary.
- **Source file and location:** `src/domain.ts:276,295–339,549–566; src/shared/membershipCountdown.ts:2–19; supabase/migrations/043_calendar_month_expiry.sql`.
- **Function component or database object:** expiry; active; membershipStatus.
- **Actual behavior or evidence boundary:** Access includes start and end day; expired when end<today; month addition clamps month-end; migration does not rewrite historic periods.
- **Business relevance:** Same-day expiry remains usable and changes next-period examples.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A4-09

- **Description:** Natural versus explicit resume.
- **Source file and location:** `supabase/migrations/021_private_member_photos.sql:100–104; src/Operations.tsx:373–377`.
- **Function component or database object:** resume; frozen predicate.
- **Actual behavior or evidence boundary:** Explicit resume is today only, trims freeze to yesterday or clears it; after scheduled end, frozen predicate becomes false without a command.
- **Business relevance:** Scheduled calendar resumption is not an observed background job or unknown-return workflow.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A4-11

- **Description:** Cancellation wording and collectible balance.
- **Source file and location:** `src/Operations.tsx:379–384; src/domain.ts:311–326; src/App.tsx:1887–1892; supabase/migrations/036_ignore_cancelled_renewal_dues.sql`.
- **Function component or database object:** Cancel UI; outstanding; renewal guard.
- **Actual behavior or evidence boundary:** Copy says outstanding fees stay; stored records stay, but cancelled periods have zero operational outstanding and are excluded from dues guard.
- **Business relevance:** Historical charge retention must not be described as continued operational collectibility.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A4-12

- **Description:** Access debt archive and departure are distinct.
- **Source file and location:** `src/domain.ts:311–339; src/features/dashboard/selectors.ts:48–56; supabase/migrations/021_private_member_photos.sql:54,144–151`.
- **Function component or database object:** balance; active; archive; attendance.
- **Actual behavior or evidence boundary:** Expiry alone creates no new charge; active ignores debt; archive blocks ordinary access but balance retains dues; latest is greatest noncancelled end.
- **Business relevance:** Expired/paused/left/unpaid are not interchangeable customer states.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A5-01

- **Description:** Auth boundary.
- **Source file and location:** `src/data/client.ts:4–43; src/data/invitation.ts:2–10`.
- **Function component or database object:** Supabase client; invitation.
- **Actual behavior or evidence boundary:** PKCE, persisted/refreshing session; invite token passed to Auth and removed from URL; configured with public client variable names.
- **Business relevance:** Display labels do not grant authority; actual environment values were not read.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A5-03

- **Description:** RLS and RPC privileges.
- **Source file and location:** `supabase/migrations/001_gymdesk.sql:18–20,110–111`.
- **Function component or database object:** my_gym; my_role; table grants.
- **Actual behavior or evidence boundary:** Enabled staff resolves tenant/role; core tables RLS enabled and direct anon/authenticated privileges revoked; RPC execute granted to authenticated.
- **Business relevance:** Security-definer function predicates are the core ordinary operation boundary.
- **Classification:** VERIFIED.
- **Confidence:** High for declared SQL; installed grants unknown.

### A5-04

- **Description:** Sensitive lifecycle authorization.
- **Source file and location:** `supabase/migrations/021_private_member_photos.sql:11–22,145–163`.
- **Function component or database object:** gym_action.
- **Actual behavior or evidence boundary:** Freeze/resume/cancel/edit/void/administration/correction owner-gated; purchase/payment/normal check-in available to enabled staff subject to validation.
- **Business relevance:** UI hiding is not the only permission control; attendance override is privileged.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A5-06

- **Description:** Private photos.
- **Source file and location:** `supabase/migrations/021_private_member_photos.sql:2–8; src/data/photos.ts:5–27,44–76`.
- **Function component or database object:** Storage policies; signed URL cache.
- **Actual behavior or evidence boundary:** Private bucket and gym-prefix policies; signed URLs3,600 seconds and bounded cache; no ordinary delete policy declared here.
- **Business relevance:** Storage has a separate policy/signed-link boundary; actual installed policies unknown.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A5-07

- **Description:** Developer is an allowlisted capability.
- **Source file and location:** `supabase/migrations/033_developer_tools.sql:2–72; 034_developer_payment_delete.sql:8–49; src/App.tsx:365`.
- **Function component or database object:** is_developer; developer correction.
- **Actual behavior or evidence boundary:** Enabled developer allowlist plus staff gym; correction also needs owner, expected revision, reason and request identity.
- **Business relevance:** Email/display name and owner role alone do not confer developer correction access.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A5-09

- **Description:** Audit read differs from correction write.
- **Source file and location:** `supabase/migrations/025_lazy_audit_bootstrap.sql:4–22; 040_developer_only_audit.sql:3–12`.
- **Function component or database object:** get_history_page; audit projection.
- **Actual behavior or evidence boundary:** Bootstrap audit empty; audit history requires developer; developer correction additionally requires owner.
- **Business relevance:** Audit-reader and data-corrector authorizations are not identical.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A5-11

- **Description:** External privileged messaging boundary.
- **Source file and location:** `functions/api/whatsapp/lib.ts:3–12,24–96; send.ts:32–83; cron.ts:20–32; webhook.ts:5–53; supabase/migrations/020_message_dispatch_claims.sql:41–44`.
- **Function component or database object:** Handlers and dispatch RPC.
- **Actual behavior or evidence boundary:** Bearer Auth/owner/config/consent validation; cron-secret and webhook-HMAC guards; service-role-only dispatch operations.
- **Business relevance:** External handlers have distinct authority and failure boundaries; live secret/config state not inspected.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A5-12

- **Description:** Declared headers and error propagation.
- **Source file and location:** `public/_headers:1–35; functions/api/whatsapp/lib.ts:43–45; send.ts:88–90`.
- **Function component or database object:** Headers artifact; RPC error handling.
- **Actual behavior or evidence boundary:** Header file uses TOML-style declarations; handler error paths can propagate backend messages.
- **Business relevance:** Runtime header acceptance and exploitable detail exposure cannot be established by static evidence.
- **Classification:** PARTIALLY VERIFIED.
- **Confidence:** Medium.

### A6-01

- **Description:** Test and CI layers.
- **Source file and location:** `package.json:8–38; .github/workflows/ci.yml:10–89`.
- **Function component or database object:** Scripts and CI jobs.
- **Actual behavior or evidence boundary:** Domain/server/PGlite/synthetic browser/live-read/performance/bundle/service-worker checks declared.
- **Business relevance:** Presence is not pass evidence or release certification.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A6-02

- **Description:** Staged SQL test environment.
- **Source file and location:** `tests/database.mjs:5–17,1089–1095; tests/full-payment-policy.mjs:3–15`.
- **Function component or database object:** PGlite migration harness.
- **Actual behavior or evidence boundary:** Single PGlite with simplified Auth; migrations run in phases with later filename-order replay.
- **Business relevance:** Test phase matters when interpreting old/current expectations.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A6-03

- **Description:** Calendar assertions.
- **Source file and location:** `tests/domain.test.ts:151–176; src/domain.ts:295–309`.
- **Function component or database object:** Expiry/access tests.
- **Actual behavior or evidence boundary:** Assertions cover calendar-month clamping, leap dates, anniversary expiry and inclusive access; not executed here.
- **Business relevance:** Current test contract is not fixed 30-day access.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A6-05

- **Description:** Freeze test scope.
- **Source file and location:** `tests/domain.test.ts:112–149; tests/database.mjs:252–291,308–316,762–777,1092–1095`.
- **Function component or database object:** Finite freeze/resume tests.
- **Actual behavior or evidence boundary:** Eligibility, owner gate, expiry credit, attendance and same-day resume assertions exist before later SQL replay; no independent final-branch rerun established.
- **Business relevance:** Finite commands have asserted coverage; final composed runtime and new pause semantics remain unverified.
- **Classification:** PARTIALLY VERIFIED.
- **Confidence:** High for assertions; medium for coverage completeness.

### A6-06

- **Description:** Late extension default is a regression expectation.
- **Source file and location:** `tests/checkout-flow.mjs:620–655`.
- **Function component or database object:** Expired paid member scenario.
- **Actual behavior or evidence boundary:** Explicitly expects start=today and new period preserving previous period/receipt.
- **Business relevance:** Late-payment default is encoded behavior, not merely a label.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A6-07

- **Description:** Financial date and replay assertions.
- **Source file and location:** `tests/database.mjs:1234–1294; tests/checkout-flow.mjs:338–360`.
- **Function component or database object:** Payment/renewal tests.
- **Actual behavior or evidence boundary:** Assertions reject repeat renewals with dues, future payment dates and duplicate full collections; historical payment date and existing expiry preserved.
- **Business relevance:** Different payment and entitlement dates are already tested in source.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A6-08

- **Description:** Sequential versus concurrent testing.
- **Source file and location:** `tests/database.mjs:42–47,143–153,1055–1082,1598–1623`.
- **Function component or database object:** Sequential action harness.
- **Actual behavior or evidence boundary:** Replay and rollback assertions use awaited sequential calls in one engine; no independent concurrent-client race result supplied.
- **Business relevance:** Real PostgreSQL lock/concurrency assurance cannot be inferred.
- **Classification:** VERIFIED.
- **Confidence:** High for observed harness; runtime concurrency unknown.

### A6-09

- **Description:** Mock UI tests.
- **Source file and location:** `tests/checkout-flow.mjs:10–149; tests/live-harness.mjs:24–42`.
- **Function component or database object:** Intercepted Auth/RPC; live write guard.
- **Actual behavior or evidence boundary:** Synthetic records emulate writes; desktop/mobile scenarios; shared live harness blocks gym_action without disposable opt-in.
- **Business relevance:** Mock checkout is not SQL end-to-end verification; no scripts executed here.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A6-12

- **Description:** Coverage and run evidence absent.
- **Source file and location:** `package.json:8–38; .github/workflows/ci.yml:10–89; supplied materials`.
- **Function component or database object:** Quality baseline.
- **Actual behavior or evidence boundary:** No numerical coverage report/threshold or current dirty-tree execution result supplied; no normal freeze/resume browser reachability assertion found.
- **Business relevance:** No statement that tests pass, full standards met or coverage complete is justified.
- **Classification:** UNKNOWN.
- **Confidence:** High confidence in evidence gap.

### A7-03

- **Description:** Cloudflare release target is external to repository evidence.
- **Source file and location:** `wrangler.toml:1–3`.
- **Function component or database object:** Cloudflare config.
- **Actual behavior or evidence boundary:** Names ngf-gym and dist; operational conversation named gymdesk, but no account/deployment queried in Phase 1.
- **Business relevance:** Repository name does not prove actual production target or a misdeployment.
- **Classification:** VERIFIED.
- **Confidence:** High for file; runtime target UNKNOWN.

### A7-04

- **Description:** Declared CI gates.
- **Source file and location:** `.github/workflows/ci.yml:3–89; package.json:7–38`.
- **Function component or database object:** Core and local-stack jobs.
- **Actual behavior or evidence boundary:** Node 20 CI tests/builds; local Supabase job runs browser/read checks. No cloud deploy or migration job appears in inspected workflows.
- **Business relevance:** A workflow named live is not proof of production testing or release execution.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A7-06

- **Description:** Backup scope and execution gap.
- **Source file and location:** `.github/workflows/backup.yml:3–36`.
- **Function component or database object:** Scheduled pg_dump workflow.
- **Actual behavior or evidence boundary:** Daily 02:00 cron/manual; missing DB secret skips successfully; dumps DB to90-day artifact, not uploaded objects; no restore verification step.
- **Business relevance:** Workflow presence does not establish successful recoverable backups.
- **Classification:** VERIFIED.
- **Confidence:** High for definition; execution UNKNOWN.

### A7-07

- **Description:** Local Supabase configuration.
- **Source file and location:** `supabase/config.toml:5–18,32–65,95–119,156–177`.
- **Function component or database object:** Local service settings.
- **Actual behavior or evidence boundary:** Project Gym, API61321 DB61322 Studio61323 mail61324, PostgreSQL 17; max_rows1000; local Auth URLs5173.
- **Business relevance:** Cloud Auth/provider schema and JSON-array RPC bounds cannot be inferred from local config.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A7-10

- **Description:** Static shell caching.
- **Source file and location:** `src/main.tsx:20–23; public/sw.js:1–25,82–136; public/_redirects:1`.
- **Function component or database object:** Service worker and SPA rewrite.
- **Actual behavior or evidence boundary:** Same-origin GET shell/assets cached; other origins and /api excluded; asset/pending-write caps; network-first navigation fallback.
- **Business relevance:** Offline shell is not offline lifecycle/payment synchronization.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A7-11

- **Description:** Header syntax intent versus enforcement.
- **Source file and location:** `public/_headers:1–34`.
- **Function component or database object:** Static host header artifact.
- **Actual behavior or evidence boundary:** TOML-style [[headers]]/for/[headers.values] observed rather than conventional Pages URL/indented-header form.
- **Business relevance:** Actual host parser/response headers intentionally not inspected.
- **Classification:** PARTIALLY VERIFIED.
- **Confidence:** High syntax observation; enforcement UNKNOWN.

### A7-12

- **Description:** Documentation and toolchain discrepancy.
- **Source file and location:** `DEPLOYMENT.md:7,17–25,47–55,67–72; .github/workflows/ci.yml:16–17; vite.config.ts:6–29`.
- **Function component or database object:** Release documentation and build.
- **Actual behavior or evidence boundary:** Guide says Node 22+ while CI uses20; built frontend and ordered SQL migration deployment documented separately; hashed vendor chunks configured.
- **Business relevance:** Documentation is intended architecture, not runtime provenance; external pipeline unknown.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A8-07

- **Description:** Freeze edit guard asymmetry.
- **Source file and location:** `supabase/migrations/021_private_member_photos.sql:106–124; src/App.tsx:3067–3068,3330–3331`.
- **Function component or database object:** membershipEdit versus membershipExpire.
- **Actual behavior or evidence boundary:** UI blocks edit during scheduled/current freeze, but membershipEdit SQL clears freeze without the equivalent server freeze guard seen in membershipExpire.
- **Business relevance:** Authorized direct-command behavior differs from frontend guard; not a demonstrated exploit or incident.
- **Classification:** VERIFIED.
- **Confidence:** High source asymmetry; practical impact PARTIALLY VERIFIED.

### A8-09

- **Description:** Atomicity qualification.
- **Source file and location:** `src/data/commandResult.ts:1–25; src/api.ts:69–87; src/data/photos.ts:30–79; functions/api/whatsapp/dispatch.ts`.
- **Function component or database object:** Command and external effects.
- **Actual behavior or evidence boundary:** DB transaction is distinct from pre-command upload, post-commit refresh and external messaging.
- **Business relevance:** No end-to-end distributed atomicity claim is justified.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A8-11

- **Description:** Pause dependency surface.
- **Source file and location:** `src/data/invalidation.ts:18–27; src/domain/workspaceIndex.ts:25–50; src/domain.ts:549–614; supabase/migrations/021_private_member_photos.sql:82–163`.
- **Function component or database object:** Lifecycle/read/access dependency chain.
- **Actual behavior or evidence boundary:** Freeze mutates expiry/state consumed by read models, status, access, overlap, countdown and revision/audit history.
- **Business relevance:** Potential Pause/Resume impact spans layers; intended new policy remains unapproved.
- **Classification:** VERIFIED.
- **Confidence:** High.

### A8-12

- **Description:** Approval boundary.
- **Source file and location:** `Requested Phase 1 scope; review process`.
- **Function component or database object:** Solution Architect review.
- **Actual behavior or evidence boundary:** Static discovery supports a qualified source baseline only. No implementation authorization or external SA approval recorded.
- **Business relevance:** Phase 1 must stop at submission, not claim approval or proceed to changes.
- **Classification:** UNKNOWN.
- **Confidence:** High confidence approval is not recorded.

## Source snapshot manifest

Discovery-start SHA256 values, independent of Git tracked/untracked status. Relative paths are repository-root relative. These values identify the inspected bytes, not runtime artifacts. Secret/config-value files and backup contents were excluded.

| Repository path | SHA256 |
|---|---|
| `.github\workflows\backup.yml` | `44F06CE5F3F0B38E0C975C20FB79A1209ACF3A812423DDB84A5D4E5C3FAE7016` |
| `.github\workflows\ci.yml` | `59554A8A0E54C5931142DAAA34C36B95422F1D41BE7547C8CEBC2C5C8B66040A` |
| `.gitignore` | `10E8E27E0ED8DF806B4147B9FF7DDE75C0A8AB0F6823EFE3054FC92C1910873E` |
| `ARCHITECTURE.md` | `9FF50E9768FD67541B1A44CE81D3CB778EC09E78BD28346083152B28F6C1A8FE` |
| `DEPLOYMENT.md` | `7720B2FAAAE3AD238DC579DABC63216445683B3A5414336CB971C5B8D07695CD` |
| `functions\api\whatsapp\cron.ts` | `F8259851EAB48FB9F328B4CC45A848639B031395E695E80E4187148F9FAFA54B` |
| `functions\api\whatsapp\dispatch.ts` | `BB6D409B553283A59ED1436DCD39FB71E6A9864C5E54B21315446CB17C507DEA` |
| `functions\api\whatsapp\lib.ts` | `CDCDDDB5D4E0713B0A2E700C43DC81A3539F0F5D040B71B41BECDDA5EFA1C1CA` |
| `functions\api\whatsapp\send.ts` | `0194FDCE203EA3176219A879FEBD68C091B3C127917FA191FC7C29C0B3A95F2E` |
| `functions\api\whatsapp\transport.ts` | `A1038C64B34FF4A2A25566FAB189B8E6515626F26A335D8FBFF5ECB9D7BA5031` |
| `functions\api\whatsapp\webhook.ts` | `36E6979216E70C3DB5E9996DB51E0D08D4518A8B9AD9AAAB829956FFF603DF82` |
| `index.html` | `EC27A9C6B2E1E846A6432D28987B4CED2D66EF9169623B13F0F00886EB72C6D1` |
| `package-lock.json` | `3E440D8BC2AE773C4E7E20BA5BA3C9B2725372E58A0589F8AA61C059E64FB4A6` |
| `package.json` | `0EA48C23B48EDD6D405D24BB8ACAEC85F8CF8BC39D0258EF870FE843B9089E7A` |
| `PERFORMANCE.md` | `1487616F8CFA15F27070C3B7B3F19C260DC6A6D87E7161C1ABC80F88C91EF209` |
| `PLAN.md` | `4C5CA0CE442E8900DAF73AC4655B407611B3D15E6FD1581DAF574F5422032246` |
| `public\_headers` | `2BA509311AB91CF10DF742D08EAAF8B8BE2EF4FB1DD961E98D12491FD2CB00AE` |
| `public\_redirects` | `6036983E5FC00F0169C9E939B1816ED771EEE00E27F2FCC517B819041460B9EF` |
| `public\favicon.svg` | `E52A3D362BA97203EA04E7335DF37CC8046D4FBDD744E21007F3904CCBAAF865` |
| `public\icons\apple-touch-icon.png` | `2AD4D7BD1430E744EE76DFD21D0E9D3517FCCD191DCE222B624A31FF3025D0DF` |
| `public\icons\favicon-32.png` | `C148DD6A2910BE78A2292D9426335F678929EAAB07781BE597F95F31B09A5AFD` |
| `public\icons\favicon-48.png` | `890086129DD7A658D8D1A87B8238F82C7438E2A5BE979B16ADC4891C28D4096B` |
| `public\icons\icon-192.png` | `3B96A7E96D37BF1B5234647561334DCA3DABBE6C79E9583182352A9CE8368239` |
| `public\icons\icon-512.png` | `610DA79C3A0F3EA9EFB18869BC0BB21B0BBECBBD4DEC9B1807ED4D4DC224A27E` |
| `public\icons\icon-maskable-512.png` | `C277E4DA8DB63F7E629056A80E9EF45C9964C3395FD7DF562CE5D1158CEF6D88` |
| `public\icons\README.txt` | `63BE8AFCE9958FA9801EA15BCA837E970D44BFECFE8A3BC8111D62499661D627` |
| `public\manifest.webmanifest` | `C91DC2306AA0D8569A21CB01F7DF4660E116BBF1FE582EAA7D65D23126E1A711` |
| `public\ngf-logo.jpg` | `5510A3860F3CB116A44C5FE67C00A8582330E2F8579CFE734F866EE3E00D09DD` |
| `public\sw.js` | `5975C62EE0B0ED860E08D3148378029E7351B8383A52D1B86367996A6F81DBE8` |
| `README.md` | `2EABA2FAA4DD2F7EFBCD05D0A2F56882A3194C1EDBAF4FE7D27380561E8C4688` |
| `scripts\check-bundle.mjs` | `77CABA400D169919F31C3FE5C078B54CD764DED049C17D9D4422C5DC90666E5B` |
| `scripts\generate-icons.mjs` | `BFD50781279EF91C93C6A3D077BE2B0F81FBE4A7D09A9F845A54D2581C984649` |
| `scripts\mobile-tunnel.mjs` | `CDC710ABFDA736F736FCC1B8AC0B9D1160911C701FF309340041D997E026D7B2` |
| `scripts\provision-local-developer.mjs` | `22DB53327B4204FA67DC74BB7D67E2B3DC9939A701127DB0EF0089AAF25A7755` |
| `src\Admin.tsx` | `B19C03ABBBE9461E08C4AAB24C18BC2DE9284E7F42D98B90771EA1FE9FA6D6FF` |
| `src\analytics.tsx` | `12129A7DE619C205F1258C4716ED2D82BEFE8F6CE8C2625C989486831FFCEBA8` |
| `src\api.ts` | `53859A188293E4D3ADD87490255AE754E940383E4AD48464AB83B5C330F74777` |
| `src\App.tsx` | `B99C78EA7C3E8E9B0AEA7B99840354B359A9A9A9AB8455C976EF39ADDF30B079` |
| `src\app\operationalLists.ts` | `EF13CBC44BD833695B14CAC38CDCB82BB246E5DAA1E984B600EA472794E8980F` |
| `src\app\useWorkspace.ts` | `99E7984E5A8C1D5942FD1B21B4034E8DCC7C9A5EBBEF88133DA9E14615C41B4F` |
| `src\auth.css` | `98906CDEDC6007E7C44A3A7141E7C76A1BC74D511C8D7CF76E3594C2F225301E` |
| `src\Brand.tsx` | `E0387F5ECEE85C56B39C691666F5F365D8973B67E5E919FE80FD29FC4E518F3D` |
| `src\branding.ts` | `13817FCAD6BF2E15F1A16697C206F6ADDF0984A0896F483F345E99A01744D5D9` |
| `src\CheckoutForm.tsx` | `DDD8CF1C7A21B9C79A5EE19F179AC56B5ECFC1F6C2EF0429887EC554D406FA8A` |
| `src\CollectionChart.tsx` | `6E191BAC6F7CCA5D9442404BE264455E0CC4397E6CEDB5C085976ADD92F34117` |
| `src\dashboard.css` | `61DEE3C88D10EF1B78B546BA664EF78919AEA60392D1EFCD9C504546578EED17` |
| `src\DashboardShortcuts.tsx` | `CB8F1F8187A439F8BE26AB1FE7FD23D7C655CD5250FA333D4E623DCF0020E29D` |
| `src\data\client.ts` | `6E5735852DDEE8E40AD1BA9956258CFD1EE3210CE00FF73691261F29A229E7CA` |
| `src\data\commandResult.ts` | `36FBFAFBC2AC6AEEB916B2122F19B843D0A2A30994DEE73D4EEC797E80CCD5F9` |
| `src\data\commands.ts` | `C7FC78B4364715A4598AB56AF9AF2BEE8CC42379D48B7290F3814ECBE90B5133` |
| `src\data\database.generated.ts` | `4112CF582F92B3D03CE033199EA41674E3B9882B7A3A3B59C33A47C43E7FF035` |
| `src\data\exportContract.ts` | `66FE5122F3B7DABD2A10EF50E702897F66EE34F61467202ED0E1F1AB03C3C2BB` |
| `src\data\history.ts` | `387E77891C5AE7D8BB50C4B11845E26158BE7DAD131CC82934AE88F994D4A4FE` |
| `src\data\invalidation.ts` | `935DFE946765BFCCD15E7873CD4757853B8A4BD736B6A36C0BC0274CCB3DCDD0` |
| `src\data\invitation.ts` | `5E50087D2DECA257D9DDCE8BF80C2F25C91EFC47160D7BADEBF7CE5B415E020D` |
| `src\data\paymentExport.ts` | `1E7E776BDFE9735085BA8FE78B5755C1207256BC2B5B347D9A12A3A59A7193EB` |
| `src\data\photos.ts` | `68FE39F00D497372538CB51E774E2CC7619E7F2DDAB2B4111F40AF75BFC597E2` |
| `src\data\readModel.ts` | `2DB4BA6924E071F335F80FCE74173837BB6DF1C6F8FC90770A704D63A4481D78` |
| `src\data\workspaceContract.ts` | `F5F226917317524AD8FC1CBAF066675ED2992047201162F27F4934101AA22276` |
| `src\domain.ts` | `7F6891AE408E6192015835CF63F3DCAF37713CDA3D595D78AC543058A98276FC` |
| `src\domain\workspaceIndex.ts` | `C77EAB4B1296F8146BB58BF062087ECA59E0832A18143A21CD03EB8A8C668F87` |
| `src\ErrorBoundary.tsx` | `514B34B3B6576832A24A05823905286B9792E532C672F3E0E222C03050DA8801` |
| `src\errors.ts` | `0F7C7CDC4166F42F665EA30434403EA2BAFD50A16EE22571B30C84D4D28CB141` |
| `src\features\attendance\AttendanceRecords.tsx` | `3DA29EE52898071BE1A0978DD1AE3010A929D8B9A5CAC45826205784BC6CBC5A` |
| `src\features\attendance\VisitCheckout.tsx` | `39A3B7DAA66DB8F2908B67744E8ECAFEB6F8EB79D2EAEC8A95E0E3C570EF85B9` |
| `src\features\auth\AuthScreen.tsx` | `1525F434B6C45A4B90B5F8ADC3B8E5BDEFBB63ACE471B284049370436A1F55F7` |
| `src\features\dashboard\attention.ts` | `DFD46628FC268B5A14F7CE5C33EA9C412A960C44C867A44468840062E57EA226` |
| `src\features\dashboard\ExpiredMembersPreview.tsx` | `D000DC9879D6623C5B10365E4803522634A6CF676C0915331BFE71305DC7733A` |
| `src\features\dashboard\pendingFees.ts` | `6D251B62D2E6FD56F9299FC61C38866952022D52DA2E95933609A317951166DF` |
| `src\features\dashboard\PendingPaymentsPreview.tsx` | `FB3D61FFE46210A686FA4143F86BB00FE68BB3C05F0AC0AFCD2897C4E081ED54` |
| `src\features\dashboard\selectors.ts` | `60E3D06E3C7128E3FA790C2F949A5E289590CB8E927DE6EEA237C34CB252E1B2` |
| `src\features\developer\DeveloperTools.tsx` | `CBB9B4385C4697BD51570478FE92F625B2B2B6B8D34AC872AA15ED957C5D41D3` |
| `src\features\messaging\availability.ts` | `A0A3BC9D1E9D32283258DCEDAA12891A6A059EF51814DC1EDED897EADCCAB0D3` |
| `src\features\payments\PaymentReceipt.tsx` | `33F201A8C2E74ABF4458C6FE931C789DBB6BF4BF1D16E7D8BC080D3ADA535A3D` |
| `src\features\payments\PendingPayments.tsx` | `8FB6F6996BA9863E7C0B8CDCF8B4C2538CC5F72F79DFDD6487C79111E24B66C6` |
| `src\features\reports\Reports.tsx` | `1C4BFDC8F0234F6BA1CF378AB703C389CCB3733FE22EF2EFB38B3B177600089E` |
| `src\Forms.tsx` | `1B5975457738179FECF50D87E49D02EC0AC26259A32A7E6B4934CD4B3F9A0AE6` |
| `src\InstallPrompt.tsx` | `AC5EBA82A589BAF3A303F910E55A4B491215D615F5F21345E6D5E61E81321DEE` |
| `src\main.tsx` | `03F5C18748F90FE4BA094FDE09CA311B6F4FC8E712E8F8A61B9ED833825ED66E` |
| `src\MemberAvatar.tsx` | `1A5255D8CA81D8F9B1B42D66F2476E59BD059B426F599EDC4D9B14661F916A94` |
| `src\MemberHighlights.tsx` | `1264081197E5F788114FDCD99CD5A17A94658EE332F9CAA9F010DD63FD37BF74` |
| `src\MemberPhoto.tsx` | `5DF3D3EF3FF552006567BE476F2011F01D959623738A7C3614EC22174819F1E8` |
| `src\MemberRegistration.tsx` | `FCD6282236FF8BE35707DD8E36D3C69E70F1E715AC9AF2E9F66EA3F16810D538` |
| `src\MembershipDates.tsx` | `649224BAAF5566A6A286CFEC5CA94AA266F24B10C5C0B42320CEA14F7BD9FC8C` |
| `src\MembershipPricing.tsx` | `37A1A670207ADBBFBA919A3C0F752F9FD73F035B34EF90A32C0EB2A251162919` |
| `src\Messaging.tsx` | `1FD1DA9F0909B99932C64FDE3E6E81A4EED563CF986296FC2D5838B8D3368479` |
| `src\mobile.css` | `74ECA51E61234CEC094411ECE828BC4C38ABA51451F05636E85F57D61A498453` |
| `src\ModalView.tsx` | `0BD043838C939575A1998677BA6FC7EE23B482417B417894F370D51D73634E72` |
| `src\Operations.tsx` | `728F5EADC3576AB9CAF9D5858AFCDF87E5DB16B2B7793695DB8768D13849108D` |
| `src\PaymentDetails.tsx` | `B01671F39545CE4D120D1B0EE6CAE9E352CB0DD953BF5A6A9902AA04ECB59DF3` |
| `src\PaymentQrSettings.tsx` | `021EA0154F7035E8A62D7E25A5B49CDF727C4AA9C083212DC1E16145564B09E7` |
| `src\PlanDistribution.tsx` | `453DEB86238CC218D86328B6573A96A7FBCDE56D5ADCBBD16581D081DDB05CE9` |
| `src\refinements.css` | `E5E44708500D444D9EF2C238463330C702AAB500FAE74FF41FA9F920D0709102` |
| `src\shared\accountName.ts` | `2F1894870A3C40B92F72D4D1293B91AB81F4A706A292BCEDD313E07468A70139` |
| `src\shared\BoundedCache.ts` | `41D876BCA78368305D076CD3CBEBC20650F9384BA93C305A3130500F7B773690` |
| `src\shared\csv.ts` | `8A2453DF719AE916B64633A6E2EB5E9CC75CEE55EF1840A0EB2C736B510294C5` |
| `src\shared\formatters.ts` | `549A3B090E9CBDB7165D7B8B1F1C6A102CA63BE07174F79BC2929401856A8075` |
| `src\shared\memberAge.ts` | `7C3E55E0F6E97C71AF4486BFABBAF923E339F95C53192797490AAD3CD7039FB8` |
| `src\shared\membershipCountdown.ts` | `D675507D6B934BB54D353081313F46AC72EC9970A7EA8E9F04B4F738A81F8DBA` |
| `src\shared\Paginated.tsx` | `D195EC7B3BC763788F44C21493F9DE87E5847D5BDAAF29335EFB965F73EEEBDB` |
| `src\shared\phone.ts` | `F71D0B981CB76A4E43A5F992B29F115C80F65302AC023056D666BC5C9F58AD09` |
| `src\shared\ServerHistory.tsx` | `5F747755634F1836A80581E3A5C26223562D685403D3D643CB5A2170CCB36CAC` |
| `src\shared\usePhoto.ts` | `6F70CC8B77D0642C6DB6836329E423581B22EE0B97B87D387CBCDD9400BD4F66` |
| `src\shared\useStableEvent.ts` | `FF870D2A159FA2EF2F3209A0E1E0C55325901520014171816E0941D805717B70` |
| `src\shared\whatsappTemplates.ts` | `704E493A0E8CEB1BE1D681B24AA585CAE343FD852E13309CF99AC6E3C5B90ED5` |
| `src\sidebar.css` | `9844007FA53CD1E1DCBC325A54FE62DB528C929DD11C28F3425FACC7696775B1` |
| `src\styles.css` | `1EFF73D5D6C16576BC4CE7BF0A1CF0816AB8467EE467DCA42E60505A97FE6F93` |
| `src\theme.css` | `57EF5F2BA3D618FAB8862C85188F4C0CA7F4398B9FF77D490A13E2B826A390F0` |
| `src\typography.css` | `9DF302EEA6AAB68E1D660E0FB7480FB03949240DA64F7584ADB30586D58255B1` |
| `src\vite-env.d.ts` | `65996936FBB042915F7B74A200FCDDE7E410F32A669B1AB9597CFAA4B0FADDB5` |
| `src\WhatsAppActions.tsx` | `47022E3E4328184242E6B67A1A6B544D1B06D1CB591942070C68E5F8156E40FA` |
| `src\WhatsAppMessageSettings.tsx` | `61E8A06B184722519047FBD15D0F69E9DDEFB88D5CF380E1F8C66D3A05C1B307` |
| `supabase/config.toml` | `DB6DB6194EBCAE0242FCBDAB6A32273840899106649063B6DABE74244F4130DF` |
| `supabase/migrations\001_gymdesk.sql` | `F016D5FCD75B7472DB33C872B9F4BF15E8C21375AA5E7AC4DA89321341F45266` |
| `supabase/migrations\002_member_profile_fields.sql` | `6505EF31A60E9257D5FD36B5A4C61C8ED9228DBD3AA3602B6D2A49F512631EB2` |
| `supabase/migrations\003_edit_membership_plans.sql` | `5DEB3E9BD8B7B2DFF8E3BA843E1AFB1C29778100BC0D7CAF74AEF5AD2DBB8BF9` |
| `supabase/migrations\004_daily_operations.sql` | `9A4E9B93022BE8CB5C8CBBC2CBD9927339F66B152087CE2D388FB83B81721F11` |
| `supabase/migrations\005_professional_workflows.sql` | `B0321FE6725F7601B9B8F60B12F2D437664811C83BEA8E9FD44057F354D65D0E` |
| `supabase/migrations\006_whatsapp_reminders.sql` | `6CF37E57C44CA539F151CF8EEF2E84F5115F4CE6175981509D1974887637CC98` |
| `supabase/migrations\007_staff_audit_admin.sql` | `13C7FE51BE93DBAB525B88A6A8C103E9A5DFAC5858D634D8688B93C0CEB74B83` |
| `supabase/migrations\008_lifecycle_integrity.sql` | `EE6AA8DFB0368E3FD3F90538CCD207EEB9A91A44EFBFA0B488BDD4DA88B2F21D` |
| `supabase/migrations\009_membership_edit.sql` | `A998386C4D75CA281BE2F3B1EA6D890AFE5B51A7DA33821F10316CD7D9A79D4E` |
| `supabase/migrations\010_member_photos.sql` | `CEFD187C41C97C1E5D1877FEFB8F7FFA910D810F616998FDA1FFEF4449D92844` |
| `supabase/migrations\011_birthdays_discounts_departures.sql` | `AB77E942C08771F96F5598B6B3E3993D4F333DE383F7441B1545650B7D2B1895` |
| `supabase/migrations\012_attendance_checkout.sql` | `1009D54C01EDCE03F3E5F7AB8E82508A06ADAB9E09556EA13A0C07ECC6855FD3` |
| `supabase/migrations\013_hardening.sql` | `8C5C47CD39B6B461E124382E74F4266DE89F44B6C1A431DAB6A6524FBD6775F2` |
| `supabase/migrations\014_reminder_regressions.sql` | `379D9D85882A6D435E32CB2639919B8635FDE8C999F8C9C8D88B05D21F414467` |
| `supabase/migrations\015_admin_labels.sql` | `775B6F31528E13EB078562AE0FFBE4AFE5B867C9D04156CA6E1788263F5052D7` |
| `supabase/migrations\016_member_enrollment.sql` | `CFCFFE7BDAF69D8AA5FCF7A69DA35E4FFDB3B0BAF2373F846F01C58D8014C3AF` |
| `supabase/migrations\017_full_payment_checkout.sql` | `FA171019FFE7920D5BA5C28E3C01147D92301C73DEECD552E7AD04E749E7310E` |
| `supabase/migrations\018_scoped_workspace_reads.sql` | `9B36718009AC2D8F61152CC65C9FFC4E4133683654DD9553F8B5FC2D33F477C5` |
| `supabase/migrations\019_compact_command_history.sql` | `EC52D3D152B1A04DC0822FBD92AC981DAF252A1F037C41C4080B84E5372F5A30` |
| `supabase/migrations\020_message_dispatch_claims.sql` | `7FF2C521FDDE0CB2BF71A057816DA798A5E92DC15E0B1771256AC4D02413467A` |
| `supabase/migrations\021_private_member_photos.sql` | `5AC24E1AB5BF13F50C3C18BD9F465986A93A2108A60CCED43DDE523FFB95BE50` |
| `supabase/migrations\022_dispatch_reconciliation.sql` | `5684EC16ADEED95224A8A627D48291DE6A45E311895AB18D93221D3D8CA723B2` |
| `supabase/migrations\023_tenant_history_indexes.sql` | `10823C15DC096F0AC457DD9D3144CBDE6C306DE0E5CE77AE2B28C7D4168DD5C8` |
| `supabase/migrations\024_history_keyset_reads.sql` | `7932316FE064A5A1D9C8ACD8B93A489EE79A9D3861D061CE4C1EA485971E2BA6` |
| `supabase/migrations\025_lazy_audit_bootstrap.sql` | `7B540BCABA0CBC08CA015FB76FD9C026941ACB3DD5F8BF9E07311D9E908ADB14` |
| `supabase/migrations\026_history_index_cleanup.sql` | `F3683571811ADA0A6028796528D1C372DA18F3E0080F3835139A0224CBD19FC3` |
| `supabase/migrations\027_bounded_reminder_dispatch.sql` | `326E3A4ED567560491146E34619C186964253BA707AE26EA2D7C42BBF579B751` |
| `supabase/migrations\028_versioned_payment_exports.sql` | `A7D3419470B0F2FA1C72101FF89A1F538B531109D140A32E9DE89D1E26FB35A3` |
| `supabase/migrations\029_dashboard_read_model.sql` | `0A0C93E95FF5300EE263EC253580297236864CF646C732205B989A1C52F4EC1B` |
| `supabase/migrations\030_attendance_history_pages.sql` | `2D6C846E7C03CE94A0AB3DA8BBBBB0DF9A342B8D0B90D2B977FEFE16E894175A` |
| `supabase/migrations\031_deferred_membership_payment.sql` | `7F95E30B552A5FF0CF6A1C5F65F161CC45D9439D6B5161E5A696D18AF993057C` |
| `supabase/migrations\032_member_joining_date.sql` | `A5906ABEB75476DEFA5684003A33CA2D55792E25B00F1E46846266D6A67E8474` |
| `supabase/migrations\033_developer_tools.sql` | `618A1851386E3B72FD6AC968BE9F870438153E52A28206EDD14535B4D0929098` |
| `supabase/migrations\034_developer_payment_delete.sql` | `949F49345DD584B481EDB332BC4D11479C110E6ACEC78C2BE5ADA89C55C35412` |
| `supabase/migrations\035_settle_dues_before_renewal.sql` | `0C5FACB06A64021A5846A186319500840B7E8F18F7F6CAFA530D27B11E795D55` |
| `supabase/migrations\036_ignore_cancelled_renewal_dues.sql` | `81FBC666B00E8C4BB6066C1B9ECB904272D28F394DD61E7039941A32DE2C6D8D` |
| `supabase/migrations\037_explicit_membership_extension.sql` | `FFC8EC95D4256E6FA3858C0C7541B5746AAD848103FD9B0EC732EC11B56ABDD2` |
| `supabase/migrations\038_optional_payment_reference.sql` | `7E3CBCB7CB2334582FCFD2798556F131EEC9F1FF87CA2D34AF76A7FA1389C49B` |
| `supabase/migrations\039_payment_received_date.sql` | `135B1889D263B7C82EB36D1396772DE8698AD4B2D7B464EDDED3A2A23F007445` |
| `supabase/migrations\040_developer_only_audit.sql` | `89D7065A99BCDD7C1CAE110B98DFFB55C49BE373A36D5E1FF52D0EEF99A3599A` |
| `supabase/migrations\041_gym_payment_qr.sql` | `E1C5C333473793671A3E5F859887966C5ED8790218BB8E7E9656B99518D65B47` |
| `supabase/migrations\042_whatsapp_message_content.sql` | `2581E3F745BE5C9D7D2D247BE25A7976F221CE2F1F5DD643134E687A543DE1BE` |
| `supabase/migrations\043_calendar_month_expiry.sql` | `889E4B39EE26A56E12D3A3D0BBFB24977042922CC66C692F28775F4E54F5144F` |
| `supabase/migrations\044_delete_cancelled_member.sql` | `B862FEF0BE1BBBF45156E4E0154114CF802BBEAF3A5C1F5FCA61163AE7B28583` |
| `tests\account-name.test.ts` | `4ED3104CE36717FC3B38546A47AB05338A8AD8FCE81B7D2D8D99B58B7536523F` |
| `tests\app-audit.mjs` | `9AF1345F5A5227C08EA561C3E3677BC22214D941DBAF0AEDB8BF6BE28D992390` |
| `tests\checkout-flow.mjs` | `5AD4306A7C73AC327482F5D0B2BABDBE9FE864C621D96762C518EDAC00EB7538` |
| `tests\COMPLETE_TEST_CASES.md` | `6FD1D2D6B22FA7BA11B490190EFD9AA42A8EF6E45271A708E6C8F3D8669E1135` |
| `tests\dashboard-layout.mjs` | `B8D0904FEED843FE8500E025330663EE97A31D9987222A7DCBB79AF7980440D3` |
| `tests\dashboard-live-read.mjs` | `5775887EC2CBAA1E22D0C1EAD2230C129F53A2688FAF932CA497E23CF0DA99B0` |
| `tests\database.mjs` | `BA45A062004524BF7FF6D34A81B212742E45D7ECEA8D5CEFE42F6B3220EE5B9E` |
| `tests\developer-tools.mjs` | `B2F5DFB772855CF3132AA98EDD7B1DCE6C8480D4E83A2F4CA187DB950C1CC801` |
| `tests\domain.test.ts` | `03DBB3C95D35DEE49FF0B95D041DCA8EC5A396403D511BA95603EEF1EFA9537D` |
| `tests\fixtures.ts` | `01A121536C2013B43186485FEDE4FB5DB49F560FA0E6EDAE494B8E1A5960942B` |
| `tests\full-payment-policy.mjs` | `3A28F9DB9E0AA7595389BAF7109FE085E3DD132BC3D5299759B77347CEFAD597` |
| `tests\history-live-read.mjs` | `C656547D3472C6E1356AA9CE93A59332C419DC8C44C4C3E1C478D9E06BAE374B` |
| `tests\history-pagination.mjs` | `E94ADBD74D12CECBA58A32E1B5FAFB26A1A609986B05ED0DD5E8776FAB9E1870` |
| `tests\live-e2e.mjs` | `35341C5B34A7C978493612C032310BA73595F210A7E73BEEADFC6C87D9F12F57` |
| `tests\live-harness.mjs` | `AAE17EEE2D964AAB965EBE2D166B9245C3CB914D41E6E91BA4719B5AC6EAEFD2` |
| `tests\member-age.test.ts` | `E835144FC5DDD036794BD421EC9E73344F8E095CA7331CD07E9902890031361E` |
| `tests\member-registration.mjs` | `94EF54E3151D43B495F3E915ED693A83D6EDB2E67D7EC55BA88FCFCFC491E73D` |
| `tests\perf-ui.mjs` | `9630FBA5D60DFBEAD09D8FA1738D03E25F3AB1EB1A52631BC75CE18BADB9DB60` |
| `tests\performance-bench.mjs` | `93E697AF02613C69F58F978A244D44E78E984F1699F0D0CC3F30A4B2BCAC3814` |
| `tests\seed-big.mjs` | `B1776A9DC3298A56542A27BA134220DCEE77CACBD64ED59F2C0F45A7AC3FC972` |
| `tests\server.test.ts` | `1C870239B504A27E14CD5D1DA7B63F73346B965D09D94BAEA65B38ACEEAEA015` |
| `tests\service-worker.mjs` | `C4E5211C6964BFC306F82527A9D2457FA7543AFBAA189A575BE3D6608274939D` |
| `tests\storage-contract.mjs` | `CD2174F145E84642141B2392F4B5EEE040BB379E7E7E33F1E522D3F18CEAD386` |
| `tests\validate-all.mjs` | `10188A37565597EB915AA0A1817259C1D257D6857874FC8D09FE314F5ACFEE5E` |
| `tests\validate-ui.mjs` | `1DF2586664699509FF87CA87055790B520F673431B834388ED8A66AA1ED0C3E7` |
| `tests\workspace-simplification.mjs` | `070517FC1F7796B954F35C3F9BBD941839AD896126B9D83D7478A044B5DEABF0` |
| `tsconfig.functions.json` | `6FAFFA6608242B05E0388492BED9925C2EC06F638E87C6B993B56D6164D6E979` |
| `tsconfig.json` | `C7A8217ED6F9E82FE77A2BAEFB806C03062DB2DEC1722742DAFB76AC3631B47E` |
| `vite.config.ts` | `E67618BE2B7BD6E9ECED573DE5050D3E36E38EF1E5CFA752FDB0452988964ED2` |
| `wrangler.toml` | `9F7ACC762AFC588E87E7705C3433B022AAC922B59FE4F25078D3D27B5C2EE5CC` |

Final comparison is recorded in PHASE-1-REVIEW.md. Generated Phase 1 documents are not part of the application source manifest.

