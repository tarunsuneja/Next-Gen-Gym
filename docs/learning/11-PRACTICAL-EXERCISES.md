# Practical Exercises

Each exercise is a small, reviewable piece of work. Do them on a branch and keep the diff focused. The “practice change” exercises may add features that do not exist today; they are labeled so you never confuse an exercise with current product behavior.

Use this format for every exercise:

1. Read the relevant files.
2. Write down the acceptance criteria.
3. Make the smallest change.
4. Run the checks.
5. Write a short review note: files changed, commands run, result, remaining risk.

## Exercise 1: Orientation and request trace

**Level:** Beginner  
**Time:** 60-90 minutes  
**Type:** Read-only

### Business requirement

Explain how a payment reaches the database and updates the screen.

### Technical requirement

Produce a diagram and a written trace. Do not change code.

### Files to read

- `src/App.tsx`
- `src/app/useWorkspace.ts`
- `src/api.ts`
- `src/data/commands.ts`
- `src/data/commandResult.ts`
- `src/data/invalidation.ts`
- `src/features/payments/PaymentReceipt.tsx`
- latest `gym_action` definition in `supabase/migrations/`

### Approach

1. Find the payment submit handler.
2. Follow the `Action` object into `mutate`.
3. Follow `liveAction` into `gym_action`.
4. List the validation and write steps inside the function.
5. Follow the refresh path.
6. Mark any step you cannot verify.

### AI prompt

> Explain the payment write path in GymDesk. Read the listed files and the latest `gym_action` definition across migrations. Produce a sequence diagram, a file-by-file trace, and a list of uncertainties. Do not edit code.

### Acceptance checklist

- [ ] The trace starts at a real UI handler.
- [ ] It names `request_id` and explains idempotency.
- [ ] It names the refresh sections.
- [ ] It distinguishes commit failure from refresh failure.
- [ ] It cites real files and functions.

### Expected result

A one-page trace and diagram that another developer can follow without opening the entire app.

## Exercise 2: Add payment counts to the method breakdown

**Level:** Beginner  
**Time:** 45-60 minutes  
**Type:** Practice UI change

### Business requirement

The owner wants to see how many payments were made by each method, not only the amount.

### Technical requirement

In the existing “Payment methods” panel in `src/features/reports/Reports.tsx`, show the count of valid payments per method alongside the amount and percentage. Do not change totals or export output.

### Files

- `src/features/reports/Reports.tsx`
- Existing report styles if needed
- `src/shared/formatters.ts` for formatting

### Approach

1. Read how `methods` and the current amount are computed.
2. Confirm how cancelled payments are excluded.
3. Add a count using the same filtered collection.
4. Keep the layout stable on mobile.
5. Add a small test if a pure selector already exists; otherwise document the manual check.

### AI prompt

> Goal: add the count of valid payments to each row of the existing “Payment methods” panel. Scope: `src/features/reports/Reports.tsx` and existing CSS only. Do not change totals, filters, or exports. Use the same cancellation rule as the existing amount. Run `npm run typecheck` and the relevant tests. Report the diff and assumptions.

### Acceptance checklist

- [ ] Counts use the same scope as amounts.
- [ ] Cancelled payments are excluded.
- [ ] Amounts and percentages are unchanged.
- [ ] Desktop and 360px layouts work.
- [ ] Light and dark themes work.
- [ ] `npm run typecheck` passes.

### Expected result

The panel shows amount, count, and percentage for each method without changing any existing number.

## Exercise 3: Add a “Last visit” column

**Level:** Intermediate  
**Time:** 2-3 hours  
**Type:** Practice feature

### Business requirement

Reception wants to see each member's last visit date in the Members list.

### Technical requirement

Add a “Last visit” column derived from existing attendance data. Do not add a database column or RPC. Handle members with no visits. Keep the mobile card layout readable. Do not change attendance behavior.

### Files

- `src/App.tsx` (member table)
- `src/domain/workspaceIndex.ts` (reuse or add an index)
- `src/shared/formatters.ts` (date formatting)
- `src/mobile.css` (record layout)
- tests for the pure helper

### Approach

1. Read how `workspaceIndex` exposes latest membership and last visit.
2. Write a pure helper or index method for “last visit date for member”.
3. Add the column header and cell.
4. Add mobile `data-label`.
5. Add a domain test for no visits, one visit, and multiple visits.
6. Check the table width at desktop and 360px.

