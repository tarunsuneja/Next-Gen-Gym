# Multi-Agent Development

A multi-agent workflow uses several focused AI agents instead of one general assistant. The goal is not to simulate a company meeting. The goal is to keep context small, make assumptions explicit, and produce artifacts that a human can review.

This module is a **proposed workflow**. The repository does not contain an agent orchestration system. You can run the workflow manually with separate chats, separate terminal sessions, or an orchestration tool that supports isolated agents.

## Why multiple agents

A single long chat tends to:

- forget earlier constraints,
- mix product decisions with code edits,
- make broad changes because it has too much context,
- hide uncertainty.

Specialist agents help because each one has:

- a narrow responsibility,
- a defined input artifact,
- a defined output artifact,
- a clear boundary on what it may change.

The cost is coordination. Without contracts and review gates, multiple agents can produce contradictory work faster than one agent.

## The ten roles

| Agent              | Main question                                                            | Primary output                         | May edit code?              |
| ------------------ | ------------------------------------------------------------------------ | -------------------------------------- | --------------------------- |
| Product Manager    | What user problem are we solving and why now?                            | Product brief, scope, success measures | No                          |
| Business Analyst   | What are the exact rules, edge cases, and acceptance criteria?           | Requirements and rule table            | No                          |
| Solution Architect | How does this fit the existing architecture without breaking invariants? | Technical plan, contracts, risks       | No (plans only)             |
| UI/UX Designer     | How should this look, read, and behave on desktop and phone?             | Interaction spec, layout notes, states | CSS/markup only if assigned |
| Frontend Developer | How do we implement the client behavior safely?                          | TypeScript/React diff                  | Yes, owned files            |
| Backend Developer  | How do we implement server logic and Functions?                          | SQL/RPC or Function diff               | Yes, owned files            |
| Database Engineer  | How should the schema, migration, RLS, and indexes change?               | Migration and DB tests                 | Yes, owned SQL/tests        |
| QA Engineer        | How do we prove it works and what can break?                             | Test plan, new tests, evidence         | Yes, test files             |
| Code Reviewer      | What is wrong or risky in the diff?                                      | Findings by severity                   | No, review only             |
| DevOps Engineer    | How does this deploy, configure, monitor, and roll back?                 | Deployment/runbook notes               | CI/config only              |

## Shared artifacts

Do not pass long chat transcripts between agents. Pass versioned artifacts:

```text
docs/work/<feature>/
  01-product-brief.md
  02-requirements.md
  03-technical-plan.md
  04-ux-spec.md
  05-implementation-log.md
  06-test-plan.md
  07-review.md
  08-deployment-notes.md
```

These are proposed working files, not a required repository structure. Keep them out of the final diff unless the team wants a decision record.

### Artifact template

Every artifact should start with:

```markdown
# <Artifact name>

Feature:
Author agent:
Date:
Status: draft | reviewed | approved
Inputs:

- <file or artifact>

Assumptions:

- ...
  Open questions:
- ...
```

The assumption and open-question sections are more important than polished prose.

## Role charters

### 1. Product Manager

**Input:** user request, current product overview, known limits.

**Tasks:**

- State the user problem in one sentence.
- Identify the affected role (owner, reception, developer, member).
- Define in-scope and out-of-scope.
- Define success measures that are observable.
- Pick the smallest valuable slice.

**Output:** `01-product-brief.md`.

**Prompt:**

> You are the Product Manager for GymDesk. Read `docs/learning/01-PROJECT-OVERVIEW.md` and the user request. Produce a one-page product brief: problem, affected user, current behavior, proposed behavior, in-scope, out-of-scope, success measures, and open questions. Do not propose database or code changes.

### 2. Business Analyst

**Input:** product brief, current schema, existing rules.

**Tasks:**

- Translate the brief into testable requirements.
- List edge cases, permissions, money/date rules, and failure states.
- Define acceptance criteria in Given/When/Then or a rule table.
- Identify what must not change.

