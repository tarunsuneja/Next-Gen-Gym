# Testing and Debugging

GymDesk has financial and lifecycle logic that cannot be verified by “it looks right.” Testing is part of the feature, not a cleanup step. This document explains the test layers, the commands, how to debug a failure, and how to add trustworthy tests.

## Test pyramid in this repository

```mermaid
flowchart TB
  E2E[Browser and live-stack tests<br/>Playwright, local Supabase]
  DB[Database and migration tests<br/>PGlite]
  Server[Server/Function tests<br/>node:test + tsx]
  Domain[Pure domain tests<br/>node:test + tsx]
  Static[Typecheck, build, bundle, service worker]

  Domain --> Server --> DB --> E2E
  Static --> E2E
```

The base is fast and deterministic. The top is realistic and slower.

| Layer          | Tool                        | What it proves                                              | What it does not prove                       |
| -------------- | --------------------------- | ----------------------------------------------------------- | -------------------------------------------- |
| Typecheck      | TypeScript                  | Contracts compile across app and Functions                  | Runtime behavior.                            |
| Domain tests   | `node:test` + `tsx`         | Pure rules: dates, balances, statuses, grouping, formatting | Database or UI behavior.                     |
| Server tests   | `node:test` + `tsx`         | Function helpers, rendering, request validation             | Real Meta/WhatsApp delivery.                 |
| Database tests | PGlite                      | Migrations apply; SQL rules and financial results           | Production concurrency, planner, extensions. |
| Browser tests  | Playwright                  | Layout, interactions, responsive behavior, real DOM         | All data shapes or production load.          |
| Live tests     | Playwright + local Supabase | Auth, RLS, real RPCs, real pages                            | Hosted production state.                     |
| Performance    | Node benchmarks             | Algorithm parity and operation counts                       | User-perceived p95 or capacity.              |
| Bundle         | Build script                | Compressed size budgets                                     | Runtime performance.                         |
| Service worker | Node test                   | Cache and offline-shell behavior                            | Full browser install/update paths.           |

## Commands

| Command                         | Runs                                        | Use it when                         |
| ------------------------------- | ------------------------------------------- | ----------------------------------- |
| `npm run typecheck`             | App + Functions TypeScript                  | Every change.                       |
| `npm test`                      | `tests/domain.test.ts`                      | Domain, date, money, balance logic. |
| `npm run check:server`          | Function typecheck + `tests/server.test.ts` | WhatsApp helpers and request rules. |
| `npm run test:db`               | `tests/database.mjs` on PGlite              | Migrations, RPCs, financial SQL.    |
| `npm run test:performance`      | Algorithm benchmark                         | Aggregation/indexing changes.       |
| `npm run build`                 | Typecheck + production bundle               | Before deploy.                      |
| `npm run check:bundle`          | Compressed bundle budgets                   | Adding dependencies or large UI.    |
| `npm run test:sw`               | Service worker tests                        | PWA/caching changes.                |
| `npm run test:checkout`         | Browser checkout flow                       | Payment/membership UI changes.      |
| `npm run test:developer`        | Developer tools browser flow                | Developer features.                 |
| `npm run test:history`          | Synthetic history pagination                | History/keyset changes.             |
| `npm run test:dashboard-layout` | Dashboard layout                            | Dashboard UI.                       |
| `npm run test:workspace-layout` | Workspace responsiveness                    | Layout/navigation.                  |
| `npm run test:live`             | Live app audit                              | End-to-end read-only checks.        |
| `npm run test:history:live`     | Live history pages                          | Live pagination.                    |
| `npm run test:dashboard:live`   | Live dashboard parity                       | Compact projection correctness.     |
| `npm run test:ui`               | UI validation                               | Broad browser checks.               |
| `npm run test:all`              | Build + core + server + DB + live           | Pre-release gate, if configured.    |

Always check `package.json` for the current list. Scripts evolve.

## What the CI runs

`.github/workflows/ci.yml` has two jobs:

### `core`

- `npm ci`
- `npm run typecheck`
- `npm test`
- `npm run check:server`
- `npm run test:db`
- `npm run test:performance`
- `npm run build`
- `npm run check:bundle`
- `npm run test:sw`

### `live`

