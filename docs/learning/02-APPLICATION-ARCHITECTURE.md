# Application Architecture

This document explains how GymDesk is put together, why the boundaries exist, and how a request moves from a click to a committed database change and back to the screen. Read it with the code open. The architecture is deliberately small in concept but strict in a few important places: writes go through one RPC, reads are validated, tenant scope is enforced server-side, and financial results must never be silently changed by a UI shortcut.

## Architectural goals

1. **One write path.** The browser does not insert, update, or delete table rows directly. Every mutation goes through the `gym_action` Postgres function, which validates the caller, role, gym, payload, and business rules in one transaction.
2. **Idempotency.** Every command carries a `request_id`. The server records it in `action_requests` so a retried network request does not create a duplicate payment, membership, or visit.
3. **Read models sized to the screen.** The app does not always need every historical row. `get_gym_dashboard` returns a compact dashboard projection; `get_gym_data` returns the fuller workspace; `get_gym_sections` refreshes only requested sections; history pages fetch bounded records.
4. **Tenant isolation.** Table access is protected by row-level security. RPCs also check `my_gym()` and `my_role()` so a valid session cannot read or write another gym's data.
5. **Auditability.** Business writes append audit events. The audit payload is compacted so large fields such as photos are not copied into history.
6. **Recoverable UI state.** Loading and mutation requests are cancellable. Responses from superseded requests or old sessions are ignored. This prevents a slow request from overwriting a newer state.
7. **No service role in the browser.** The client uses the Supabase publishable key. The service-role key is only used by Cloudflare Functions for WhatsApp work.

## Layer diagram

```mermaid
flowchart TB
  subgraph Browser
    UI[React components and pages<br/>src/App.tsx and src/features/*]
    Hook[useWorkspace<br/>src/app/useWorkspace.ts]
    API[Data API<br/>src/api.ts]
    Client[Supabase client<br/>src/data/client.ts]
    Contract[Runtime validation and merge<br/>src/data/workspaceContract.ts]
    Domain[Types and pure helpers<br/>src/domain.ts, src/domain/workspaceIndex.ts]
  end

  subgraph Supabase
    Auth[Auth]
    PostgREST[PostgREST / RPC endpoint]
    RLS[RLS policies and RPC functions]
    PG[(Postgres tables)]
    Storage[(Private photo bucket)]
  end

  subgraph Cloudflare
    Pages[Pages static host]
    Fn[Pages Functions<br/>functions/api/whatsapp/*]
  end

  UI --> Hook
  Hook --> API
  API --> Client
  Client --> Auth
  Client --> PostgREST
  PostgREST --> RLS
  RLS --> PG
  RLS --> Storage
  API --> Contract
  Contract --> Domain
  UI --> Domain
  UI -->|send message| Fn
  Fn -->|service role RPC| PostgREST
```

## Frontend responsibilities

### `src/main.tsx`

Bootstraps React, wraps the app in an error boundary, renders the install prompt, and registers the service worker in production. It should remain small. Feature logic belongs elsewhere.

### `src/App.tsx`

The application shell. It owns the active page, global search, modal state, toast messages, and composition of feature components. It receives workspace data and mutation functions from `useWorkspace`. `App.tsx` is intentionally large because it coordinates many features; the long-term direction in `PERFORMANCE.md` is incremental decomposition behind behavioral parity tests, not a risky big-bang rewrite.

### `src/app/useWorkspace.ts`

The stateful boundary between the UI and the network. It owns:

- session identity and role,
- workspace data (`Data`),
- busy and error state,
- initial load and hydration,
- command execution and refresh,
- WhatsApp send coordination,
- cancellation, timeouts, stale-response rejection, and a single-flight mutation lock,
- clearing sensitive caches on sign-out.

Key behaviors to study:

| Behavior                  | Where                                                  | Why it matters                                                                                              |
| ------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Compact first load        | `readWorkspace(false)` → `liveLoad(signal, false)`     | Uses `get_gym_dashboard` to avoid downloading full histories.                                               |
| Full hydration            | `hydrate()` → `readWorkspace(true)`                    | Required before non-dashboard pages, member views, search, and modals.                                      |
| Access check              | `supabase.rpc("my_role")` alongside the workspace read | A valid auth session still needs an active gym role.                                                        |
| Timeout                   | 30-second `AbortController` deadline                   | Prevents an indefinite loading screen.                                                                      |
| Supersession guard        | `epoch` and `generation` refs                          | Ignore a late response from an old session or older request.                                                |
| Mutation lock             | `locked` ref                                           | Serializes writes and message sends from this tab.                                                          |
| Committed refresh failure | `CommittedRefreshError`                                | If the write committed but the refresh failed, the UI tells the user rather than implying the write failed. |
| Offline guard             | `online` argument                                      | Avoids sending a mutation while offline; the app is not an offline-first editor.                            |

### `src/api.ts`

A small facade over Supabase. It exposes:

| Function                          | Purpose                                                                                                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `liveLoad(signal?, full?)`        | Load the compact dashboard or full workspace, validate it, and return `Data`. Falls back to `get_gym_data` if the dashboard RPC is unavailable on an older backend. |
| `liveRefresh(previous, sections)` | Refresh only the requested sections with `get_gym_sections`, then merge them into the validated previous workspace.                                                 |
| `liveAction(action, previous?)`   | Prepare photos, call `gym_action` with a request ID, then refresh affected sections.                                                                                |
| `sendWhatsApp(payload)`           | POST to `/api/whatsapp/send` with the current bearer token and a 60-second deadline.                                                                                |
| `logExport(kind)`                 | Record a server-side export audit action.                                                                                                                           |

The facade is important because it keeps Supabase details out of most components and gives the app one place to enforce validation and refresh policy.

### `src/data/`

| File                    | Responsibility                                                                                        |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| `client.ts`             | Creates the Supabase client with PKCE, handles invitation sessions, exports `supabase`.               |
| `commands.ts`           | Defines the `Action` union and payload contracts for `gym_action`.                                    |
| `workspaceContract.ts`  | Runtime-validates untrusted RPC JSON (`parseWorkspace`) and merges scoped sections safely.            |
| `commandResult.ts`      | `commitAndRefresh` distinguishes “write failed” from “write committed but refresh failed.”            |
| `invalidation.ts`       | Maps each action type to the sections that must be refreshed; detects backend scoped-read capability. |
| `history.ts`            | Keyset-paginated server history queries with cursors and abort support.                               |
| `readModel.ts`          | Decides when a limited dashboard projection is insufficient.                                          |
| `photos.ts`             | Prepares member photos, signs URLs, bounds the photo cache.                                           |
| `database.generated.ts` | Generated Supabase types; do not hand-edit.                                                           |

### `src/domain.ts` and `src/domain/workspaceIndex.ts`

Pure domain logic: types, date helpers, balance and status calculations, and lookup indexes. Keeping this code pure makes it testable without a browser or database. This is where financial rules such as “cancelled payments do not count” and “cancelled memberships do not create pending fees” must remain consistent.

## Backend responsibilities

### Postgres RPCs

The main RPCs are:

| RPC                                                | Used for                                                      |
| -------------------------------------------------- | ------------------------------------------------------------- |
| `get_gym_dashboard`                                | Compact dashboard projection.                                 |
| `get_gym_data`                                     | Full workspace snapshot.                                      |
| `get_gym_sections(p_sections)`                     | Scoped refresh of selected sections.                          |
| `get_history_page(...)`                            | Keyset-paginated audit/message history.                       |
| `get_attendance_page(...)`                         | Keyset-paginated attendance history.                          |
| `get_payment_export_page(...)`                     | Revision-checked receipt export pages.                        |
| `gym_action(action_type, payload, request_id)`     | All business writes.                                          |
| `my_role()` / `my_gym()`                           | Session role and gym lookup.                                  |
| `developer_workspace()` / `developer_correct(...)` | Guarded developer support tools.                              |
| `wa_*` functions                                   | WhatsApp configuration, dispatch claims, and message logging. |

### RLS and security-definer functions

RLS protects direct table access. RPCs that need to perform controlled multi-table writes run with elevated privileges but re-check the caller's role and gym inside the function. This is why “the client cannot write tables directly” and “the RPC is the security boundary” are both true.

### Cloudflare Functions

`functions/api/whatsapp/` implements the serverless side of WhatsApp:

- `send.ts`: authenticated owner-only send endpoint.
- `dispatch.ts`: claims and sends due messages.
- `webhook.ts`: verifies Meta's signature and records delivery events.
- `cron.ts`: scheduled dispatch with a cron secret and a bounded run time.
- `transport.ts` and `lib.ts`: HTTP deadlines, errors, shared helpers.

These functions use service-role credentials from environment variables. They must never be moved into the browser bundle.

## Read path

### First load

```mermaid
sequenceDiagram
  participant U as User
  participant A as App/useWorkspace
  participant API as src/api.ts
  participant S as Supabase RPC
  participant DB as Postgres

  U->>A: Sign in
  A->>API: liveLoad(signal, full=false)
  API->>S: get_gym_dashboard
  S->>DB: Read core rows and bounded summaries
  DB-->>S: Dashboard projection
  S-->>API: JSON
  API->>API: parseWorkspace(data)
  API-->>A: Data
  A-->>U: Dashboard rendered
```

### Full hydration

When the user navigates to a page that needs complete financial history, opens a member, searches, or opens a modal, `readModel.ts` reports that the compact projection is insufficient. `useWorkspace` calls `hydrate()`, which requests `get_gym_data`. A failed hydration must show a retry state and must not render incomplete financial views as if they were complete.

### Scoped refresh

After a command, `invalidation.ts` chooses the sections affected by that action. `liveRefresh` calls `get_gym_sections` with those section names. `mergeWorkspaceSections` validates that the response contains only requested fields, then merges them into the previously validated workspace. Unrequested fields cannot overwrite state.

```mermaid
flowchart LR
  C[Command committed] --> I[affectedSections action]
  I --> R[get_gym_sections]
  R --> V[mergeWorkspaceSections]
  V --> S[setData updated workspace]
```

If the backend does not advertise scoped reads, or the workspace is still a compact dashboard projection, the app falls back to a full load. This compatibility path matters during staged deployments.

## Write path

```mermaid
sequenceDiagram
  participant U as User
  participant UI as UI component
  participant A as useWorkspace.mutate
  participant API as liveAction
  participant RPC as gym_action
  participant DB as Postgres
  participant V as parse/merge
  participant S as UI state

  U->>UI: Submit payment
  UI->>A: mutate(action)
  A->>A: Acquire lock, cancel superseded reads
  A->>API: liveAction(action, previous)
  API->>API: Prepare photo if needed
  API->>RPC: gym_action(type, payload, request_id)
  RPC->>DB: Validate role, gym, rules; write rows; audit; record request
  DB-->>RPC: Commit
  RPC-->>API: Success
  API->>API: Refresh affected sections
  API-->>A: Updated Data
  A->>S: setData, flash success
```

### Why `request_id` matters

Consider a flaky mobile connection. The browser sends “record payment” and the server commits it, but the response is lost. If the user taps again, a naive API would create a second payment. `gym_action` checks `action_requests` for the same request ID and returns the prior result instead of writing again. The UI keeps the same ID for retries where appropriate.

### Why the refresh is separate from the write

`commitAndRefresh` treats the write and the read as two phases. If the write succeeds and the refresh fails, the correct message is “Saved, but could not refresh; reload,” not “Save failed.” That distinction prevents duplicate attempts and misleading errors.

## End-to-end functional flows

The read and write paths above are generic. This section maps each user-facing flow to its trigger, read or write, affected refresh sections, and visible outcome. Use it as a checklist when changing behavior: a feature is not complete until every column is accounted for.

```mermaid
flowchart LR
  U[User action] --> UI[Screen handler]
  UI --> M{Read or write?}
  M -->|Write| C[Action contract]
  C --> W[useWorkspace.mutate]
  W --> RPC[gym_action]
  RPC --> DB[(Postgres)]
  RPC --> LEDGER[action_requests + audit_logs]
  W --> INV[affectedSections]
  INV --> S[get_gym_sections]
  M -->|Read| L[liveLoad / hydrate / page RPC]
  L --> DB
  S --> MERGE[parse and merge]
  L --> MERGE
  MERGE --> UI2[Rendered result]
```

### Functional flow catalogue

