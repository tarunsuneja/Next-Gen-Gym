# AI-Assisted Development

AI coding tools are useful when they are treated as fast, tireless collaborators with no authority. They can read a repository, propose a plan, write code, and run tests. They can also invent files, change financial rules, or “fix” a warning by deleting the check. This module teaches a workflow that keeps the human in control.

## What AI is good at here

| Task                          | Why AI helps                             | Required human check                                    |
| ----------------------------- | ---------------------------------------- | ------------------------------------------------------- |
| Explaining an unfamiliar file | Fast summary of imports, props, and flow | Open the file and verify claims.                        |
| Finding call sites            | Searches many files quickly              | Confirm with `grep`/`rg`.                               |
| Drafting a small component    | Boilerplate and naming                   | Check design tokens, accessibility, and data contracts. |
| Writing a first test          | Suggests edge cases                      | Ensure it tests real behavior, not the implementation.  |
| Refactoring a pure function   | Mechanical transformations               | Run domain tests and compare outputs.                   |
| Drafting documentation        | Structure and consistency                | Verify every path, command, and feature.                |
| Reviewing a diff              | Catches missing loading/error states     | Confirm with the actual test output.                    |

## What AI is bad at here

- Knowing which migration is the **latest effective** definition without searching all of them.
- Understanding a financial invariant that is only implied by tests.
- Knowing whether a feature is actually deployed, approved by Meta, or configured in Cloudflare.
- Resisting the urge to rename internal fields to match a UI label.
- Counting test results accurately without running the command.
- Respecting the difference between “committed but refresh failed” and “save failed.”

Treat every AI statement about the repository as a hypothesis until checked.

## Tool landscape

The exact features change quickly. The workflow below is tool-agnostic.

| Tool type                    | Examples                                  | Typical strength                            | Main risk                                  |
| ---------------------------- | ----------------------------------------- | ------------------------------------------- | ------------------------------------------ |
| Terminal coding agent        | Claude Code, OpenAI Codex-style agents    | Multi-step repo work, running commands      | Broad edits without enough context         |
| IDE assistant                | Cursor, VS Code chat                      | Inline edits with open files                | Accepting a diff without reading it        |
| Chat-only model              | General chat                              | Explanation, planning, review               | No real file access, stale assumptions     |
| MCP-connected agent          | Agent plus Model Context Protocol servers | Access to issues, docs, databases, browsers | Over-broad permissions and secret exposure |
| Reusable skills/instructions | Project rules, skills, agent files        | Consistent behavior across sessions         | Rules becoming stale or contradictory      |

### Claude Code

Use it for multi-file investigation and implementation. Give it a task brief, the exact files or areas, the acceptance criteria, and the commands to run. Ask for a plan before edits. Keep the session focused; long sessions accumulate wrong assumptions.

### Cursor

Use it when you are already reading a file and want a targeted edit. The open-file context helps. Review the diff line by line. Do not let “apply all” rewrite unrelated code.

### OpenAI Codex-style agents

Use them for isolated tasks with a clear contract: write a test, explain a migration, draft a component. They benefit from explicit constraints and a verification command.

### MCP servers

MCP lets an agent call external tools. Useful servers might expose a browser, a documentation search, or a read-only issue tracker. Be conservative:

- Do not connect a production database with write access.
- Do not expose service-role keys, WhatsApp tokens, or member data.
- Prefer read-only tools and disposable local environments.
- Log which tools the agent called.

### Skills and reusable instructions

A skill is a reusable instruction package for a recurring task. Good skills for this repo might include:

- “Trace a command from UI to `gym_action`.”
- “Add a migration without editing applied migrations.”
- “Review a UI change at 360px and in dark mode.”
- “Run the correct test set for a data-layer change.”

Keep skills short, specific, and tied to real commands. Update them when the repository changes. A stale skill is worse than no skill because it creates confident wrong behavior.

## Project context files

This repository does not currently contain an `AGENTS.md`, `CLAUDE.md`, or `.cursor/rules` file. You can create one in a scratch branch to test the workflow. A good context file is not a copy of the README. It states non-negotiable rules and where to look.

