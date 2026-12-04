# GymDesk Learning Curriculum — Index

This is the navigation hub for a project-based curriculum built from the real GymDesk repository. It teaches product thinking, React/TypeScript, Supabase, SQL, security, testing, deployment, AI-assisted engineering, and multi-agent workflows.

Start with the roadmap if you are new. Start with the project overview if you want the product first. Start with the exercises if you learn by doing.

## Quick start

1. Read [00-LEARNING-ROADMAP.md](00-LEARNING-ROADMAP.md).
2. Read [01-PROJECT-OVERVIEW.md](01-PROJECT-OVERVIEW.md).
3. Run the app or record the setup blocker.
4. Open [11-PRACTICAL-EXERCISES.md](11-PRACTICAL-EXERCISES.md) and do Exercise 1.
5. Keep [13-GLOSSARY.md](13-GLOSSARY.md) open for terms.

## Reading paths

### Path A: Complete beginner

```text
00 Roadmap
  → 01 Project Overview
  → 03 Technology Stack
  → 04 UI/UX Design
  → 02 Application Architecture
  → 06 Database Design
  → 05 Backend Development
  → 09 Testing and Debugging
  → 10 Deployment and DevOps
  → 07 AI-Assisted Development
  → 08 Multi-Agent Development
  → 11 Practical Exercises
  → 12 Enhancement Plan
  → 13 Glossary
```

### Path B: Experienced React developer

```text
01 → 02 → 05 → 06 → 09 → 10 → 07 → 08 → 11 → 12
```

### Path C: Database/backend developer

```text
01 → 06 → 05 → 02 → 09 → 10 → 12 → 11
```

### Path D: Product/design learner

```text
01 → 04 → 02 → 11 → 12 → 08
```

### Path E: AI-assisted engineering

```text
01 → 02 → 07 → 08 → 11 (Exercises 7, 8, 13) → 12
```

### Path F: Deployment and handover

```text
01 → 10 → 09 → 06 → 12 → 11 (Exercise 11)
```

## Document catalogue

| Document                                                         | What it covers                                                                    | Best for                           |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------- | ---------------------------------- |
| [00-LEARNING-ROADMAP.md](00-LEARNING-ROADMAP.md)                 | Stages, hours, prerequisites, weekly plans, completion criteria                   | Planning your study                |
| [01-PROJECT-OVERVIEW.md](01-PROJECT-OVERVIEW.md)                 | Product, users, functional flows, feature status, repo map, local setup           | First contact with the app         |
| [02-APPLICATION-ARCHITECTURE.md](02-APPLICATION-ARCHITECTURE.md) | Layers, end-to-end functional flows, state, cancellation, security, deployment    | Understanding how it fits together |
| [03-TECHNOLOGY-STACK.md](03-TECHNOLOGY-STACK.md)                 | React, TypeScript, Vite, Supabase, Cloudflare, PGlite, Playwright, CSS            | Knowing why each tool exists       |
| [04-UI-UX-DESIGN.md](04-UI-UX-DESIGN.md)                         | Brand tokens, themes, responsive rules, forms, tables, modals, accessibility, PWA | Working on the interface           |
| [05-BACKEND-DEVELOPMENT.md](05-BACKEND-DEVELOPMENT.md)           | `gym_action`, commands, validation, idempotency, audit, WhatsApp Functions        | Working on server behavior         |
| [06-DATABASE-DESIGN.md](06-DATABASE-DESIGN.md)                   | ERD, tables, RLS, migrations, indexes, keyset pages, receipts                     | Working on schema or SQL           |
| [07-AI-ASSISTED-DEVELOPMENT.md](07-AI-ASSISTED-DEVELOPMENT.md)   | Prompt contracts, tools, context files, skills, MCP, review, safety               | Using coding agents                |
| [08-MULTI-AGENT-DEVELOPMENT.md](08-MULTI-AGENT-DEVELOPMENT.md)   | Ten roles, artifacts, prompts, parallelism, conflict resolution, workshop         | Coordinating agents                |
| [09-TESTING-AND-DEBUGGING.md](09-TESTING-AND-DEBUGGING.md)       | Test pyramid, commands, CI, debugging method, common failures                     | Verifying and diagnosing           |
| [10-DEPLOYMENT-AND-DEVOPS.md](10-DEPLOYMENT-AND-DEVOPS.md)       | Env vars, Cloudflare, Supabase, Functions, domain, backups, rollback, go-live     | Shipping and operating             |
| [11-PRACTICAL-EXERCISES.md](11-PRACTICAL-EXERCISES.md)           | 14 progressive exercises with acceptance criteria and AI prompts                  | Learning by doing                  |
| [12-PROJECT-ENHANCEMENT-PLAN.md](12-PROJECT-ENHANCEMENT-PLAN.md) | Proposed improvements, priorities, risks, rollout, missing information            | Planning future work               |
| [13-GLOSSARY.md](13-GLOSSARY.md)                                 | Product, architecture, UI, testing, WhatsApp, and AI terms                        | Quick reference                    |
| [INDEX.md](INDEX.md)                                             | This navigation page                                                              | Orientation                        |

