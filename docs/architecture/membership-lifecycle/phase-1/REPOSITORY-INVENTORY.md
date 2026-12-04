# Repository inventory

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

## Exact provenance

| Item | Observed value |
|---|---|
| Workspace | D:\\00_AI\\Gym |
| Git branch | main |
| Git HEAD | 0b392257ccb2f7fe26a7c92eb7511bf5cf011a50 |
| Tracked files at discovery | 187 |
| Modified tracked files at discovery | 28 |
| Untracked files at discovery | 42 (expanded file listing; status groups directories) |
| Source files under src | 78 |
| Files under tests | 26 |
| SQL migration files | 44, numbered 001–044 |
| Independently hashed source/config/test/assets | 187 |

Counts are discovery-start values, before adding this package. Git grouped `docs/` as untracked. No AGENTS.md was found by repository search or at D:\\AGENTS.md, D:\\00_AI\\AGENTS.md and the workspace root. [B-01](EVIDENCE-REGISTER.md#b-01).

## Working-tree differences

Modified tracked files include App/Admin, branding, checkout/registration/payment forms, workspace/domain/command/generated contracts, dashboard/payments/reports components, CSS and test suites. Untracked implementation files include MembershipDates, QR settings, WhatsApp settings/templates/account labels, ExpiredMembersPreview, automation availability, and migrations039–044. Existing learning documents, root SQL/utility scripts and test scripts also appear in the untracked set. The exact commit alone does not reproduce these contents.

## Functional inventory established by reading implementations

| Area | Inspected entry material | Evidence |
|---|---|---|
| Browser shell and navigation | main.tsx, App render/navigate, ErrorBoundary, service worker | [A1-01](EVIDENCE-REGISTER.md#a1-01), [A1-02](EVIDENCE-REGISTER.md#a1-02), [A7-10](EVIDENCE-REGISTER.md#a7-10) |
| Shared server state | useWorkspace, API, contracts, index | [A1-04](EVIDENCE-REGISTER.md#a1-04), [A2-05](EVIDENCE-REGISTER.md#a2-05), [A2-06](EVIDENCE-REGISTER.md#a2-06) |
| Member/checkout lifecycle | Registration, CheckoutForm, Operations, App command assembly | [A1-05](EVIDENCE-REGISTER.md#a1-05), [A1-08](EVIDENCE-REGISTER.md#a1-08), [A3-08](EVIDENCE-REGISTER.md#a3-08) |
| Relational command/read model | Ordered SQL 001–044 | [A3-01](EVIDENCE-REGISTER.md#a3-01), [A3-11](EVIDENCE-REGISTER.md#a3-11), [A3-15](EVIDENCE-REGISTER.md#a3-15) |
| Money/access | PaymentDetails, receipt, domain, SQL payment/attendance | [A3-06](EVIDENCE-REGISTER.md#a3-06), [A3-07](EVIDENCE-REGISTER.md#a3-07), [A3-10](EVIDENCE-REGISTER.md#a3-10) |
| Security | Auth client, RLS/grants, role and developer RPCs, Storage policies | [A5-01](EVIDENCE-REGISTER.md#a5-01), [A5-03](EVIDENCE-REGISTER.md#a5-03), [A5-07](EVIDENCE-REGISTER.md#a5-07) |
| Integration | Optional Cloudflare WhatsApp handlers and manual links | [A2-12](EVIDENCE-REGISTER.md#a2-12), [A5-11](EVIDENCE-REGISTER.md#a5-11) |
| Delivery and tests | package/Vite/Wrangler, CI/backup workflows, harnesses | [A6-01](EVIDENCE-REGISTER.md#a6-01), [A7-04](EVIDENCE-REGISTER.md#a7-04), [A7-06](EVIDENCE-REGISTER.md#a7-06) |

No architecture conclusion was inferred from directory names alone. File names locate evidence; function bodies, SQL clauses, state transitions and assertions establish behavior.

## Exclusions

Ignored environment files, credentials, cloud/local database records, backup archives, credential caches and privileged ad-hoc script values were not read. Existing generated deployment outputs were not treated as proof of a runtime release. No external cloud access, database inspection, migration execution, test or build was performed.

## Reproducibility

[EVIDENCE-REGISTER.md](EVIDENCE-REGISTER.md#source-snapshot-manifest) records path/SHA256 for the independently hashed source snapshot. The final review must compare these hashes to ensure documentation authoring did not alter inspected source. Documentation changes are the sole intended file writes.