Example `AGENTS.md` draft:

```markdown
# GymDesk agent instructions

## Project

React 19 + TypeScript + Vite SPA, Supabase Postgres/Auth/Storage,
Cloudflare Pages Functions for WhatsApp. Windows PowerShell.

## Non-negotiable rules

- Do not write Supabase tables directly from the browser. Add commands to gym_action.
- Do not put service-role keys in VITE_ variables.
- Money is integer paise. Do not introduce floats.
- Use India-local dates; server "today" is Asia/Kolkata.
- Do not edit applied migrations. Add a new numbered migration.
- Do not rename internal void fields just because the UI says "Cancel payment".
- Validate RPC JSON through src/data/workspaceContract.ts.
- Do not render full financial views from the compact dashboard projection.
- Add tests for financial or lifecycle changes.

## Commands

- Typecheck: npm run typecheck
- Domain tests: npm test
- Server tests: npm run check:server
- Database tests: npm run test:db
- Build: npm run build
- Bundle budget: npm run check:bundle

## Key files

- src/App.tsx: shell and pages
- src/app/useWorkspace.ts: server state and mutations
- src/api.ts: data facade
- src/data/commands.ts: action contracts
- supabase/migrations/: schema and RPC history
- functions/api/whatsapp/: WhatsApp Functions

## Workflow

1. Investigate and name the files.
2. State the plan and risks.
3. Make the smallest change.
4. Run the relevant commands.
5. Report exact results and remaining uncertainty.
```

This is a proposed template, not a claim that the repository already uses it.

## The prompt contract

A useful prompt has seven parts:

1. **Goal:** one sentence.
2. **Context:** the feature, user, and current behavior.
3. **Scope:** files or layers the agent may change.
4. **Constraints:** architecture and security rules.
5. **Acceptance criteria:** observable outcomes.
6. **Verification:** commands to run.
7. **Output format:** plan, diff summary, test output, open questions.

### Weak prompt

> Make the payments page better.

Problems: no goal, no scope, no measure of success, invites random UI changes.

### Strong prompt

> Goal: add a “payment method” breakdown to the existing Reports page using data already available in `Data.payments`.
>
> Context: Reports currently computes totals in `src/features/reports/Reports.tsx`. Read it first.
>
> Scope: `src/features/reports/Reports.tsx` and its existing CSS only. Do not change the database, `gym_action`, or the payment schema.
>
> Constraints: do not change any existing totals or export output; money is paise; support light/dark and 360px width; use existing design tokens.
>
> Acceptance criteria: the breakdown shows Cash/UPI/Card/Bank transfer totals, excludes cancelled payments exactly as existing report totals do, and renders an empty state when there are no payments.
>
> Verification: run `npm run typecheck` and `npm test`. Summarize the diff and list any assumptions.

The second prompt is reviewable before the agent touches code.

## Recommended workflow: investigate, plan, change, verify, review

```mermaid
flowchart LR
  A[Task brief] --> B[Investigate and cite files]
  B --> C[Plan and risks]
  C --> D{Plan approved?}
  D -- No --> B
  D -- Yes --> E[Smallest edit]
  E --> F[Run checks]
  F --> G{Tests pass?}
  G -- No --> H[Diagnose]
  H --> E
  G -- Yes --> I[Diff review]
  I --> J[Human decision]
```

### 1. Investigate before editing

Ask the agent to:

- list the files it will read,
- quote the relevant functions,
- identify the data contract,
- state what it does not know.

Do not accept a plan that references a file or table without verifying it exists.

### 2. Plan in small units

A good plan is 3-7 steps, each independently testable. If the plan is “rewrite the app,” split it.

### 3. Make the smallest change

Prefer a local component change over a new abstraction. Prefer an existing helper over a new library. Prefer a new migration over editing history.

### 4. Verify with real commands

Require exact output. “Tests should pass” is not verification. Paste or summarize the command and result. If a test cannot run because credentials are missing, say so and explain the residual risk.

### 5. Review the diff

Check:

- unrelated files,
- formatting noise,
- deleted tests or weakened assertions,
- new dependencies,
- secret exposure,
- financial rule changes,
- error-state regressions,
- accessibility and mobile behavior.

## Prompt patterns for this repository

### Explain a command path

> Explain how `recordPayment` reaches the database. Read `src/App.tsx`, `src/api.ts`, `src/data/commands.ts`, and the latest `gym_action` definition across `supabase/migrations/`. Cite exact files and line ranges. Do not change code. Call out any uncertainty about which migration is the latest definition.

### Add a migration

> Add a new migration after `044` that adds a nullable `members.nickname` column with a length check. Do not edit existing migrations. Update the generated types only if the project's generation command is available; otherwise list the exact regeneration step. Add a PGlite test. State the rollback/rollout risk.

### Review a diff

> Review this diff as a senior engineer. Focus on financial correctness, idempotency, tenant isolation, RLS, mobile layout, and missing tests. Do not rewrite the code. List findings by severity with file references.

### Write tests first

> Before changing the implementation, write failing tests for a cancelled membership being excluded from pending fees. Use the existing domain test style in `tests/domain.test.ts`. Do not change production code in this step.

### Security review

> Inspect the change for secret exposure, unsafe logging, missing authorization, client-supplied gym IDs, and direct table writes. Report only real risks with evidence.

## AI-assisted database work

Database work is the highest-risk area. Use this sequence:

1. Read the current schema and the latest function definition.
2. Write the desired behavior as tests or SQL assertions first.
3. Create a new migration.
4. Run `npm run test:db` on a clean database.
5. Test a second time to confirm idempotent migrations where applicable.
6. Regenerate types.
7. Update the frontend contract.
8. Review the migration for locks, index build time, and backfill cost.

Never let an agent:

- edit an applied migration,
- drop a column because it “looks unused,”
- change money types,
- remove a constraint to make a test pass,
- run a destructive command against a hosted database.

## AI-assisted frontend work

Frontend tasks are safer but still need review:

- Does the change use real data or invent a field?
- Does it handle loading, empty, error, and permission states?
- Does it work on mobile and in both themes?
- Does it preserve focus behavior and labels?
- Does it avoid changing totals or filters?

A visual change that “looks right” can still be wrong if it hides a pending state or mislabels a cancelled payment.

## AI code review checklist

- [ ] The agent cited real files and functions.
- [ ] No new table, RPC, or environment variable was invented.
- [ ] No direct table writes were added in the browser.
- [ ] No service-role key or token appears in client code.
- [ ] Money remains integer paise.
- [ ] India date rules are preserved.
- [ ] Financial totals and filters are unchanged unless explicitly required.
- [ ] Tests were run and the result is reported accurately.
- [ ] The diff is limited to the task.
- [ ] Mobile, dark theme, loading, empty, and error states are covered.

## Measuring whether AI helped

Track four things:

| Metric         | Good sign                        | Bad sign                                        |
| -------------- | -------------------------------- | ----------------------------------------------- |
| Review time    | Shorter than writing it yourself | You spend longer cleaning up than writing.      |
| Test pass rate | Same or better                   | Tests weakened or deleted.                      |
| Defect rate    | No new regressions               | New edge cases in money, dates, or permissions. |
| Understanding  | You can explain the change       | Nobody knows why the code works.                |

If the agent writes code faster but the team understands it less, the net result is negative.

## Exercises

1. Ask an agent to explain `src/app/useWorkspace.ts` without editing anything. Verify three of its claims against the file.
2. Write a seven-part prompt for a small UI improvement. Exchange it with a partner and see whether they can review the plan without asking questions.
3. Ask an agent to add a field without a migration. Reject the answer and require a migration plan.
4. Give an agent a diff that renames `voided` to `cancelled` across the backend. Ask it to identify why that is risky.
5. Create a scratch `AGENTS.md` from the template, then have an agent make a one-file change using it. Compare the result with a session without the context file.

## Next step

Read [08-MULTI-AGENT-DEVELOPMENT.md](08-MULTI-AGENT-DEVELOPMENT.md) to coordinate multiple specialist agents on one feature.
