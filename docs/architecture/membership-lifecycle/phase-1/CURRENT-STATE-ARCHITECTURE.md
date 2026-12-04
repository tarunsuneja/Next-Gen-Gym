# Current state architecture

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

## Architecture pattern

A single browser SPA is coupled to a database-centric transactional backend through typed RPC commands and several read models. Client modules are partially extracted from a large App component. Optional Cloudflare integration handlers have a separate privileged/external boundary. These are logical modules, not proof of independently deployable domain services ([A1-02](EVIDENCE-REGISTER.md#a1-02), [A2-01](EVIDENCE-REGISTER.md#a2-01), [A2-12](EVIDENCE-REGISTER.md#a2-12)).

## Current-state architecture diagram

```mermaid
flowchart TB
  U[Browser user] --> S[React shell and state-driven navigation]
  S --> F[Registration checkout profile lifecycle attendance UI]
  F --> W[useWorkspace shared state and mutation coordination]
  F --> D[Domain helpers and workspace indexes]
  W --> A[API adapters and response validation]
  A --> AUTH[Supabase Auth]
  A --> R[Read RPCs dashboard full sections history export attendance]
  A --> C[gym_action command RPC]
  C --> G[Tenant role checks gym row lock request idempotency]
  G --> DB[(PostgreSQL business records)]
  G --> AUD[(Audit and action requests)]
  R --> DB
  A --> ST[Private Storage photo upload and signed URLs]
  S --> MAN[Manual WhatsApp links]
  A -. optional API .-> CF[Cloudflare WhatsApp handlers]
  CF --> SR[Service-role dispatch RPCs]
  SR --> DB
  CF --> META[External WhatsApp provider]
  HOST[Cloudflare Pages static hosting] --> S
```

Source: [A1-01](EVIDENCE-REGISTER.md#a1-01), [A1-04](EVIDENCE-REGISTER.md#a1-04), [A2-01](EVIDENCE-REGISTER.md#a2-01), [A2-03](EVIDENCE-REGISTER.md#a2-03), [A2-09](EVIDENCE-REGISTER.md#a2-09), [A5-11](EVIDENCE-REGISTER.md#a5-11), [A7-03](EVIDENCE-REGISTER.md#a7-03). Hosted enablement of optional services is UNKNOWN.

## End-to-end financial data flow

1. A form supplies member, purpose, period, charge and independent payment data.
2. App validates and assembles a typed Action; useWorkspace enforces local busy/offline/session safeguards.
3. API may upload a photo before the SQL command, then calls gym_action with request identity.
4. SQL derives tenant/role, locks gym, checks replay and validates the branch. Nested enrollment/membership/payment writes share one transaction; audit and request records are appended.
5. Client reads refreshed full or scoped data; runtime response contract validates it; shared state is replaced and React recalculates views.
6. If SQL committed but refresh failed, the UI reports a saved operation rather than asking for another payment.

Evidence: [A2-02](EVIDENCE-REGISTER.md#a2-02), [A2-03](EVIDENCE-REGISTER.md#a2-03), [A2-04](EVIDENCE-REGISTER.md#a2-04), [A2-05](EVIDENCE-REGISTER.md#a2-05), [A2-06](EVIDENCE-REGISTER.md#a2-06), [A2-07](EVIDENCE-REGISTER.md#a2-07). There is no general middleware pipeline in the core browser-to-RPC path; the equivalent boundaries are Auth, adapter validation and SQL authorization. File upload, refresh and external messaging are outside DB atomicity ([A8-09](EVIDENCE-REGISTER.md#a8-09)).

## Intended versus observed

| Material | What is supported | Qualification |
|---|---|---|
| ARCHITECTURE.md describes extracted workspace/contracts/read models | Implementations exist in corresponding adapters and hooks | Historical prose/benchmark claims are not independently re-measured |
| PLAN.md describes lifecycle freeze/resume | SQL/form support exists | Ordinary opening controls not found |
| Deployment documentation describes static frontend plus Supabase | Build/RPC/config separation exists | Deployed commit and installed SQL unknown |
| Header configuration expresses CSP/security intent | Declarations exist | Host acceptance/enforcement unknown |
| Earlier conversation described Continue/Rejoin and open-ended Pause | No matching current purchase intent or pause ledger established | Prior recommendations are not current architecture |

See [A1-10](EVIDENCE-REGISTER.md#a1-10), [A3-02](EVIDENCE-REGISTER.md#a3-02), [A3-15](EVIDENCE-REGISTER.md#a3-15), [A7-11](EVIDENCE-REGISTER.md#a7-11), [A7-12](EVIDENCE-REGISTER.md#a7-12).

## Lifecycle dependency graph

```text
membership start/end + cancellation + freeze interval
  -> domain status / greatest-end latest / active-any-period index
  -> Dashboard counts, profile badges, expiry countdown and message content
  -> SQL attendance eligibility and owner-override path
  -> purchase eligibility and overlap validation
  -> edit/early-expire/cancel guards
  -> compact/full/scoped projections -> workspace refresh
  -> revision triggers / export consistency / audit evidence
```

This is the impact surface for any future Pause/Resume discussion, not an implementation proposal ([A8-11](EVIDENCE-REGISTER.md#a8-11)).

