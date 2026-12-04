# Technology Stack

GymDesk uses a deliberately small stack. The goal is not to showcase every library; the goal is to run a reliable gym workflow with a static frontend, a managed Postgres backend, and a few serverless functions for WhatsApp.

## Stack at a glance

| Layer            | Technology                  | Version in `package.json` | Role in GymDesk                                                                                                                          |
| ---------------- | --------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| UI runtime       | React                       | `^19.0.0`                 | Component rendering and local UI state.                                                                                                  |
| UI DOM           | React DOM                   | `^19.0.0`                 | Browser renderer.                                                                                                                        |
| Language         | TypeScript                  | `^5.7.3`                  | Type safety for app and Functions.                                                                                                       |
| Build tool       | Vite                        | `^6.1.0`                  | Dev server, production bundle, chunking.                                                                                                 |
| React plugin     | `@vitejs/plugin-react`      | `^4.3.4`                  | JSX transform and Fast Refresh.                                                                                                          |
| Icons            | `lucide-react`              | `^0.468.0`                | Consistent icon set.                                                                                                                     |
| Backend client   | `@supabase/supabase-js`     | `^2.57.0`                 | Auth, RPC calls, Storage signed URLs.                                                                                                    |
| Backend platform | Supabase                    | Hosted or local CLI stack | Postgres, Auth, Storage, RPC.                                                                                                            |
| Hosting          | Cloudflare Pages            | `wrangler ^4.86.0`        | Static assets and Pages Functions.                                                                                                       |
| Functions        | Cloudflare Pages Functions  | Platform runtime          | WhatsApp send, webhook, cron, dispatch.                                                                                                  |
| Database tests   | PGlite                      | `^0.5.8`                  | Isolated Postgres-compatible migration tests.                                                                                            |
| Browser tests    | Playwright                  | `^1.63.0`                 | Real browser UI and live checks.                                                                                                         |
| Test runner      | Node `node:test` via `tsx`  | `tsx ^4.19.0`             | Domain and server tests.                                                                                                                 |
| Formatting       | Prettier                    | `^3.9.9`                  | Formatting checks.                                                                                                                       |
| Virtualization   | `@tanstack/react-virtual`   | `^3.14.22`                | Installed development dependency; not currently imported in `src/`, so do not assume a page is virtualized just because it is installed. |
| PWA              | Hand-written service worker | `public/sw.js`            | Cache shell/assets and support installation.                                                                                             |
| Styling          | Plain CSS files             | Repository CSS            | No CSS framework; design tokens and feature styles are hand-written.                                                                     |

## Why these choices

### React

React fits the app because the workspace is a large, stateful UI with many repeated record views, modals, and derived lists. Component composition keeps the pages readable, and the existing code uses memoized selectors for expensive dashboard calculations. React is not the source of truth for business rules; those live in `src/domain.ts` and the database.

Where to look:

- `src/main.tsx`: root render.
- `src/App.tsx`: shell and page composition.
- `src/features/*`: feature components.
- `src/shared/*`: reusable UI and hooks.

### TypeScript

TypeScript catches mismatches between the UI, command payloads, and the generated database types. It is especially valuable for money, status strings, role names, and the large `Action` union.

Key types:

- `src/domain.ts`: `Data`, `Member`, `Membership`, `Payment`, `Attendance`, `StaffRole`.
- `src/data/commands.ts`: `Action` and payload contracts.
- `src/data/database.generated.ts`: generated Supabase types.

Rules:

- Do not edit `database.generated.ts` by hand. Regenerate it from Supabase.
- Do not weaken types with `any` to silence a real contract mismatch.
- Runtime validation still matters because RPC JSON is untrusted; see `src/data/workspaceContract.ts`.

### Vite

Vite provides a fast development server and a production build. The config in `vite.config.ts` does three important things:

1. Splits vendor code into stable chunks such as `vendor-supabase`, `vendor-react`, `vendor-icons`, and `vendor-query`.
2. Proxies `/supabase` to the local Supabase API during development.
3. Allows the mobile tunnel host used during phone testing.

Build command:

```powershell
npm run build
```

This runs `tsc -b` first, then `vite build`. A successful Vite build without typecheck is not the same thing as a successful app build.

### Supabase

Supabase supplies four services:

| Service   | Use in GymDesk                                        |
| --------- | ----------------------------------------------------- |
| Auth      | Email/password sign-in, session refresh, invite flow. |
| Postgres  | Core relational data, constraints, RLS, RPCs.         |
| Storage   | Private member photos, signed URLs.                   |
| PostgREST | RPC invocation from the browser.                      |

The client is created in `src/data/client.ts` with PKCE flow and an invitation-session handler. The browser uses the publishable key. The service-role key is only for serverless Functions.

### Cloudflare Pages and Functions