### AI prompt

> Goal: add a Last visit column to the Members table. Context: attendance is already in `Data.attendance`; `src/domain/workspaceIndex.ts` may already index latest visits. Scope: the member table, the workspace index, formatters, mobile CSS, and tests. Do not add a migration or RPC. Do not change existing columns. Run `npm run typecheck`, `npm test`, and a browser layout check.

### Acceptance checklist

- [ ] Uses existing data only.
- [ ] Handles no visits with a clear placeholder.
- [ ] Correct for multiple visits on different days.
- [ ] Column stays readable on mobile.
- [ ] Domain test added.
- [ ] No change to attendance writes.

### Expected result

A new column that shows a stable last-visit date and does not break the member table on phone widths.

## Exercise 4: Test cancelled records end to end

**Level:** Intermediate  
**Time:** 90-120 minutes  
**Type:** Testing exercise

### Business requirement

Cancelled payments must not count toward collected totals, and cancelled memberships must not create pending fees.

### Technical requirement

Add or strengthen tests at the domain and database layers. Do not change production behavior unless a test reveals a real bug.

### Files

- `tests/domain.test.ts`
- `tests/database.mjs`
- `src/domain.ts`
- `src/domain/workspaceIndex.ts`
- relevant migrations

### Approach

1. Find the existing balance and pending-fee helpers.
2. Write a failing test if the behavior is not covered.
3. Add a database test that creates a cancelled payment and asserts the total.
4. Add a database test that creates a cancelled membership and asserts no pending fee.
5. Confirm the tests fail for the right reason before fixing anything.

### AI prompt

> Add tests for two rules: a cancelled (`voided`) payment is excluded from collected totals, and a cancelled membership is excluded from pending fees. Read the existing test style. Do not change production code in the first step. Run the tests and report which assertion fails.

### Acceptance checklist

- [ ] Tests assert behavior, not implementation details.
- [ ] The cancelled case is actually cancelled in the fixture.
- [ ] A valid record in the same fixture still counts.
- [ ] Tests run in `npm test` or `npm run test:db`.
- [ ] No production change without evidence.

### Expected result

A regression test that would catch a future “cancelled records still count” bug.

## Exercise 5: Add a note-length validation

**Level:** Intermediate  
**Time:** 2-3 hours  
**Type:** Practice database/backend change

### Business requirement

Member notes should be limited to 1,000 characters so a pasted document cannot bloat the workspace.

### Technical requirement

Add a validation in the latest `gym_action` definition through a new migration. Add a database test for success and rejection. Do not edit an applied migration.

### Files

- `supabase/migrations/` (new file after `044`)
- `tests/database.mjs`
- `src/data/database.generated.ts` only if the schema changes (a check only may not change generated types)
- `src/MemberRegistration.tsx` or the member form for a friendly client message, if appropriate

### Approach

1. Find the `member` branch in the latest `gym_action`.
2. Add a length check with a clear error.
3. Create a new migration that replaces the function.
4. Add tests for 1,000 allowed and 1,001 rejected.
5. Decide whether the UI needs a `maxlength` and error message.
6. Run `npm run test:db` and `npm run typecheck`.

### AI prompt

> Add a 1,000-character limit for member notes in the `member` action. Do not edit existing migrations. Create a new migration that replaces the latest `gym_action` definition, preserving all existing logic. Add PGlite tests for exactly 1,000 and 1,001 characters. Explain the rollout risk. Do not touch the hosted database.

### Acceptance checklist

- [ ] New migration, not an edited old one.
- [ ] Error is clear and user-facing.
- [ ] Existing logic preserved.
- [ ] Both boundary tests exist.
- [ ] UI prevents accidental overrun if practical.
- [ ] `npm run test:db` passes.

### Expected result

A safe validation with tests and no unrelated schema changes.

## Exercise 6: Map and verify scoped refresh

**Level:** Intermediate  
**Time:** 90 minutes  
**Type:** Analysis + test

### Business requirement

A payment cancellation should refresh the payment data without reloading the entire workspace when scoped reads are available.

### Technical requirement

Trace `affectedSections` for `void`, `payment`, and `member`. Write down the expected sections. Add or run a test that proves an unrequested section cannot overwrite state.