- installs Playwright Chromium,
- starts local Supabase,
- writes local API URL and publishable key to `.env.local`,
- starts Vite,
- runs checkout, developer, history, dashboard layout, and workspace layout browser tests,
- runs live Supabase read tests,
- uploads artifacts on failure.

The live job is slower and depends on the core job. This ordering is intentional: fail fast on deterministic checks before spending time on a full stack.

## Domain tests

`tests/domain.test.ts` is the main domain suite. It covers rules such as:

- date ranges and India-local day boundaries,
- payment and balance calculations,
- cancelled payments excluded from totals,
- cancelled memberships excluded from pending fees,
- latest membership lookup,
- reminder eligibility,
- dashboard chart parity,
- formatters and currency behavior,
- cache behavior where relevant.

When adding a business rule, add a pure function to `src/domain.ts` or `src/domain/workspaceIndex.ts` and test it there. Keep the rule out of React components.

Example test shape:

```ts
import assert from "node:assert/strict";
import test from "node:test";

test("cancelled memberships do not create pending fees", () => {
  // Arrange members, plans, memberships, payments
  // Act: compute pending fees
  // Assert: the cancelled membership is excluded
});
```

The exact helpers and imports should come from the current file. Read the surrounding tests before adding a new one.

## Database tests

`tests/database.mjs` uses PGlite. It typically:

1. Creates a disposable Postgres-compatible database.
2. Applies migrations in order.
3. Creates auth-like users and gym/staff fixtures.
4. Calls RPCs or `gym_action`.
5. Asserts rows and errors.

Why this matters: a migration can compile and still break a financial rule. PGlite tests catch missing columns, bad constraints, wrong function bodies, and regressions in `gym_action`.

Good database tests cover:

- successful command,
- authorization rejection,
- validation rejection,
- idempotent retry,
- financial totals,
- cancelled records excluded,
- overlapping membership rejection,
- keyset page boundaries,
- export revision mismatch.

Limitations:

- PGlite is not a full server. It does not prove real concurrent lock waits.
- Planner behavior can differ from a large hosted database.
- Extension behavior may differ.
- Passing tests do not authorize you to run migrations on production without a rollout plan.

## Server/Function tests

`tests/server.test.ts` checks the Cloudflare Function helpers without calling Meta. Typical coverage:

- template rendering,
- request validation,
- environment requirements,
- signature/HMAC behavior where testable,
- dispatch state decisions,
- error mapping.

External calls are not made in unit tests. Do not “test” WhatsApp by sending a real message from CI.

## Browser tests

Playwright tests live in `tests/*.mjs`. They cover:

- login and workspace load,
- checkout and payment flows,
- responsive layout at desktop and mobile widths,
- dark/light themes,
- history pagination,
- developer tools,
- dashboard layout,
- workspace simplification.

A good browser test:

- starts from a known state,
- uses real UI actions where possible,
- asserts visible outcomes, not implementation details,
- does not create financial records on a shared hosted database,
- cleans up or uses a disposable local stack,
- captures a screenshot/trace on failure.

Live tests are read-only where noted. Do not point destructive tests at the real gym database.

## Performance tests

`tests/performance-bench.mjs` checks algorithm behavior and output parity, not wall-clock guarantees. `PERFORMANCE.md` documents the measured operations and the limits of the claims.

Use performance tests when changing:

- dashboard aggregation,
- membership/last-visit indexing,
- formatter construction,
- chart bucketing,
- large list rendering,
- exports.

A performance change is not valid if it changes financial output. Parity assertions are as important as speed.

## Service worker tests

`tests/service-worker.mjs` verifies cache behavior, shell assets, and update logic. Run it after changing:

- `public/sw.js`,
- `public/manifest.webmanifest`,
- asset naming,
- `public/_headers`,
- service worker registration.

## Debugging method

### 1. Reproduce with the smallest command

Start at the lowest layer that can show the bug:

- domain function → domain test,
- SQL/RPC → PGlite test,
- Function → server test,
- UI → browser test or dev server.

Do not start by clicking around production.

### 2. Read the actual error

Use the exact error text. For Supabase errors, note the code and message. `src/errors.ts` maps common cases, but the original error is still useful in development.