Pages hosts the static SPA and provides preview deployments. Pages Functions handle WhatsApp because they need server-side secrets and inbound webhooks. `wrangler.toml` sets `pages_build_output_dir = "dist"`. `public/_redirects` provides the SPA fallback: `/* /index.html 200`.

### PGlite

PGlite runs a Postgres-compatible database in Node. `tests/database.mjs` uses it to apply migrations and test database behavior without touching a hosted project. This is a major safety feature: migration tests can create realistic rows in a disposable database.

Limitations: PGlite is not a perfect substitute for a full hosted Postgres installation. Extensions, some planner behavior, and concurrency semantics may differ. Treat passing PGlite tests as strong regression evidence, not as proof of production concurrency behavior.

### Playwright

Playwright drives a real browser for UI and live-stack checks. It is used for layout, checkout, history paging, developer tools, and read-only live validations. Browser tests can catch responsive, focus, and rendering problems that unit tests cannot.

### Plain CSS

The project uses plain CSS with custom properties. This makes the design system explicit and avoids a framework abstraction layer. The tradeoff is that style files can grow large and selectors need discipline. See [04-UI-UX-DESIGN.md](04-UI-UX-DESIGN.md).

### Node test runner and `tsx`

The domain and server tests use Node's built-in test runner. `tsx` runs TypeScript test files without a separate compile step. This keeps the test setup light.

## Runtime flow through the stack

```mermaid
flowchart LR
  TSX[TSX + React components] -->|browser events| Hook[useWorkspace]
  Hook -->|RPC| Supa[Supabase JS]
  Supa -->|HTTPS| API[Supabase API]
  API -->|SQL| PG[(Postgres)]
  PG -->|RLS/RPC result| API
  API -->|JSON| Supa
  Supa -->|JSON| Hook
  Hook -->|validated Data| TSX
  TSX -->|fetch| CF[Cloudflare Function]
  CF -->|service role RPC| API
  CF -->|HTTPS| Meta[WhatsApp Cloud API]
```

## What is intentionally not in the stack

| Not used                        | Why it matters to a learner                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------- |
| A second REST API server        | The app uses Supabase RPCs directly. There is no Express/Nest server to study.          |
| A client-side ORM               | The browser does not query tables directly; commands go through `gym_action`.           |
| Redux or Zustand                | Shared server state is owned by `useWorkspace`; local state stays in components.        |
| Tailwind or a component library | The UI uses plain CSS and lucide icons.                                                 |
| Next.js                         | The frontend is a Vite SPA, not a server-rendered framework.                            |
| Payment gateway SDK             | No online payment gateway is implemented.                                               |
| A job queue service             | WhatsApp dispatch uses database claims and a scheduled function, not a dedicated queue. |

## Version and compatibility notes

- React 19 and TypeScript 5.7 are recent; follow the installed types rather than older tutorials.
- Supabase JS v2 uses the current `rpc` API. Do not mix in v1 examples.
- Vite 6 config and plugin behavior may differ from Vite 4/5 tutorials.
- Cloudflare Pages Functions have their own runtime and type configuration in `tsconfig.functions.json`.
- The generated database types are the source of truth for table and RPC shapes in the app. If a migration changes the schema, regenerate types before relying on TypeScript.

## Where each technology appears

| Concern             | Start here                                                  |
| ------------------- | ----------------------------------------------------------- |
| App bootstrap       | `src/main.tsx`                                              |
| Page shell          | `src/App.tsx`                                               |
| Shared server state | `src/app/useWorkspace.ts`                                   |
| Supabase client     | `src/data/client.ts`                                        |
| RPC facade          | `src/api.ts`                                                |
| Command contracts   | `src/data/commands.ts`                                      |
| Runtime validation  | `src/data/workspaceContract.ts`                             |
| Domain rules        | `src/domain.ts`                                             |
| Database schema     | `supabase/migrations/001_gymdesk.sql` onward                |
| WhatsApp Functions  | `functions/api/whatsapp/`                                   |
| PWA                 | `public/manifest.webmanifest`, `public/sw.js`, `index.html` |
| Build config        | `vite.config.ts`, `tsconfig*.json`                          |
| Tests               | `tests/`, `package.json` scripts                            |

## Exercises

1. Open `package.json` and map every script to the layer it validates.
2. Explain why `npm run build` runs TypeScript before Vite.
3. Find one place where a generated database type is used in `src/` and one place where a domain type is used. Explain the difference.
4. Explain why PGlite tests do not prove production concurrency safety.
5. Check whether `@tanstack/react-virtual` is imported anywhere in `src/`. If not, explain why installing a library is not evidence that a feature uses it.

## Next step

Read [04-UI-UX-DESIGN.md](04-UI-UX-DESIGN.md) for the visual system and responsive behavior.