### Files

- `src/data/invalidation.ts`
- `src/data/workspaceContract.ts`
- `src/api.ts`
- `src/data/commandResult.ts`
- relevant tests

### Approach

1. Read `affectedSections`.
2. List the sections for each action.
3. Read `mergeWorkspaceSections`.
4. Confirm how unrequested fields are rejected.
5. Test with a scoped response that includes an extra section.
6. Explain the fallback when scoped reads are unsupported.

### AI prompt

> Explain the scoped refresh path for `void`, `payment`, and `member`. List the sections each action should refresh. Read `mergeWorkspaceSections` and verify that unrequested fields cannot overwrite state. Do not change code. Cite exact functions.

### Acceptance checklist

- [ ] Sections are listed accurately.
- [ ] Merge behavior is understood.
- [ ] Fallback path is described.
- [ ] A test or manual experiment proves the guard.
- [ ] No claim that scoped reads exist for every backend.

### Expected result

A precise note that explains why a stale or over-broad refresh cannot silently corrupt state.

## Exercise 7: AI-assisted empty state

**Level:** Beginner to intermediate  
**Time:** 45-60 minutes  
**Type:** AI-assisted UI change

### Business requirement

An empty member search result should explain what happened and how to clear the search.

### Technical requirement

Improve the empty state in an existing list. Do not change data logic. Use an AI agent with a plan-first workflow and keep a prompt log.

### Files

- `src/App.tsx` or the relevant feature component
- existing CSS
- no database files

### Approach

1. Write a seven-part prompt.
2. Ask for investigation only, then a plan.
3. Approve the smallest plan.
4. Ask for the edit.
5. Run typecheck and a manual browser check.
6. Record what the agent got wrong or assumed.

### AI prompt

> Goal: improve the empty state when a member search has no results. Scope: the existing member list component and existing CSS only. Do not change filters, data loading, or the database. Show the active search term, a clear “No members found” message, and a clear-search action if one already exists. Keep it accessible and mobile-friendly. First investigate and propose a plan; do not edit yet.

### Acceptance checklist

- [ ] Agent investigated before editing.
- [ ] The change is limited to the empty state.
- [ ] The active search term is shown safely.
- [ ] Clear-search works if already supported.
- [ ] No invented data or API.
- [ ] Prompt log includes a rejected suggestion.

### Expected result

A better empty state and evidence that you can supervise an agent rather than accept its first output.

## Exercise 8: Multi-agent workshop for payment counts

**Level:** Intermediate  
**Time:** 3-4 hours  
**Type:** Multi-agent workshop

### Business requirement

Deliver the payment-count change from Exercise 2 through the ten-role workflow.

### Technical requirement

Produce all eight artifacts from [08-MULTI-AGENT-DEVELOPMENT.md](08-MULTI-AGENT-DEVELOPMENT.md), then implement and review.

### Files

Use the same files as Exercise 2. Keep working artifacts in a scratch folder such as `docs/work/payment-counts/` on a branch.

### Approach

1. PM brief.
2. BA requirements.
3. Architect plan and contract.
4. UX spec.
5. Frontend implementation.
6. Backend/database: explicitly out of scope.
7. QA tests/evidence.
8. Review findings.
9. DevOps: static deploy only.

### AI prompts

Use the role prompts in the multi-agent document. Require every agent to list assumptions and open questions.

### Acceptance checklist

- [ ] Each artifact exists and is short.
- [ ] The architect explicitly rejects unnecessary database work.
- [ ] The reviewer finds at least one issue or confirms a clean diff with evidence.
- [ ] QA maps tests to acceptance criteria.
- [ ] The final diff is small.

### Expected result

A complete review package that a human can approve in minutes.

## Exercise 9: Security test for reception cancellation

**Level:** Advanced  
**Time:** 2 hours  
**Type:** Security/DB test

### Business requirement

A reception user must not be able to cancel a payment. Only an owner can perform the `void` action.

### Technical requirement

Add a database test that signs in as a reception user, attempts `void`, and asserts the error. Do not weaken the rule.

### Files

- `tests/database.mjs`
- `supabase/migrations/001_gymdesk.sql` and later `gym_action` definitions
- `src/data/commands.ts`

### Approach

