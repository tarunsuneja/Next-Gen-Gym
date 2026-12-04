# Security architecture

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

## Trust boundaries

```text
browser -> Supabase Auth -> authenticated RPC execute
  -> enabled staff profile -> tenant + role derivation
  -> security-definer command predicates -> tenant records

photo client -> private bucket + gym-prefix policy -> signed URL

developer UI -> server allowlist -> developer history
  -> owner + developer + reason/revision/request for corrections

optional Cloudflare endpoint -> user/cron/HMAC authentication
  -> server service-role dispatch RPC -> external provider
```

| Finding | Actual source behavior | Source and object |
|---|---|---|
| [A5-01](EVIDENCE-REGISTER.md#a5-01) | PKCE, persisted/refreshing session; invite token passed to Auth and removed from URL; configured with public client variable names. | `src/data/client.ts:4–43; src/data/invitation.ts:2–10` — Supabase client; invitation |
| [A5-03](EVIDENCE-REGISTER.md#a5-03) | Enabled staff resolves tenant/role; core tables RLS enabled and direct anon/authenticated privileges revoked; RPC execute granted to authenticated. | `supabase/migrations/001_gymdesk.sql:18–20,110–111` — my_gym; my_role; table grants |
| [A5-04](EVIDENCE-REGISTER.md#a5-04) | Freeze/resume/cancel/edit/void/administration/correction owner-gated; purchase/payment/normal check-in available to enabled staff subject to validation. | `supabase/migrations/021_private_member_photos.sql:11–22,145–163` — gym_action |
| [A5-06](EVIDENCE-REGISTER.md#a5-06) | Private bucket and gym-prefix policies; signed URLs3,600 seconds and bounded cache; no ordinary delete policy declared here. | `supabase/migrations/021_private_member_photos.sql:2–8; src/data/photos.ts:5–27,44–76` — Storage policies; signed URL cache |
| [A5-07](EVIDENCE-REGISTER.md#a5-07) | Enabled developer allowlist plus staff gym; correction also needs owner, expected revision, reason and request identity. | `supabase/migrations/033_developer_tools.sql:2–72; 034_developer_payment_delete.sql:8–49; src/App.tsx:365` — is_developer; developer correction |
| [A5-09](EVIDENCE-REGISTER.md#a5-09) | Bootstrap audit empty; audit history requires developer; developer correction additionally requires owner. | `supabase/migrations/025_lazy_audit_bootstrap.sql:4–22; 040_developer_only_audit.sql:3–12` — get_history_page; audit projection |
| [A5-11](EVIDENCE-REGISTER.md#a5-11) | Bearer Auth/owner/config/consent validation; cron-secret and webhook-HMAC guards; service-role-only dispatch operations. | `functions/api/whatsapp/lib.ts:3–12,24–96; send.ts:32–83; cron.ts:20–32; webhook.ts:5–53; supabase/migrations/020_message_dispatch_claims.sql:41–44` — Handlers and dispatch RPC |
| [A5-12](EVIDENCE-REGISTER.md#a5-12) | Header file uses TOML-style declarations; handler error paths can propagate backend messages. | `public/_headers:1–35; functions/api/whatsapp/lib.ts:43–45; send.ts:88–90` — Headers artifact; RPC error handling |

## Lifecycle-sensitive distinctions

- Ordinary enabled reception staff can submit purchase/payment/check-in subject to SQL validation. Freeze/resume/cancel/edit/void/administration are owner-gated.
- Developer status is an enabled same-gym allowlisted capability, not a display name or email convention.
- Audit read predicate is developer; correction additionally requires owner. These are not identical capabilities.
- Admin attendance override intentionally differs from ordinary access eligibility.
- Individual FKs do not alone prove cross-tenant/member agreement; RPC predicates are part of integrity.
- UI prevents some edits during freeze, but the inspected SQL membershipEdit path does not mirror the early-expire freeze guard ([A8-07](EVIDENCE-REGISTER.md#a8-07)).

All are source-backed boundaries; no exploit or incident is asserted. Core RLS declarations plus security-definer predicates do not constitute a production security audit. Installed privileges, effective Storage policies, browser headers, secret rotation, error-body redaction and externally reachable handlers remain UNKNOWN. Credential variable names were sufficient for analysis; values were not inspected.

