# Infrastructure architecture

> **Phase 1 only — current-state discovery.** Inspected 4 December 2026 (Asia/Calcutta). Branch `main`; HEAD `0b392257ccb2f7fe26a7c92eb7511bf5cf011a50`; **dirty working tree**. Findings describe working-tree source, not an installed or deployed environment. Repository inspection was read-only. Only the requested Phase 1 documentation is written. No tests/builds, migrations, database connections, production requests, deployment or credential inspection were performed.

## Declared delivery shape

```text
source -> TypeScript check + Vite -> dist hashed SPA assets
                                   -> Cloudflare Pages static host
functions/api/whatsapp              -> optional Pages Functions
SQL migrations001–044               -> separate Supabase deployment process
local config                       -> Docker Supabase API/DB/Auth/Storage/Studio
GitHub CI                          -> core gates + disposable local-stack/browser job
GitHub backup workflow             -> database dump artifact, not uploaded files
```

| Finding | Actual source behavior | Source and object |
|---|---|---|
| [A7-03](EVIDENCE-REGISTER.md#a7-03) | Names ngf-gym and dist; operational conversation named gymdesk, but no account/deployment queried in Phase 1. | `wrangler.toml:1–3` — Cloudflare config |
| [A7-04](EVIDENCE-REGISTER.md#a7-04) | Node 20 CI tests/builds; local Supabase job runs browser/read checks. No cloud deploy or migration job appears in inspected workflows. | `.github/workflows/ci.yml:3–89; package.json:7–38` — Core and local-stack jobs |
| [A7-06](EVIDENCE-REGISTER.md#a7-06) | Daily 02:00 cron/manual; missing DB secret skips successfully; dumps DB to90-day artifact, not uploaded objects; no restore verification step. | `.github/workflows/backup.yml:3–36` — Scheduled pg_dump workflow |
| [A7-07](EVIDENCE-REGISTER.md#a7-07) | Project Gym, API61321 DB61322 Studio61323 mail61324, PostgreSQL 17; max_rows1000; local Auth URLs5173. | `supabase/config.toml:5–18,32–65,95–119,156–177` — Local service settings |
| [A7-10](EVIDENCE-REGISTER.md#a7-10) | Same-origin GET shell/assets cached; other origins and /api excluded; asset/pending-write caps; network-first navigation fallback. | `src/main.tsx:20–23; public/sw.js:1–25,82–136; public/_redirects:1` — Service worker and SPA rewrite |
| [A7-11](EVIDENCE-REGISTER.md#a7-11) | TOML-style [[headers]]/for/[headers.values] observed rather than conventional Pages URL/indented-header form. | `public/_headers:1–34` — Static host header artifact |
| [A7-12](EVIDENCE-REGISTER.md#a7-12) | Guide says Node 22+ while CI uses20; built frontend and ordered SQL migration deployment documented separately; hashed vendor chunks configured. | `DEPLOYMENT.md:7,17–25,47–55,67–72; .github/workflows/ci.yml:16–17; vite.config.ts:6–29` — Release documentation and build |

## Configuration and release qualification

package.json declares React 19/SupabaseJS/Vite/TypeScript ranges, not installed versions. Vite config declares ES2020, split hashed assets, vendor chunks, manifest, no source maps and development proxy. No build executed; artifact identity/size unknown. URL and publishable-key frontend variable names are separated from server-only integration names; environment values and local credentials were not read ([A5-01](EVIDENCE-REGISTER.md#a5-01), [A7-12](EVIDENCE-REGISTER.md#a7-12)).

No repository workflow inspected deploys Cloudflare or applies cloud migrations. External Pages Git integration, manual release commands and other pipelines are UNKNOWN. The configured project name ngf-gym must not be treated as proof of the previously discussed live project identity. Historical operational actions in chat are outside Phase 1 verification ([A7-03](EVIDENCE-REGISTER.md#a7-03), [A7-04](EVIDENCE-REGISTER.md#a7-04)).

## Backup and provider boundaries

The scheduled workflow can skip with exit0 when its secret is absent. It creates a DB artifact with90-day retention but no file download or restore-test step. Actual executions, successful recovery, storage protection and RPO/RTO are UNKNOWN. Local Postgres/Auth settings do not establish cloud provider versions or internal Auth schema parity ([A7-06](EVIDENCE-REGISTER.md#a7-06), [A7-07](EVIDENCE-REGISTER.md#a7-07)).

## Lifecycle dependencies

Frontend, SQL command/read contracts, generated types and cached clients are separate release artifacts. Source composition includes untracked migrations039–044. Matching client/source alone cannot prove the installed lifecycle semantics. These are compatibility dependencies for later architectural evaluation; no deployment change is proposed ([B-01](EVIDENCE-REGISTER.md#b-01), [A3-15](EVIDENCE-REGISTER.md#a3-15), [A7-10](EVIDENCE-REGISTER.md#a7-10)).