| Flow                   | UI trigger                    | Read path                                                          | Write path                                                                                                           | Refresh sections                                                                     | Visible result                                     |
| ---------------------- | ----------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------- |
| Sign in and load       | `AuthScreen` submit           | `my_role` + `liveLoad(false)`                                      | none                                                                                                                 | initial load                                                                         | Dashboard or access error                          |
| Open member or search  | nav, search, profile          | full workspace hydration (`get_gym_data`)                          | none                                                                                                                 | not applicable                                                                       | Complete member, membership, and payment history   |
| Register member        | Members → New member          | existing workspace and plans                                       | `member` with optional `enrollment`                                                                                  | `audit`, `members`, `memberships`, `payments`                                        | Member saved; receipt or pending fee               |
| Renew or extend        | Fees/profile → checkout       | full workspace when totals are needed                              | `membership`                                                                                                         | `audit`, `memberships`, `payments`                                                   | New period and receipt                             |
| Edit membership        | Profile modal                 | existing membership                                                | `membershipEdit`, `dueDate`                                                                                          | `audit`, `memberships`                                                               | Updated dates, fee, or due date                    |
| Freeze or resume       | Profile modal                 | existing membership                                                | `freeze`, `resume`                                                                                                   | `audit`, `memberships`                                                               | Updated freeze state and end date                  |
| Cancel or expire       | Profile modal                 | existing membership                                                | `cancel`, `membershipExpire`                                                                                         | `audit`, `memberships`                                                               | Period removed from active status                  |
| Delete member          | Profile or developer flow     | existing member                                                    | `memberDelete`                                                                                                       | `audit`, `members`, `memberships`, `payments`, `attendance`, `reminders`, `whatsapp` | Member and related rows removed under server rules |
| Record payment         | Fees/profile/checkout         | membership balance                                                 | `payment`                                                                                                            | `audit`, `payments`                                                                  | Receipt and updated balance                        |
| Cancel payment         | Receipt                       | existing payment                                                   | `void`                                                                                                               | `audit`, `payments`                                                                  | `CANCELLED` receipt and restored balance           |
| Attendance             | Attendance/dashboard          | `get_attendance_page` plus local list                              | `attendance`, `checkout`, `attendanceRemove`                                                                         | `audit`, `attendance`                                                                | Today's visits, checkout, last visit               |
| Manual reminder        | Reminders                     | member and reminder context                                        | `reminder`                                                                                                           | `audit`, `reminders`                                                                 | Contact history                                    |
| Automated WhatsApp     | settings, send endpoint, cron | WhatsApp config and logs                                           | `sendWhatsApp`; `dispatch.ts`; `webhook.ts`                                                                          | `whatsapp` after send                                                                | Message status and delivery log                    |
| Plans and gym settings | Settings                      | existing plans and gym                                             | `plan`, `planDelete`, `settings`                                                                                     | `audit`, `plans` or `gym`                                                            | Updated catalogue or profile                       |
| Staff access           | Staff access                  | existing staff                                                     | `staffAdd`, `staffUpdate`, `staffRemove`                                                                             | `audit`, `staff`                                                                     | Role or access change                              |
| WhatsApp configuration | Message settings              | existing config, templates, rules                                  | `whatsappConfig`, `whatsappTemplate`, `whatsappTemplateDelete`, `reminderRule`, `reminderRuleDelete`, `whatsappSeed` | `audit`, `whatsapp`                                                                  | Updated automation settings                        |
| Reports and export     | Reports                       | loaded or scoped data; `get_payment_export_page` for large history | `export` audit event                                                                                                 | audit record only                                                                    | Summary or CSV download                            |
| Audit history          | Audit page                    | bounded audit pages                                                | none                                                                                                                 | not applicable                                                                       | Filtered audit list                                |
| Developer correction   | Developer Tools               | `is_developer`, `developer_workspace`                              | `developer_correct`                                                                                                  | developer workspace reload                                                           | Corrected record with before/after audit           |
| PWA install/update     | browser                       | manifest, service worker, cached shell                             | none                                                                                                                 | not applicable                                                                       | Install prompt and offline shell                   |

### How to read the catalogue

- A write action is not the same as a UI state change. The command must reach `gym_action` or the documented Function.
- `affectedSections` is part of the feature contract. If a command changes a table that is not listed in `src/data/invalidation.ts`, the screen can show stale data.
- A read-only page must still respect the projection rule. Do not derive complete financial totals from the compact dashboard.
- A Function flow is separate from `gym_action`. WhatsApp sends use `functions/api/whatsapp/*` with service-role credentials, then refresh only the `whatsapp` section.
- A developer correction is not a normal business command. It uses `developer_correct`, requires an allowlisted developer, and records before/after state.

