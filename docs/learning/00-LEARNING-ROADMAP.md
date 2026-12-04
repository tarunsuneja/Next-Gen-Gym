# Learning Roadmap

This roadmap turns the real GymDesk codebase into a guided, project-based software engineering curriculum. You will learn by reading the actual source, running the application, changing small features in a safe branch, and testing your work. There are no video lessons and no disconnected toy examples.

> **Important:** This curriculum describes the application as it exists in this repository. Proposed improvements are explicitly labeled as proposed. If a file, table, RPC, or feature is not in the repository, this curriculum does not pretend it exists.

## Who this is for

- A beginner who knows basic HTML, CSS, and JavaScript but has never built a full-stack application.
- A developer who knows React or SQL separately and wants to understand how a production-style gym management app combines them.
- A team lead who wants a shared mental model for onboarding engineers and AI coding agents.

## What you will be able to do

By the end of the advanced stages you should be able to:

1. Explain how a React + TypeScript frontend talks to Supabase through a small, typed data layer.
2. Trace a payment from a button click through `gym_action`, validation, audit logging, database writes, and UI refresh.
3. Read a migration, understand its RLS policy and RPC, and predict its effect on the frontend.
4. Run and extend the test suites, including domain tests, PGlite database tests, server tests, and Playwright UI tests.
5. Deploy the static frontend to Cloudflare Pages and configure Supabase Auth URLs safely.
6. Use AI coding agents responsibly with clear context, small tasks, tests, and review checkpoints.
7. Run a multi-agent development workshop in which separate agents own product, design, frontend, backend, database, QA, review, and DevOps work.

## Prerequisites

| Skill          | Minimum level         | Why you need it                                                  |
| -------------- | --------------------- | ---------------------------------------------------------------- |
| HTML and CSS   | Basic                 | You will read real layouts, responsive rules, and design tokens. |
| JavaScript     | Basic to intermediate | React, TypeScript, and async data loading build on it.           |
| Git and GitHub | Basic                 | You will branch, diff, commit, and review changes.               |
| SQL            | Basic                 | You will read joins, constraints, indexes, and RLS policies.     |
| Terminal       | Basic                 | You will run npm scripts and the Supabase CLI.                   |
| AI chat tools  | Basic                 | Later modules teach agent workflows, not basic prompting.        |

You do not need prior Supabase, Cloudflare, or Playwright experience. Those are taught from the project outward.

## Roadmap at a glance

| Stage                      | Focus                                                                          | Estimated time | Main evidence of completion                                 |
| -------------------------- | ------------------------------------------------------------------------------ | -------------: | ----------------------------------------------------------- |
| 1. Foundations             | Product, stack, repo map, local setup, React and TypeScript basics in this app |       20 hours | Run the app, explain the folder map, complete Exercises 1-3 |
| 2. Intermediate            | Data layer, architecture, database, RPC commands, UI/UX, error handling        |       30 hours | Trace one command end to end and complete Exercises 4-7     |
| 3. Advanced                | Testing, performance, security, deployment, operations, enhancement planning   |       30 hours | Pass tests, deploy a preview, write an enhancement proposal |
| 4. AI-assisted engineering | Prompting, context files, skills, MCP, agent workflows                         |       12 hours | Complete an AI-assisted change with a review log            |
| 5. Multi-agent workshop    | Ten roles, artifacts, parallelism, conflict avoidance                          |       12 hours | Deliver a small feature through simulated specialist agents |

**Total:** roughly 104 hours. You can compress this to an 8-week part-time plan or a 4-week intensive plan. The hours are guidance, not a promise; database and deployment topics usually take longer the first time.

## Stage 1: Foundations (beginner, 20 hours)

### Objectives

- Understand what GymDesk does and who uses it.
- Identify the frontend, backend, database, deployment, and testing parts.
- Run the app locally or understand exactly what is required to do so.
- Read React components and TypeScript types without panic.

### Lessons

1. Read [01-PROJECT-OVERVIEW.md](01-PROJECT-OVERVIEW.md) and trace the application functional flow map.
2. Read [03-TECHNOLOGY-STACK.md](03-TECHNOLOGY-STACK.md).
3. Walk the repository map and open the key entry points: `src/main.tsx`, `src/App.tsx`, `src/domain.ts`, `src/api.ts`.
4. Run the app using the commands in the project overview. If Supabase is not configured, record the blocker instead of inventing data.
5. Read `src/features/auth/AuthScreen.tsx` and explain how login and password recovery work.
6. Read one straightforward component, such as `src/MemberAvatar.tsx`, and identify props, state, and rendering.

### Mini-project

Create a one-page written map of the application: browser, static host, Supabase Auth, Postgres, RPC, and WhatsApp functions. Include one sequence for login and one for loading the dashboard. Then choose three flows from the functional flow map and write the trigger, command or read, refresh, and visible result for each.

### Completion criteria