## Estimated time

| Stage        |    Hours | Outcome                                    |
| ------------ | -------: | ------------------------------------------ |
| Foundations  |       20 | Run the app and explain the repo map       |
| Intermediate |       30 | Trace commands and reads across layers     |
| Advanced     |       30 | Test, deploy, and plan safely              |
| AI-assisted  |       12 | Supervise an agent with evidence           |
| Multi-agent  |       12 | Deliver a feature through specialist roles |
| **Total**    | **~104** | End-to-end working knowledge               |

These are estimates. Database, deployment, and debugging usually take longer the first time.

## What is current versus proposed

This curriculum is strict about the difference:

- **Current** means it exists in the repository and is described from the code.
- **Proposed** means it is a suggested improvement and is labeled as such, mainly in [12-PROJECT-ENHANCEMENT-PLAN.md](12-PROJECT-ENHANCEMENT-PLAN.md).
- **Practice change** means an exercise may add something new to a branch; it is not a claim that the deployed app has it.

Known current behavior:

- React + TypeScript + Vite SPA.
- Supabase Auth/Postgres/Storage.
- RPC-only writes through `gym_action`.
- Compact dashboard plus full hydration and scoped refresh.
- Members, plans, memberships, payments/receipts, attendance, reminders, reports, staff, audit, developer tools, settings.
- PWA shell and install prompt.
- Cloudflare Pages Functions for WhatsApp Cloud API.
- PGlite, server, browser, performance, bundle, and service worker tests.
- Deployed static app and hosted Supabase project, with a custom domain still pending.

Known proposed work:

- Bounded reads for every history-dependent page.
- Durable reminder queue and operator reconciliation.
- Production observability, RUM, SLOs, and load testing.
- Narrower write locking with real concurrency tests.
- Photo reconciliation and batch signing.
- App/CSS decomposition.
- WhatsApp receipt images.
- Online payments.
- Multi-gym product support.

## Key commands

| Command                 | Purpose                                 |
| ----------------------- | --------------------------------------- |
| `npm run dev`           | Start the Vite dev server.              |
| `npm run typecheck`     | Type-check app and Functions.           |
| `npm test`              | Run the main domain test file.          |
| `npm run check:server`  | Function typecheck and server tests.    |
| `npm run test:db`       | PGlite migration/database tests.        |
| `npm run build`         | Production build.                       |
| `npm run check:bundle`  | Bundle-size budgets.                    |
| `npm run test:sw`       | Service worker tests.                   |
| `npm run test:checkout` | Browser checkout flow.                  |
| `npm run test:history`  | Synthetic history pagination.           |
| `npm run test:live`     | Live stack checks, if configured.       |
| `npm run test:all`      | Broad pre-release suite, if configured. |