**Output:** `02-requirements.md`.

**Prompt:**

> You are the Business Analyst. Read the product brief and the relevant migrations and domain files. Produce numbered requirements, a rule/edge-case table, permissions, acceptance criteria, and explicit non-goals. Do not edit code.

### 3. Solution Architect

**Input:** requirements, architecture doc, schema, existing contracts.

**Tasks:**

- Decide whether the feature needs a database change, a new command, a read model change, or only UI.
- Define the data contract before implementation.
- Identify affected files and tests.
- Call out security, performance, and rollout risks.
- Reject requirements that violate invariants.
- Resolve conflicts between specialist proposals.

**Output:** `03-technical-plan.md`.

**Prompt:**

> You are the Solution Architect. Read the requirements and `docs/learning/02-APPLICATION-ARCHITECTURE.md`, `05-BACKEND-DEVELOPMENT.md`, and `06-DATABASE-DESIGN.md`. Produce a technical plan with: affected layers, exact files, data contract, migration need, RLS/role impact, refresh sections, test plan, rollout risk, and rejected alternatives. Do not write implementation code.

### 4. UI/UX Designer

**Input:** requirements, technical plan, design system.

**Tasks:**

- Describe the layout at desktop and 360px.
- Define loading, empty, error, success, and permission states.
- Specify copy, labels, and confirmation behavior.
- Check light/dark themes and accessibility.
- Keep the visual change proportional to the value.

**Output:** `04-ux-spec.md`.

**Prompt:**

> You are the UI/UX Designer. Read the requirements and `docs/learning/04-UI-UX-DESIGN.md`. Produce a UX spec: layout, components, copy, all states, mobile behavior, dark mode, keyboard/focus, and test checklist. Do not invent data fields.

### 5. Frontend Developer

**Input:** approved technical plan and UX spec.

**Tasks:**

- Implement the smallest client change.
- Use existing data contracts and components.
- Preserve loading, error, and permission behavior.
- Add or update tests where appropriate.
- Report the diff and commands run.

**Output:** code diff + `05-implementation-log.md`.

**Prompt:**

> You are the Frontend Developer. Read the approved technical plan and UX spec. Implement only the listed files. Do not modify migrations, RPCs, or database types. Preserve existing totals, filters, and error handling. Run `npm run typecheck` and the relevant tests. Report exact results and any assumptions.

### 6. Backend Developer

**Input:** approved technical plan, command contracts, latest `gym_action`.

**Tasks:**

- Implement or extend the RPC/Function.
- Preserve idempotency, role checks, audit, and tenant scope.
- Validate payloads and business rules.
- Coordinate the request/response contract with the database engineer.
- Add server tests.

**Output:** SQL/Function diff + implementation log.

**Prompt:**

> You are the Backend Developer. Read the technical plan and the latest effective `gym_action` definition. Implement only the approved server changes. Preserve `request_id` idempotency, owner-only rules, audit logging, and gym scoping. Do not weaken validation to make tests pass. Add tests and run `npm run check:server` and `npm run test:db`.

### 7. Database Engineer

**Input:** technical plan, existing schema, migration history.

**Tasks:**

- Write a new migration; never edit an applied one.
- Add constraints, indexes, RLS, and grants.
- Add or update RPCs.
- Design backfill and rollout steps.
- Write PGlite tests.
- Regenerate types when the schema changes.

**Output:** migration + database tests + `05-implementation-log.md`.

**Prompt:**

> You are the Database Engineer. Write a new migration after `044`. Include constraints, indexes, RLS/grants, and the RPC changes. Do not edit existing migrations. Add PGlite tests for success and failure paths. State lock/backfill/index risks and the exact rollout order. Do not touch the hosted database.

### 8. QA Engineer

**Input:** requirements, technical plan, implementation diff.

**Tasks:**