- You can name the five major runtime pieces and where they are deployed.
- You can explain the difference between `src/App.tsx`, `src/app/useWorkspace.ts`, and `src/api.ts`.
- You can trace at least five functional flows from the UI to the database and back.
- You have run `npm run typecheck` and can explain what TypeScript checks.

## Stage 2: Intermediate (30 hours)

### Objectives

- Explain the RPC-only write model and why the browser never writes tables directly.
- Trace reads and writes through the data layer.
- Understand the core tables, money handling, dates, roles, and audit trail.
- Read and modify a small UI feature without breaking the data contract.

### Lessons

1. Read [02-APPLICATION-ARCHITECTURE.md](02-APPLICATION-ARCHITECTURE.md).
2. Read [05-BACKEND-DEVELOPMENT.md](05-BACKEND-DEVELOPMENT.md).
3. Read [06-DATABASE-DESIGN.md](06-DATABASE-DESIGN.md).
4. Read [04-UI-UX-DESIGN.md](04-UI-UX-DESIGN.md).
5. Trace `recordPayment` from the UI to `gym_action` and back.
6. Read `src/data/commands.ts`, `src/data/workspaceContract.ts`, and `src/data/commandResult.ts`.
7. Inspect `supabase/migrations/001_gymdesk.sql` and the later migrations that add scoped reads, history pages, photos, and WhatsApp.

### Mini-project

Add a read-only “payment method breakdown” panel to an existing report page using only data already loaded. Do not add a database migration. Write a short note explaining which files changed and why the change is safe.

### Completion criteria

- You can describe idempotency, audit logging, and tenant isolation in your own words.
- You can explain why money is stored in paise and dates use India-local helpers.
- You can identify which migration created a given table or RPC.
- You can complete Exercises 4-7 in [11-PRACTICAL-EXERCISES.md](11-PRACTICAL-EXERCISES.md).

## Stage 3: Advanced (30 hours)

### Objectives

- Test domain logic, database migrations, server functions, and browser flows.
- Reason about performance limits and security boundaries.
- Deploy the frontend and Functions without exposing secrets.
- Propose realistic enhancements that fit the existing architecture.

### Lessons

1. Read [09-TESTING-AND-DEBUGGING.md](09-TESTING-AND-DEBUGGING.md).
2. Read [10-DEPLOYMENT-AND-DEVOPS.md](10-DEPLOYMENT-AND-DEVOPS.md).
3. Read [12-PROJECT-ENHANCEMENT-PLAN.md](12-PROJECT-ENHANCEMENT-PLAN.md).
4. Run `npm test`, `npm run check:server`, `npm run test:db`, `npm run build`, and `npm run check:bundle`.
5. Read `PERFORMANCE.md` and explain which limits are measured and which are still open.
6. Review `public/_headers`, `src/data/client.ts`, and the RLS policies.
7. Deploy a preview to Cloudflare Pages if credentials are available; otherwise write the exact deployment checklist and mark the blocker.

### Mini-project

Write a one-page architecture decision record for one proposed enhancement from the enhancement plan. Include the problem, options, tradeoffs, migration impact, test plan, and rollout plan.

### Completion criteria

- You can explain the test pyramid used by this repository.
- You can describe how to rotate secrets and why `VITE_` variables are public.
- You can run a database migration test without touching production.
- You can write a safe enhancement plan that does not silently change financial results.

## Stage 4: AI-assisted engineering (12 hours)

### Objectives

- Give AI agents enough context without dumping the entire repository.
- Use skills, instructions, and MCP-style tools safely.
- Review AI output with tests, diffs, and security checks.

### Lessons

1. Read [07-AI-ASSISTED-DEVELOPMENT.md](07-AI-ASSISTED-DEVELOPMENT.md).
2. Create a small `AGENTS.md` or equivalent project context note in a scratch branch.
3. Ask an agent to explain one file before asking it to change anything.
4. Use a plan-first workflow: investigation, plan, small edit, test, review.
5. Keep a prompt log showing what you asked, what the agent changed, and how you verified it.

### Mini-project

Use an AI agent to add a purely presentational improvement, such as a clearer empty state. Require the agent to name the files first, then make the smallest change, then run typecheck and relevant tests. Reject any change that invents a new API or silently alters financial behavior.

### Completion criteria

- You can write a prompt with goal, constraints, files, acceptance criteria, and test commands.
- You can spot hallucinated file paths or database fields.
- You can use an agent without letting it make unreviewed production changes.

## Stage 5: Multi-agent workshop (12 hours)

### Objectives

- Split a feature across specialist agents without losing coherence.
- Use shared artifacts instead of long chat histories.
- Coordinate frontend, backend, database, QA, review, and DevOps work.
- Resolve conflicting proposals with an architect and test evidence.

### Lessons

1. Read [08-MULTI-AGENT-DEVELOPMENT.md](08-MULTI-AGENT-DEVELOPMENT.md).
2. Choose a small feature from [12-PROJECT-ENHANCEMENT-PLAN.md](12-PROJECT-ENHANCEMENT-PLAN.md).
3. Run the ten-role workshop: product, business analysis, architecture, UI/UX, frontend, backend, database, QA, code review, DevOps.
4. Require each agent to produce a short artifact with assumptions and open questions.
5. Have the architecture agent merge the plan, then implement behind tests.