Always check `package.json` for the current scripts.

## Key source files

| File                                          | Why it matters                                                    |
| --------------------------------------------- | ----------------------------------------------------------------- |
| `src/main.tsx`                                | React bootstrap, error boundary, install prompt, SW registration. |
| `src/App.tsx`                                 | Shell, pages, modals, most feature composition.                   |
| `src/app/useWorkspace.ts`                     | Server state, identity, mutations, cancellation, stale guards.    |
| `src/api.ts`                                  | Read/write facade over Supabase.                                  |
| `src/data/commands.ts`                        | Command payload contracts.                                        |
| `src/data/workspaceContract.ts`               | Runtime validation and section merge.                             |
| `src/data/invalidation.ts`                    | Which sections to refresh after a command.                        |
| `src/domain.ts`                               | Core types and pure business helpers.                             |
| `src/domain/workspaceIndex.ts`                | Latest membership/visit indexes.                                  |
| `src/errors.ts`                               | Friendly error mapping.                                           |
| `supabase/migrations/`                        | Schema, RLS, RPC history.                                         |
| `functions/api/whatsapp/`                     | Send, webhook, cron, dispatch, transport.                         |
| `public/sw.js`, `public/manifest.webmanifest` | PWA.                                                              |
| `public/_headers`, `public/_redirects`        | Security headers and SPA routing.                                 |
| `tests/`                                      | Domain, DB, server, browser, performance, SW tests.               |
| `PERFORMANCE.md`                              | Measured performance work and remaining limits.                   |
| `DEPLOYMENT.md`                               | Deployment guide.                                                 |

## Study habits that work here

- Read the file before asking an agent to change it.
- Name the layer you are changing: UI, data facade, domain, RPC, migration, Function, or infrastructure.
- Write acceptance criteria before code.
- Prefer the smallest change.
- Run the checks and record exact results.
- Explain the change without reading from the diff.
- When stuck, reduce the reproduction to a lower layer.
- Do not hide uncertainty. Write it down and ask.

## Ground rules

1. Do not write table rows directly from the browser.
2. Do not expose service-role secrets.
3. Do not use floating point for money.
4. Do not ignore timezone boundaries.
5. Do not edit applied migrations.
6. Do not rename internal void fields to match UI copy.
7. Do not render complete financial views from a compact projection.
8. Do not weaken tests to make a build pass.
9. Do not run destructive tests against the real gym database.
10. Do not claim a feature is deployed or configured without checking.

## Missing information for the project owner

The curriculum can teach the code without these, but a real handover needs them:

- Final client domain and DNS ownership.
- Whether WhatsApp automation is in launch scope.
- Online payment provider and commercial model.
- Expected gym size and concurrency.
- Ownership of Supabase, Cloudflare, and Meta accounts.
- Support and maintenance model.
- Whether multi-gym is a product goal.

## Suggested first week

| Day | Task                                                                  |
| --- | --------------------------------------------------------------------- |
| 1   | Read roadmap, overview, and stack; run the app or record the blocker. |
| 2   | Read architecture; trace login and dashboard load.                    |
| 3   | Read UI/UX; inspect the mobile member table and a modal.              |
| 4   | Read database; trace one table and one migration.                     |
| 5   | Read backend; trace one payment.                                      |
| 6   | Read testing; run the core commands.                                  |
| 7   | Do Exercise 1 and write a short reflection.                           |

## Related project documents

These are existing repository documents, not part of the curriculum:

- `README.md`
- `ARCHITECTURE.md`
- `PLAN.md`
- `DEPLOYMENT.md`
- `PERFORMANCE.md`
- `CHANGELOG.md`
- `TERMS_OF_SALE.md`
- `tests/COMPLETE_TEST_CASES.md`

Use the curriculum for guided learning and these documents for project-specific reference.

## Next step

Open [00-LEARNING-ROADMAP.md](00-LEARNING-ROADMAP.md) to choose a path.
