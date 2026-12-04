# Phase 1 membership lifecycle architecture discovery

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

## Review status

**Submitted for Solution Architect approval — not approved.** This package establishes the current-state baseline only. It contains no implementation design, migration plan or application patch. Potential Pause/Resume impacts are dependency observations, not approved requirements.

## Reading order and deliverables

| Document | Purpose |
|---|---|
| [PHASE-1-EXECUTIVE-SUMMARY.md](PHASE-1-EXECUTIVE-SUMMARY.md) | Leadership summary and approval boundary |
| [REPOSITORY-INVENTORY.md](REPOSITORY-INVENTORY.md) | Exact Git baseline, dirty tree and inspection scope |
| [CURRENT-STATE-ARCHITECTURE.md](CURRENT-STATE-ARCHITECTURE.md) | Architecture and data-flow diagrams |
| [FRONTEND-ARCHITECTURE.md](FRONTEND-ARCHITECTURE.md) | React, state, forms, navigation and UI reachability |
| [BACKEND-ARCHITECTURE.md](BACKEND-ARCHITECTURE.md) | RPC, command, transaction and refresh boundaries |
| [DATABASE-ARCHITECTURE.md](DATABASE-ARCHITECTURE.md) | Relationships, constraints, migrations and projections |
| [MEMBERSHIP-LIFECYCLE-AS-IS.md](MEMBERSHIP-LIFECYCLE-AS-IS.md) | Source-derived business workflows and dates |
| [PAYMENT-AND-ATTENDANCE-FLOWS.md](PAYMENT-AND-ATTENDANCE-FLOWS.md) | Money/access separation and command flows |
| [SECURITY-ARCHITECTURE.md](SECURITY-ARCHITECTURE.md) | Authentication, authorization, tenant and external boundaries |
| [INFRASTRUCTURE-ARCHITECTURE.md](INFRASTRUCTURE-ARCHITECTURE.md) | Build, hosting, local services, CI and backups |
| [TECHNICAL-DEBT-AND-RISKS.md](TECHNICAL-DEBT-AND-RISKS.md) | Current limitations, contradictions and regression exposure |
| [EVIDENCE-REGISTER.md](EVIDENCE-REGISTER.md) | All finding fields, provenance and source hashes |
| [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md) | Questions for the Solution Architect |
| [PHASE-1-REVIEW.md](PHASE-1-REVIEW.md) | Independent review and Principal reconciliation |
| [INDEX.md](INDEX.md) | Package navigation |

The requested `PHASE-1-REVIEW\\.md` is interpreted as `PHASE-1-REVIEW.md`: a backslash is a Windows path separator, not a valid literal filename character.

## Evidence rules

- **VERIFIED:** directly established by inspected source/Git evidence; not a claim the source runs in production.
- **PARTIALLY VERIFIED:** some evidence exists but practical effect or completeness needs additional evidence.
- **ASSUMPTION:** explicit interpretation without sufficient source evidence; never used as a current-state fact.
- **UNKNOWN:** evidence unavailable, excluded by scope or not supplied.
- Confidence (High/Medium) concerns the stated conclusion within that classification. An UNKNOWN can have high confidence that the evidence gap exists.

Every substantive finding has a stable ID linked to a full record containing description, file/location, function/object, actual behavior, business relevance, classification and confidence. Agent IDs identify the originating role; selected corroborating findings are consolidated rather than duplicating every agent observation. No secret values appear in the package.