- Build a test matrix from requirements.
- Add tests at the right layer: domain, database, server, browser.
- Test permissions, money, dates, empty states, and failure paths.
- Report actual command output, not expectations.

**Output:** `06-test-plan.md` + tests + evidence.

**Prompt:**

> You are the QA Engineer. From the requirements, create a test matrix. Add tests for the highest-risk paths, especially permissions, money, dates, cancellation, and idempotency. Run the relevant commands and report exact results. List residual risks that the tests do not cover.

### 9. Code Reviewer

**Input:** requirements, plan, full diff, test output.

**Tasks:**

- Review for correctness, security, financial invariants, and maintainability.
- Check for scope creep and unrelated changes.
- Verify tests actually cover the requirement.
- List findings by severity with file references.
- Do not rewrite code unless explicitly asked.

**Output:** `07-review.md`.

**Prompt:**

> You are the Code Reviewer. Review this diff against the requirements and technical plan. Focus on financial correctness, tenant isolation, idempotency, RLS, error states, mobile/accessibility, and test gaps. Report findings as Blocker/High/Medium/Low with exact file references and evidence. Do not edit files.

### 10. DevOps Engineer

**Input:** plan, review, deployment docs, environment changes.

**Tasks:**

- Define required environment variables and secrets.
- Define build, migration, and deploy order.
- Define smoke tests and rollback.
- Identify monitoring and alerting needs.
- Confirm no secret enters the client bundle.

**Output:** `08-deployment-notes.md`.

**Prompt:**

> You are the DevOps Engineer. Produce the deployment plan: prerequisites, environment variables, migration order, build command, Cloudflare Pages steps, Supabase/Auth changes, smoke tests, rollback, and monitoring. Flag any secret that must never be a `VITE_` variable.

## Coordination rules

### 1. Contract before parallel work

Frontend and backend can work in parallel only after the architect defines:

- request shape,
- response shape,
- error codes/messages,
- refresh sections,
- authorization rules,
- test fixtures.

If the contract is unclear, serialize the work.

### 2. File ownership

Assign a single owner per file. If two agents need the same file:

- one changes it, the other reviews,
- or the architect splits the file first,
- or the changes are serialized in a known order.

Never let two agents edit `src/App.tsx` or the latest `gym_action` migration simultaneously.

### 3. Small batches

Each agent should produce a reviewable batch. A batch that touches ten files across four layers is not reviewable.

### 4. Evidence over confidence

Every implementation agent must report:

- commands run,
- exact result,
- files changed,
- what it did not verify,
- remaining assumptions.

### 5. Architect as merge authority

The Solution Architect resolves conflicts. It does not write code. It decides which proposal matches the architecture and records the decision.

### 6. Human approval gates

At minimum, a human approves:

- the product scope,
- the technical plan,
- any migration,
- any financial rule change,
- the final diff,
- any production deployment.

## Workflow diagram

```mermaid
sequenceDiagram
  participant PM as Product Manager
  participant BA as Business Analyst
  participant AR as Solution Architect
  participant UX as UI/UX Designer
  participant FE as Frontend
  participant BE as Backend
  participant DB as Database
  participant QA as QA
  participant CR as Code Reviewer
  participant DO as DevOps
  participant H as Human

  H->>PM: Feature request
  PM->>BA: Product brief
  BA->>AR: Requirements
  AR->>UX: Technical plan + contract
  AR->>H: Plan approval
  H-->>AR: Approved
  par Parallel implementation
    AR->>FE: Frontend scope
    AR->>BE: Backend scope
    AR->>DB: Migration scope
  end
  FE->>QA: Client diff
  BE->>QA: Server diff
  DB->>QA: Migration + DB tests
  QA->>CR: Test evidence + diff
  CR->>AR: Findings
  AR->>H: Review package
  H-->>DO: Approved to deploy
  DO->>H: Deployment notes
```

## Parallelism rules

Safe to parallelize:

- documentation,
- UI copy and layout,
- a frontend component that consumes an agreed contract,
- backend logic behind a fixed request/response contract,
- test authoring against agreed acceptance criteria,
- DevOps notes for an existing deployment path.

Not safe to parallelize without a contract:

- a new command shape,
- a schema change and the frontend that consumes it,
- changing `gym_action` and the invalidation map,
- changing a read projection and every page that reads it,
- renaming a field used by receipts, exports, and audit.

## Conflict resolution

Common conflicts:

| Conflict                                           | Resolution                                                                                        |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Frontend wants a new field; database has no column | Architect decides whether to add a migration or derive the value client-side. No invented fields. |
| Product wants a “small rename” of void to cancel   | Architect limits the change to user-facing copy; internal fields stay.                            |
| Backend wants to relax validation for a test       | Reviewer blocks; fix the test or the requirement.                                                 |
| UI wants to hide a button by role only             | Architect requires server enforcement too.                                                        |
| QA finds a financial regression                    | Treat as a blocker; do not ship with a known wrong total.                                         |
| Two agents edit the same file                      | Serialize and rebase; one owner.                                                                  |

## Worked example: “payment method breakdown”

### Product brief

Add a breakdown of valid payments by method to the Reports page so the owner can see how members pay. No new database field. No change to totals.

### Requirements

- Include only non-cancelled payments.
- Use the same date/filter scope as the existing report.
- Show Cash, UPI, Card, and Bank transfer totals.
- Show an empty state when there are no payments.
- Work on desktop and 360px, light and dark.
- Do not change CSV export.

### Technical plan

- Data already exists in `Data.payments`.
- Update `src/features/reports/Reports.tsx` and its CSS.
- Reuse existing formatter and cancellation filter.
- No migration, no RPC, no `gym_action` change.
- Tests: a domain/selector test for the grouping and a UI smoke check.

### Parallel work

- UI/UX: layout and empty state.
- Frontend: implement.
- QA: write grouping tests and mobile check.
- Reviewer: verify totals unchanged.
- DevOps: no deployment change; static frontend only.

This is a good first multi-agent exercise because the blast radius is small.

## Multi-agent prompt checklist

Before starting an agent:

- [ ] Role and scope are explicit.
- [ ] Input artifact is linked.
- [ ] File ownership is explicit.
- [ ] Non-goals are explicit.
- [ ] Acceptance criteria are testable.
- [ ] Commands to run are listed.
- [ ] Output format is defined.
- [ ] Human approval gate is identified.

## Common failure modes

| Failure               | Symptom                                          | Fix                                                 |
| --------------------- | ------------------------------------------------ | --------------------------------------------------- |
| Context bloat         | Agent re-explains the app instead of working     | Give a short brief and links, not the whole repo.   |
| Role bleed            | UX agent edits SQL                               | Enforce file ownership and review.                  |
| Hallucinated contract | Frontend uses a field the server does not return | Architect defines and validates the contract first. |
| Parallel collision    | Two diffs touch the same file                    | Serialize or split.                                 |
| Test theater          | Tests pass but do not cover the requirement      | QA maps tests to acceptance criteria.               |
| Review rubber-stamp   | Reviewer only says “looks good”                  | Require findings with file references.              |
| Secret leak           | Token pasted into a prompt or client code        | Redact prompts; scan the diff.                      |

## Exercises

1. Run the ten-role workshop for the payment method breakdown. Produce all eight artifacts in a scratch folder.
2. Intentionally give the Frontend agent a contract with a field that does not exist. Ask the Reviewer to catch it.
3. Have two agents propose different solutions for the same requirement. Have the Architect choose one and record why.
4. Run a “no code” review where the Reviewer only reads the plan and tests. Compare findings with a review after implementation.
5. Write a deployment note for a migration that adds an index to a large table. Include lock risk and rollout order.

## Next step

Read [09-TESTING-AND-DEBUGGING.md](09-TESTING-AND-DEBUGGING.md) to build the verification layer that makes agent work trustworthy.
