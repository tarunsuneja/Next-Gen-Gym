# Questions for the Solution Architect

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

These questions identify missing requirements/evidence. They are not a proposed implementation plan.

| ID | Question or missing source material | Why it matters | Evidence |
|---|---|---|---|
| Q01 | Is the dirty working tree the approved baseline, or is a separate committed snapshot authoritative? | SHA alone cannot reproduce current reviewed behavior | [B-01](EVIDENCE-REGISTER.md#b-01) |
| Q02 | Which frontend SHA/artifact and expanded SQL function/grant snapshot represent each deployed environment? | Repository/deployment equivalence intentionally UNKNOWN | [B-02](EVIDENCE-REGISTER.md#b-02), [A3-15](EVIDENCE-REGISTER.md#a3-15) |
| Q03 | Are late extensions continuous attendance, rejoining after absence, or decided per case? | Current expired default today has no explicit distinction | [A1-05](EVIDENCE-REGISTER.md#a1-05) |
| Q04 | Is same-calendar anniversary expiry with inclusive end-day access the approved contract? | End+1 next period and historic dates have different conventions | [A4-07](EVIDENCE-REGISTER.md#a4-07), [A6-03](EVIDENCE-REGISTER.md#a6-03) |
| Q05 | What is approved access policy for unpaid memberships before/after due date? | Current active/check-in ignore balance | [A3-10](EVIDENCE-REGISTER.md#a3-10), [A4-12](EVIDENCE-REGISTER.md#a4-12) |
| Q06 | Is Pay Later deliberately limited to registration UI? | Backend deferred membership differs from extension UI | [A1-08](EVIDENCE-REGISTER.md#a1-08), [A3-05](EVIDENCE-REGISTER.md#a3-05) |
| Q07 | Does cancellation retain only history or also collectible debt? | UI wording and calculated dues disagree | [A4-11](EVIDENCE-REGISTER.md#a4-11) |
| Q08 | Is Freeze/Resume intentionally hidden? What operator procedure is currently used? | Commands/forms and resume instructions lack opening actions | [A1-10](EVIDENCE-REGISTER.md#a1-10), [A1-12](EVIDENCE-REGISTER.md#a1-12) |
| Q09 | Does Stop mean temporary pause, cancellation, archive or leaving? | These have different source semantics | [A3-09](EVIDENCE-REGISTER.md#a3-09), [A4-12](EVIDENCE-REGISTER.md#a4-12) |
| Q10 | Are pauses finite/scheduled or unknown-return; what are approved limits, eligibility and return-day rules? | Existing behavior is finite, inclusive and today-only resume | [A3-08](EVIDENCE-REGISTER.md#a3-08), [A4-09](EVIDENCE-REGISTER.md#a4-09) |
| Q11 | Are freezes on unpaid periods and owner attendance overrides intentional? | Current SQL permits both under their respective checks | [A3-08](EVIDENCE-REGISTER.md#a3-08), [A3-10](EVIDENCE-REGISTER.md#a3-10) |
| Q12 | What is approved behavior when a freeze conflicts with a purchased future period? | Current command rejects overlap | [A3-08](EVIDENCE-REGISTER.md#a3-08) |
| Q13 | Which historical pause evidence exists and how are repeated freezes/corrections interpreted? | Single interval, no dedicated ledger found | [A3-02](EVIDENCE-REGISTER.md#a3-02), [A3-09](EVIDENCE-REGISTER.md#a3-09) |
| Q14 | Are privileged scripts/integrations writing outside gym_action? | Procedural invariants do not cover unknown external writers | [A3-01](EVIDENCE-REGISTER.md#a3-01), [A3-15](EVIDENCE-REGISTER.md#a3-15) |
| Q15 | Is direct owner membershipEdit during freeze intended despite UI restriction? | Source command/UI asymmetry | [A8-07](EVIDENCE-REGISTER.md#a8-07) |
| Q16 | Is greatest-end latest appropriate in every profile/search/checkout context? | Latest can be future while another period is active | [A4-12](EVIDENCE-REGISTER.md#a4-12), [A1-14](EVIDENCE-REGISTER.md#a1-14) |
| Q17 | What current CI/coverage/concurrent DB test results correspond to the baseline? | No test execution or coverage percentage supplied | [A6-05](EVIDENCE-REGISTER.md#a6-05), [A6-08](EVIDENCE-REGISTER.md#a6-08), [A6-12](EVIDENCE-REGISTER.md#a6-12) |
| Q18 | Which platform/Auth versions, headers and policies are effective in each environment? | Local config/app migrations do not establish hosted security | [A5-12](EVIDENCE-REGISTER.md#a5-12), [A7-07](EVIDENCE-REGISTER.md#a7-07) |
| Q19 | What external release pipeline, target name, Node baseline and scheduler are authoritative? | Repository/documentation gaps and differing names/versions | [A7-03](EVIDENCE-REGISTER.md#a7-03), [A7-12](EVIDENCE-REGISTER.md#a7-12) |
| Q20 | What successful DB+object backup, restore verification and RPO/RTO evidence exists? | Scheduled workflow alone is incomplete assurance | [A7-06](EVIDENCE-REGISTER.md#a7-06) |
| Q21 | What audit, developer correction and request retention/access review policy is approved? | Separate read/write privileges and retained history | [A5-07](EVIDENCE-REGISTER.md#a5-07), [A5-09](EVIDENCE-REGISTER.md#a5-09) |
| Q22 | Are messaging endpoints intentionally disabled/unconfigured, and what external reconciliation process exists? | Manual links and privileged API delivery are distinct | [A2-12](EVIDENCE-REGISTER.md#a2-12), [A5-11](EVIDENCE-REGISTER.md#a5-11) |

## Material not supplied or deliberately not accessed

Installed SQL/RLS/grants; deployment-to-commit mapping; production data history; external privileged integrations; CI execution artifacts; numerical coverage; concurrent Postgres results; runtime UI/accessibility evidence; approved subscription/pause/cancellation policy; external release/scheduler settings; effective response headers; backup/restore evidence and recovery objectives. No credentials are requested in these documents.

## Approval record

Solution Architect: pending. Date: pending. Decision: pending. Conditions/clarifications: pending. A discovery agent or Principal consolidation cannot substitute for the requested external approval.