### 3. Check the data contract

If a page is blank or a field is missing:

- Does the RPC return the field?
- Does `parseWorkspace` accept it?
- Does `mergeWorkspaceSections` receive the section?
- Is the page rendering from a compact projection that lacks the field?

### 4. Check authorization

If the app says “No active gym access”:

- Is the user in `staff_profiles`?
- Is `enabled = true`?
- Does `my_gym()` return the expected gym?
- Is the user signed into the intended Supabase project?

### 5. Check the refresh path

If a write succeeds but the UI is stale:

- Did `gym_action` commit?
- Did `affectedSections` include the right section?
- Did `get_gym_sections` return it?
- Did `mergeWorkspaceSections` accept it?
- Did a `CommittedRefreshError` occur?

### 6. Check for supersession

If data disappears or reverts:

- Did an old request complete late?
- Did the session change?
- Did a mutation abort a newer read?
- Are `epoch`/`generation` guards working?

### 7. Check the browser environment

- Hard refresh after a service worker change.
- Check the console and network tab.
- Verify the correct `.env.local`.
- Verify the correct Supabase project.
- Check that the service worker is not serving a stale shell.

## Common failure table

| Symptom                      | Likely cause                                     | First check                           |
| ---------------------------- | ------------------------------------------------ | ------------------------------------- |
| “Supabase is not configured” | Missing env vars or client null                  | `.env.local`, `src/data/client.ts`    |
| “No active gym access”       | No enabled `staff_profiles` row                  | Supabase table, auth user             |
| Blank dashboard after login  | RPC error or contract validation failure         | Network response, `parseWorkspace`    |
| Payment saved twice          | Missing/incorrect request ID                     | `src/api.ts`, `action_requests`       |
| UI stale after save          | Wrong refresh section or scoped read unsupported | `invalidation.ts`, `get_gym_sections` |
| Receipt shows wrong gym name | Snapshot fields not set                          | `payments` row, `gym_action`          |
| WhatsApp send fails          | Missing config, consent, owner role, Meta token  | Function response, `whatsapp_config`  |
| Webhook rejected             | Signature/secret mismatch                        | `WHATSAPP_APP_SECRET`, `webhook.ts`   |
| Mobile horizontal scroll     | A fixed width or long unbroken text              | `mobile.css`, DOM inspection          |
| Dark theme unreadable        | Hard-coded light colour                          | CSS tokens, `theme.css`               |
| Bundle budget fails          | New dependency or large import                   | `npm run check:bundle` output         |
| Service worker stale assets  | Cache version not bumped                         | `public/sw.js`                        |

## Adding a test: decision guide

| Change                    | Minimum tests                                       |
| ------------------------- | --------------------------------------------------- |
| Pure date/money helper    | Domain test                                         |
| New command or validation | Database test with success and rejection            |
| New read RPC              | Database test for shape, pagination, authorization  |
| New UI state              | Browser test or focused component test if available |
| WhatsApp helper           | Server test                                         |
| Service worker/cache      | Service worker test                                 |
| Layout/responsive         | Browser test at 360px and desktop                   |
| Security/RLS              | Database test with wrong role/gym                   |
| Export                    | Database test for full pages and revision mismatch  |

## Debugging with AI agents

AI can help generate hypotheses, but require evidence:

> Here is the failing test output and the relevant files. Do not change code yet. List the three most likely causes, the evidence for each, and the smallest experiment to distinguish them.

Do not accept “try changing X” without a reason. Do not let an agent weaken an assertion to make a test pass.

## Exercises

1. Run `npm test` and identify which rules are covered.
2. Add a domain test for a cancelled payment being excluded from a total. Then intentionally break the helper and confirm the test fails.
3. Run `npm run test:db` and find one migration regression test. Explain what it protects.
4. Reproduce a stale-UI bug by changing `affectedSections` in a scratch branch. Observe the effect and revert.
5. Write a browser test plan for a 360px receipt view. Include loading, error, and long member name cases.
6. Explain why PGlite tests cannot prove production concurrency safety.

## Next step

Read [10-DEPLOYMENT-AND-DEVOPS.md](10-DEPLOYMENT-AND-DEVOPS.md) to take the tested build to a real environment.