### Mini-project

Deliver a small end-to-end improvement, such as a member-list filter chip that uses existing server data, with a product brief, design note, implementation diff, test evidence, review notes, and deployment notes.

### Completion criteria

- You can explain why parallel agents need contracts and validation gates.
- You can detect when two agents are editing the same file and serialize the work.
- You can produce a review package that a human can audit quickly.

## Suggested 8-week plan

| Week | Focus                                          | Deliverable                                |
| ---- | ---------------------------------------------- | ------------------------------------------ |
| 1    | Product overview, stack, repo map, local setup | Architecture map and setup log             |
| 2    | React, TypeScript, and the UI shell            | Exercise 1-3 complete                      |
| 3    | Data layer, commands, and error handling       | End-to-end payment trace                   |
| 4    | Database schema, RLS, migrations               | Exercise 4-5 complete                      |
| 5    | Testing and debugging                          | Domain, server, and database tests pass    |
| 6    | Performance, security, deployment              | Preview deployment or deployment checklist |
| 7    | AI-assisted engineering                        | Reviewed AI change with prompt log         |
| 8    | Multi-agent workshop and enhancement plan      | Workshop package and ADR                   |

## Suggested 4-week intensive plan

| Week | Focus                                               |
| ---- | --------------------------------------------------- |
| 1    | Stages 1 and 2, plus Exercises 1-6                  |
| 2    | Stage 3, database deep dive, test suites            |
| 3    | Deployment, security, performance, enhancement plan |
| 4    | AI-assisted and multi-agent workshop, final project |

## Practice rules

- Work on a branch. Never experiment directly on the deployed branch.
- Read before editing. Name the files and functions involved.
- Prefer the smallest change that satisfies a written acceptance criterion.
- Run the relevant checks after every change. Do not claim success without output.
- Never invent tables, RPCs, environment variables, or UI behavior.
- When unsure, write down the uncertainty and ask. A good question is part of the work.
- Do not put secrets in the browser bundle, a chat prompt, a screenshot, or a commit.
- Treat financial data, member photos, phone numbers, and health notes as sensitive.

## Document map

| Document                                                         | Use it when                                                          |
| ---------------------------------------------------------------- | -------------------------------------------------------------------- |
| [01-PROJECT-OVERVIEW.md](01-PROJECT-OVERVIEW.md)                 | You need the product, features, and repo map.                        |
| [02-APPLICATION-ARCHITECTURE.md](02-APPLICATION-ARCHITECTURE.md) | You need to understand how the layers interact.                      |
| [03-TECHNOLOGY-STACK.md](03-TECHNOLOGY-STACK.md)                 | You need to know why each technology is used.                        |
| [04-UI-UX-DESIGN.md](04-UI-UX-DESIGN.md)                         | You are working on layout, themes, responsiveness, or accessibility. |
| [05-BACKEND-DEVELOPMENT.md](05-BACKEND-DEVELOPMENT.md)           | You are working on commands, functions, WhatsApp, or server logic.   |
| [06-DATABASE-DESIGN.md](06-DATABASE-DESIGN.md)                   | You are working on schema, RLS, migrations, indexes, or SQL.         |
| [07-AI-ASSISTED-DEVELOPMENT.md](07-AI-ASSISTED-DEVELOPMENT.md)   | You want to use coding agents effectively and safely.                |
| [08-MULTI-AGENT-DEVELOPMENT.md](08-MULTI-AGENT-DEVELOPMENT.md)   | You are coordinating multiple specialist agents.                     |
| [09-TESTING-AND-DEBUGGING.md](09-TESTING-AND-DEBUGGING.md)       | You need to verify behavior or diagnose a defect.                    |
| [10-DEPLOYMENT-AND-DEVOPS.md](10-DEPLOYMENT-AND-DEVOPS.md)       | You are deploying, configuring secrets, or planning operations.      |
| [11-PRACTICAL-EXERCISES.md](11-PRACTICAL-EXERCISES.md)           | You want hands-on tasks with acceptance criteria.                    |
| [12-PROJECT-ENHANCEMENT-PLAN.md](12-PROJECT-ENHANCEMENT-PLAN.md) | You want realistic next steps for the product.                       |
| [13-GLOSSARY.md](13-GLOSSARY.md)                                 | You need a term defined in the context of this app.                  |
| [INDEX.md](INDEX.md)                                             | You want the full reading order and navigation.                      |

## How this curriculum handles uncertainty

The repository contains some operational details that depend on the environment, such as the currently deployed Cloudflare project name, the client domain, and which WhatsApp templates are approved in Meta. Where those details are not verifiable from the repository, the curriculum says so. You should verify them in the relevant console rather than assuming a value.

## Next step

Open [01-PROJECT-OVERVIEW.md](01-PROJECT-OVERVIEW.md) and complete the Stage 1 setup log.
