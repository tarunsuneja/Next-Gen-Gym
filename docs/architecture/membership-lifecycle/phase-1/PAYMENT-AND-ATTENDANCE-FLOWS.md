# Payment and attendance flows

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

## Payment collection sequence

```mermaid
sequenceDiagram
  participant U as Staff UI
  participant A as API and workspace
  participant G as gym_action
  participant DB as PostgreSQL
  U->>A: selected existing unpaid membership + full remaining amount + paymentDate + requestId
  A->>G: payment command
  G->>DB: tenant checks + gym lock + replay validation
  G->>DB: calculate sum of nonvoid payments
  G->>DB: reject unless amount equals remaining balance
  G->>DB: insert receipt/payment + request/audit
  G-->>A: transaction outcome
  A->>DB: refresh payment/audit or full data
  A-->>U: receipt/balance or committed-refresh warning
```

Evidence: [A2-03](EVIDENCE-REGISTER.md#a2-03), [A2-05](EVIDENCE-REGISTER.md#a2-05), [A2-07](EVIDENCE-REGISTER.md#a2-07), [A3-06](EVIDENCE-REGISTER.md#a3-06), [A3-07](EVIDENCE-REGISTER.md#a3-07). Settling a period does not renew it. Purchase uses the membership branch and nested payment, which is a different command flow.

## Financial date meanings

| Date/amount | Current meaning | Evidence |
|---|---|---|
| Joining | Person's registration or joining date; departure is separately represented by left_on | [A4-01](EVIDENCE-REGISTER.md#a4-01) |
| Membership start/end | Calendar entitlement; server-calculated new-purchase end | [A3-04](EVIDENCE-REGISTER.md#a3-04) |
| Due date | Collection scheduling/overdue calculation; deferred initial due>=today | [A3-05](EVIDENCE-REGISTER.md#a3-05) |
| Payment date/paid_at | Actual receipt date selected by staff; not future | [A3-07](EVIDENCE-REGISTER.md#a3-07) |
| recorded_at | Entry timestamp, distinct from historical payment date | [A3-07](EVIDENCE-REGISTER.md#a3-07) |
| Outstanding | Noncancelled charge less nonvoid payments, floored zero | [A3-06](EVIDENCE-REGISTER.md#a3-06), [A4-11](EVIDENCE-REGISTER.md#a4-11) |

A voided payment no longer counts toward paid amount. This does not establish a cash refund occurred. Cancelled membership stored charges remain historical but no longer appear collectible in the inspected selectors/guard.

## Attendance flow

```text
member chosen -> attendance command -> enabled staff/tenant
 -> nonarchived + any current noncancelled nonfrozen membership?
      yes -> one member/day visit insert
      no  -> owner override with sufficient reason or rejection
 -> checkout today once -> timestamp update
 -> attendance/audit refresh -> Inside/History/counters
```

Attendance links to member/day, not to the membership that authorized entry. Payment balance is absent from the ordinary eligibility condition. Expired paid members are not automatically debtors, and current unpaid members can qualify for attendance. Archive and freeze affect ordinary access, but an owner override is an explicit exception ([A3-10](EVIDENCE-REGISTER.md#a3-10), [A4-12](EVIDENCE-REGISTER.md#a4-12), [A5-04](EVIDENCE-REGISTER.md#a5-04)).

## Potential Pause/Resume impact boundaries

Existing freeze changes expiry/access but not money received. Its dependencies include attendance/override, one-visit-per-day behavior, checkout, historic visit interpretation, dues without entitlement, and expiry-related messages. Whether a future Pause should change any of these rules is an unresolved business question, not established by this baseline ([A8-11](EVIDENCE-REGISTER.md#a8-11)).

