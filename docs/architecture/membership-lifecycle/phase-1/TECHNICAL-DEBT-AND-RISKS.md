# Technical debt and risks

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

Priorities below rank **attention during architecture review**, not proven production incidents or an implementation backlog. Likelihood is qualitative; no load/incident data was collected. No measured P0 outage or security exploit is established.

| Risk ID | Attention | Source-backed condition | Potential business impact and certainty | Evidence |
|---|---|---|---|---|
| R01 | High | Dirty tree plus untracked lifecycle migrations | Review/deploy/reproduce different behavior; installed equivalence UNKNOWN | [B-01](EVIDENCE-REGISTER.md#b-01), [A3-15](EVIDENCE-REGISTER.md#a3-15) |
| R02 | High | Expired checkout defaults today and test expects it | Late payer receives shifted entitlement cycle under current default; intended policy UNKNOWN | [A1-05](EVIDENCE-REGISTER.md#a1-05), [A6-06](EVIDENCE-REGISTER.md#a6-06) |
| R03 | High | Cancel wording conflicts with collectible selectors | Staff may confuse retained historical charge with collectible debt | [A4-11](EVIDENCE-REGISTER.md#a4-11) |
| R04 | High | Freeze/Resume forms but no normal source entrypoint; instructions point to resume | Existing guards may lead to unavailable operational path; runtime not exercised | [A1-10](EVIDENCE-REGISTER.md#a1-10), [A1-12](EVIDENCE-REGISTER.md#a1-12) |
| R05 | High | UI edit freeze guard not mirrored in membershipEdit SQL | Authorized command path can clear freeze state differently; no incident proven | [A8-07](EVIDENCE-REGISTER.md#a8-07) |
| R06 | Medium | Single freeze interval overwritten; immediate scheduled expiry credit | Repeated freeze interpretation relies on generic audit; indefinite stop unsupported in present model | [A3-02](EVIDENCE-REGISTER.md#a3-02), [A3-08](EVIDENCE-REGISTER.md#a3-08) |
| R07 | Medium | Plan-name text and mutable linked membership on receipt | Rename/duration edits and later period correction affect historical interpretation | [A1-05](EVIDENCE-REGISTER.md#a1-05), [A3-02](EVIDENCE-REGISTER.md#a3-02), [A3-07](EVIDENCE-REGISTER.md#a3-07) |
| R08 | Medium | Full history hydration persists alongside compact reads | Large-workspace memory/payload exposure; actual scale threshold UNKNOWN | [A1-04](EVIDENCE-REGISTER.md#a1-04), [A3-11](EVIDENCE-REGISTER.md#a3-11) |
| R09 | Medium | Gym-wide serialization and procedural overlap enforcement | Same-gym concurrent commands share a contention boundary; real race/load assurance UNKNOWN | [A2-03](EVIDENCE-REGISTER.md#a2-03), [A6-08](EVIDENCE-REGISTER.md#a6-08) |
| R10 | Medium | Exact-anchor SQL function patching | Final behavior depends on order and previous definition text | [A3-15](EVIDENCE-REGISTER.md#a3-15) |
| R11 | Medium | Snapshot upload, SQL commit, refresh and messaging are separate | Orphan files or committed-but-stale views possible; actual frequency UNKNOWN | [A2-05](EVIDENCE-REGISTER.md#a2-05), [A8-09](EVIDENCE-REGISTER.md#a8-09) |
| R12 | Medium | Attendance member FK only, balance-agnostic eligibility with owner override | Historical authorization period not directly recorded; unpaid access is implemented, policy unclear | [A3-10](EVIDENCE-REGISTER.md#a3-10), [A4-12](EVIDENCE-REGISTER.md#a4-12) |
| R13 | High assurance gap | No current test/coverage/concurrent/Postgres runtime results | Cannot certify new lifecycle regression safety from definitions | [A6-05](EVIDENCE-REGISTER.md#a6-05), [A6-08](EVIDENCE-REGISTER.md#a6-08), [A6-12](EVIDENCE-REGISTER.md#a6-12) |
| R14 | Medium assurance gap | Header syntax, differing Node prerequisites, external release config | Intended deployment/security behavior may differ; actual effect UNKNOWN | [A7-03](EVIDENCE-REGISTER.md#a7-03), [A7-11](EVIDENCE-REGISTER.md#a7-11), [A7-12](EVIDENCE-REGISTER.md#a7-12) |
| R15 | High recovery evidence gap | Backup workflow may skip; excludes object files; no restore verification | Declared workflow does not establish recovery completeness | [A7-06](EVIDENCE-REGISTER.md#a7-06) |

## Contradictions reconciled without inventing policy

1. **Support versus reachability:** SQL/form support exists; ordinary opening action not found.
2. **Historical charge versus dues:** stored charge retained; cancelled computed dues zero. No accounting/legal waiver inferred.
3. **Pay Later versus full settlement:** deferred enrollment/backend capability exists; current extension UI still supplies payment; collection settles full remaining balance.
4. **Early SQL versus current calendar rule:** staged tests and later043 explain different expected end dates; no runtime parity claimed.
5. **Latest versus current:** greatest end and any active period are different selectors, especially with future periods.
6. **Atomic SQL versus atomic experience:** nested DB operations atomic; storage/provider/refresh outside that transaction.
7. **Declared checks versus assurance:** tests/config source is not a passing CI result, effective headers or deployed grants.

## Potential Pause/Resume impact map

An evaluation would encounter existing finite credit arithmetic, inclusive dates, overlap constraints/future purchases, paid/unpaid access, archive/cancel/expire/edit, owner override, repeated request identity, audit history, read projections/status, countdown/reminder content and export revision behavior. This is an impact inventory only. Paid-up-only eligibility, limits, open-ended duration and continuity semantics remain unapproved questions ([A8-11](EVIDENCE-REGISTER.md#a8-11)).