## State and cancellation model

`useWorkspace` uses two counters:

- `epoch` changes when the signed-in identity changes. A response from a previous session must be discarded.
- `generation` changes for each read or write. A response from an older request must be discarded.

It also uses `loadController` to abort in-flight reads when:

- a new read starts,
- the session changes,
- the component unmounts,
- a mutation begins.

This is not a nice-to-have. Without it, a slow dashboard load could complete after the user opened a member profile and overwrite the newer state.

## Error handling

`src/errors.ts` maps technical failures to friendly messages. It handles network failures, auth expiry, and common Postgres error codes. The UI should show an actionable message and avoid exposing secrets, SQL internals, or member data in logs.

Layers of error handling:

| Layer              | Responsibility                                       |
| ------------------ | ---------------------------------------------------- |
| RPC                | Reject invalid role, gym, payload, or business rule. |
| `liveAction`       | Surface Supabase errors.                             |
| `commitAndRefresh` | Distinguish committed-but-stale from failed.         |
| `useWorkspace`     | Set error state, keep or clear data appropriately.   |
| `friendlyError`    | Translate to user-facing language.                   |
| `App.tsx`          | Render the error, toast, or retry affordance.        |

## Security architecture

| Control          | Implementation                                                  |
| ---------------- | --------------------------------------------------------------- |
| Authentication   | Supabase Auth email/password; no public signup in the client.   |
| Authorization    | `staff_profiles` role plus RLS and RPC checks.                  |
| Tenant scope     | `gym_id` on rows; RPCs use `my_gym()`.                          |
| Write protection | Browser cannot write tables directly; `gym_action` is the gate. |
| Idempotency      | `action_requests` primary key on request ID.                    |
| Audit            | `audit_logs` with compacted payloads.                           |
| Photos           | Private storage, signed URLs, bounded client cache.             |
| Secrets          | Service role only in server environment variables.              |
| Headers          | CSP and related headers in `public/_headers`.                   |
| Exports          | Revision-checked receipt pages prevent mixed snapshots.         |

## Deployment architecture

```mermaid
flowchart LR
  Dev[Developer] --> Git[Git repository]
  Git --> CI[GitHub Actions CI]
  Git --> Pages[Cloudflare Pages build]
  Pages --> CDN[Static assets and Functions]
  CDN --> Browser[User browser]
  Browser --> Supabase[Hosted Supabase project]
  CDN --> Supabase
  CDN --> Meta[WhatsApp Cloud API]
```

The frontend is a static SPA. `public/_redirects` sends unknown paths to `index.html`. Cloudflare Pages Functions live under `functions/api/whatsapp/`. Supabase hosts Auth, Postgres, and Storage. See [10-DEPLOYMENT-AND-DEVOPS.md](10-DEPLOYMENT-AND-DEVOPS.md).

## Architecture rules to preserve

1. Do not add direct table writes in the browser. Add a command to `gym_action` instead.
2. Do not bypass `parseWorkspace` when trusting RPC JSON.
3. Do not refresh by reloading everything if the backend supports scoped sections; use `affectedSections`.
4. Do not render complete financial views from the compact dashboard projection.
5. Do not change financial rules in the UI without changing the shared domain logic and tests.
6. Do not put service-role secrets in `VITE_` variables.
7. Do not silently truncate history to make a page faster if totals or exports depend on it.
8. Keep authorization checks server-side even if the UI hides a button.

## Exercises

1. Trace `liveAction` for a payment command. List every function and file from the click to the refreshed workspace.
2. Explain what happens if `get_gym_dashboard` is unavailable on an older backend.
3. Explain why `epoch` and `generation` are both needed.
4. Read `src/data/invalidation.ts` and write the refresh sections for three actions.
5. Find one place where the UI hides an action by role and one place where the server enforces the same rule. Explain why both exist.

## Next step

Read [03-TECHNOLOGY-STACK.md](03-TECHNOLOGY-STACK.md) for the technology choices, then [05-BACKEND-DEVELOPMENT.md](05-BACKEND-DEVELOPMENT.md) for the command implementation details.