1. Create owner and reception fixtures.
2. Create a valid payment as owner.
3. Attempt `void` as reception.
4. Assert the owner-only error.
5. Assert the payment is still valid.
6. Run the full DB suite.

### AI prompt

> Add a PGlite test proving a reception user cannot cancel a payment. Read how the existing DB fixtures create staff and roles. Do not change authorization. Assert the failure and that the payment remains valid. Report the exact test output.

### Acceptance checklist

- [ ] Reception fixture has a valid session identity.
- [ ] The test reaches the role check.
- [ ] Payment remains `voided = false`.
- [ ] Owner path still works in another test.
- [ ] No test-only bypass added to production SQL.

### Expected result

A regression test that protects a financial permission boundary.

## Exercise 10: Performance investigation

**Level:** Advanced  
**Time:** 2-3 hours  
**Type:** Measurement

### Business requirement

Determine whether adding a derived “last visit” field makes the member list noticeably slower on a large gym.

### Technical requirement

Use a synthetic benchmark or the existing performance test style. Do not optimize without measurement. Do not change financial output.

### Files

- `tests/performance-bench.mjs`
- `src/domain/workspaceIndex.ts`
- `src/App.tsx`
- `PERFORMANCE.md`

### Approach

1. Read the existing benchmark structure.
2. Create synthetic members and attendance.
3. Measure the current helper and the proposed helper.
4. Assert output parity.
5. Report median timings and the limits of the measurement.
6. Do not claim a production speedup from a microbenchmark.

### AI prompt

> Read `tests/performance-bench.mjs` and `PERFORMANCE.md`. Add a synthetic benchmark for “last visit per member.” Assert the proposed index/helper returns the same result as a reference implementation. Report timings as local algorithm measurements, not production capacity. Do not change financial logic.

### Acceptance checklist

- [ ] Synthetic data is clearly disposable.
- [ ] Reference and optimized outputs match.
- [ ] Measurement method is stated.
- [ ] No production capacity claim.
- [ ] Benchmark runs with `npm run test:performance`.

### Expected result

Evidence that the change is algorithmically safe, with honest limits.

## Exercise 11: Preview deployment

**Level:** Advanced  
**Time:** 2-4 hours, depending on access  
**Type:** DevOps

### Business requirement

Deploy a preview build to Cloudflare Pages without touching production data.

### Technical requirement

Use a preview environment with a Supabase project or a read-only configuration. If you do not have credentials, produce the exact checklist and mark the blocker.

### Files

- `wrangler.toml`
- `.env.example`
- `DEPLOYMENT.md`
- `public/_headers`
- `public/_redirects`

### Approach

1. Build locally and run the production preview.
2. Verify env vars.
3. Deploy to a preview branch.
4. Check SPA routing, auth redirect, assets, and service worker.
5. Confirm no secret is in the bundle.
6. Record the preview URL and any blocker.

### AI prompt

> Produce a Cloudflare Pages preview deployment plan for this repository. Include exact build command, output directory, environment variables, SPA redirect check, security header check, and a secret-in-bundle check. Do not deploy or change production settings.

### Acceptance checklist

- [ ] Build output is `dist`.
- [ ] `VITE_` variables are present at build time.
- [ ] Server secrets are not in the client bundle.
- [ ] Deep link works.
- [ ] CSP allows Supabase.
- [ ] Preview does not write to production data.

### Expected result

A verified preview or a precise list of what is missing.

## Exercise 12: Service worker update check

**Level:** Intermediate  
**Time:** 60-90 minutes  
**Type:** PWA

### Business requirement

After a deployment, users should receive the new shell without being stuck on an old cached version.

### Technical requirement

Review `public/sw.js`, the cache version, and the registration logic. Simulate a shell change and verify the update path. Do not break offline shell behavior.

### Files

- `public/sw.js`
- `src/main.tsx`
- `index.html`
- `tests/service-worker.mjs`
- `public/_headers`

### Approach

1. Read the cache names and fetch strategy.
2. Identify what requires a cache version bump.
3. Run the service worker test.
4. Build, preview, load the app, change a shell asset, deploy the preview again, reload.
5. Confirm the old cache is cleaned up.

### AI prompt

> Review the service worker update strategy. Explain when the cache version must change, how old caches are removed, and how a user receives a new shell. Do not change code. Cite `public/sw.js` and `src/main.tsx`.

### Acceptance checklist

- [ ] Cache versioning is understood.
- [ ] `sw.js` is not aggressively cached.
- [ ] Hashed assets are immutable.
- [ ] Navigation is not stale.
- [ ] `npm run test:sw` passes.
- [ ] No offline-write claim is made.

### Expected result

A correct update-path explanation and a verified test run.

## Exercise 13: Capstone — a safe read-only feature

**Level:** Advanced  
**Time:** 1-2 days  
**Type:** End-to-end capstone

### Business requirement

Add a “Last visit” column to the Members list, with a clear empty state, mobile layout, and tests. The owner uses it to identify members who have not visited recently.

### Technical requirement

Use existing data only. No migration. No new RPC. No change to financial totals. Add a pure helper, a test, the UI column, mobile styling, and a review note.

### Files

- `src/App.tsx`
- `src/domain/workspaceIndex.ts`
- `src/shared/formatters.ts`
- `src/mobile.css`
- `tests/domain.test.ts`
- optionally `tests/workspace-simplification.mjs`

### Approach

1. Write the acceptance criteria.
2. Investigate the existing index and attendance data.
3. Implement the helper and tests.
4. Add the column and mobile label.
5. Run typecheck, domain tests, and a browser layout check.
6. Ask an AI reviewer to find edge cases.
7. Fix only real findings.
8. Write the final review note.

### Acceptance checklist

- [ ] Members with no visits are handled.
- [ ] Most recent visit is correct across multiple visits.
- [ ] Timezone is consistent with the app.
- [ ] Desktop and 360px layouts are readable.
- [ ] No new database dependency.
- [ ] No change to attendance or payments.
- [ ] Tests pass with exact output recorded.
- [ ] Review note lists residual risks.

### AI prompt

> Implement the Last visit column using existing attendance data. First produce a plan naming exact files. Then implement the smallest change. Add a pure helper test for zero, one, and many visits. Preserve all existing columns and financial behavior. Run `npm run typecheck`, `npm test`, and a browser layout check. Report exact results and any uncertainty.

### Expected result

A small, safe, tested feature that demonstrates the whole workflow: requirements, data derivation, UI, mobile, tests, AI review, and honest evidence.

## Exercise 14: Architecture decision record

**Level:** Advanced  
**Time:** 90 minutes  
**Type:** Documentation

### Business requirement

Choose one proposed enhancement from [12-PROJECT-ENHANCEMENT-PLAN.md](12-PROJECT-ENHANCEMENT-PLAN.md) and decide whether to pursue it.

### Technical requirement

Write an ADR with context, options, decision, consequences, migration impact, test plan, and rollout.

### Files

- `docs/learning/12-PROJECT-ENHANCEMENT-PLAN.md`
- `docs/learning/02-APPLICATION-ARCHITECTURE.md`
- `docs/learning/06-DATABASE-DESIGN.md`
- `PERFORMANCE.md`

### Approach

1. Pick a proposal, such as bounded member reads or a durable reminder queue.
2. State the current limit with evidence.
3. Compare at least two options.
4. Choose one and justify it.
5. List what would break if the team chose wrong.
6. Define the smallest safe first step.

### AI prompt

> Act as a Solution Architect. Write an ADR for one proposed enhancement. Compare options, state tradeoffs, identify migration and rollout risk, and define the smallest safe first step. Do not claim the feature exists today.

### Acceptance checklist

- [ ] The current limitation is evidenced.
- [ ] Options include “do nothing.”
- [ ] The decision is explicit.
- [ ] Consequences include operational cost.
- [ ] Rollout and rollback are covered.
- [ ] No invented current behavior.

### Expected result

A decision record that a human team could actually review and act on.

## Suggested order

| If you are...           | Do these     |
| ----------------------- | ------------ |
| New to the project      | 1, 2, 7, 4   |
| Comfortable with React  | 3, 6, 10, 12 |
| Comfortable with SQL    | 5, 9, 14     |
| Preparing to deploy     | 11, 12, 14   |
| Learning AI workflows   | 7, 8, 13     |
| Running a team workshop | 8, 13, 14    |

## Next step

Read [12-PROJECT-ENHANCEMENT-PLAN.md](12-PROJECT-ENHANCEMENT-PLAN.md) for realistic proposed improvements.
